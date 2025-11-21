import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') || process.env.DATABASE_URL?.includes('127.0.0.1')
    ? false
    : {
        rejectUnauthorized: false,
      },
});

export interface Link {
  code: string;
  target_url: string;
  total_clicks: number;
  last_clicked: string | null;
  created_at: string;
}

export async function initDatabase() {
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

export async function createLink(code: string, targetUrl: string): Promise<Link> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `INSERT INTO links (code, target_url)
       VALUES ($1, $2)
       RETURNING code, target_url, total_clicks, last_clicked, created_at`,
      [code, targetUrl]
    );
    return result.rows[0] as Link;
  } finally {
    client.release();
  }
}

export async function getLinkByCode(code: string): Promise<Link | null> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT code, target_url, total_clicks, last_clicked, created_at
       FROM links
       WHERE code = $1`,
      [code]
    );
    return result.rows[0] as Link || null;
  } finally {
    client.release();
  }
}

export async function getAllLinks(): Promise<Link[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT code, target_url, total_clicks, last_clicked, created_at
       FROM links
       ORDER BY created_at DESC`
    );
    return result.rows as Link[];
  } finally {
    client.release();
  }
}

export async function incrementClick(code: string): Promise<void> {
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

export async function deleteLink(code: string): Promise<boolean> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `DELETE FROM links WHERE code = $1`,
      [code]
    );
    return (result.rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}
