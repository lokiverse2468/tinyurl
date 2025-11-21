const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') || process.env.DATABASE_URL?.includes('127.0.0.1')
    ? false
    : {
        rejectUnauthorized: false,
        require: true,
      },
});

pool.on('error', (err) => {
  process.exit(-1);
});

async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS links (
        code VARCHAR(8) PRIMARY KEY,
        target_url TEXT NOT NULL,
        total_clicks INTEGER DEFAULT 0,
        last_clicked TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } finally {
    client.release();
  }
}

function normalizeUrl(url) {
  try {
    const urlObj = new URL(url);
    urlObj.hash = '';
    urlObj.search = '';
    let normalized = urlObj.toString();
    normalized = normalized.replace(/\/$/, '');
    return normalized;
  } catch {
    return url.trim().replace(/\/$/, '');
  }
}

async function createLink(code, targetUrl) {
  const client = await pool.connect();
  try {
    const normalizedUrl = normalizeUrl(targetUrl);
    const result = await client.query(
      `INSERT INTO links (code, target_url)
       VALUES ($1, $2)
       RETURNING code, target_url, total_clicks, last_clicked, created_at`,
      [code, normalizedUrl]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

async function getLinkByCode(code) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT code, target_url, total_clicks, last_clicked, created_at
       FROM links
       WHERE code = $1`,
      [code]
    );
    return result.rows[0] || null;
  } finally {
    client.release();
  }
}

function normalizeUrl(url) {
  try {
    const urlObj = new URL(url);
    urlObj.hash = '';
    urlObj.search = '';
    let normalized = urlObj.toString();
    normalized = normalized.replace(/\/$/, '');
    return normalized;
  } catch {
    return url.trim().replace(/\/$/, '');
  }
}

async function getLinkByUrl(targetUrl) {
  const client = await pool.connect();
  try {
    const normalizedUrl = normalizeUrl(targetUrl);
    const variations = [
      normalizedUrl,
      normalizedUrl + '/',
      targetUrl,
      targetUrl.replace(/\/$/, ''),
      targetUrl + '/'
    ];
    
    const placeholders = variations.map((_, i) => `$${i + 1}`).join(', ');
    const result = await client.query(
      `SELECT code, target_url, total_clicks, last_clicked, created_at
       FROM links
       WHERE target_url IN (${placeholders})
       ORDER BY created_at DESC
       LIMIT 1`,
      variations
    );
    return result.rows[0] || null;
  } finally {
    client.release();
  }
}

async function getAllLinks() {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT code, target_url, total_clicks, last_clicked, created_at
       FROM links
       ORDER BY created_at DESC`
    );
    return result.rows;
  } finally {
    client.release();
  }
}

async function incrementClick(code) {
  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE links
       SET total_clicks = total_clicks + 1,
           last_clicked = CURRENT_TIMESTAMP
       WHERE code = $1`,
      [code]
    );
  } finally {
    client.release();
  }
}

async function deleteLink(code) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `DELETE FROM links WHERE code = $1`,
      [code]
    );
    const deleted = result.rowCount > 0;
    client.release();
    return deleted;
  } catch (error) {
    client.release();
    throw error;
  }
}

module.exports = {
  initDatabase,
  createLink,
  getLinkByCode,
  getLinkByUrl,
  getAllLinks,
  incrementClick,
  deleteLink,
};

