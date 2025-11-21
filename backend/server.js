require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDatabase, createLink, getAllLinks, getLinkByCode, getLinkByUrl, deleteLink, incrementClick } = require('./lib/db');
const { linkSchema, generateCode } = require('./lib/validation');

const app = express();
const PORT = process.env.BACKEND_PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/healthz', async (req, res) => {
  res.json({
    ok: true,
    version: '1.0',
  });
});

app.get('/api/links', async (req, res) => {
  try {
    await initDatabase();
    const links = await getAllLinks();
    res.json(links);
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch links',
      details: error.message 
    });
  }
});

app.post('/api/links', async (req, res) => {
  try {
    await initDatabase();
    const validation = linkSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: validation.error.errors[0].message,
      });
    }

    const { targetUrl, code, forceCreate } = validation.data;
    
    if (!forceCreate) {
      const existingLinkByUrl = await getLinkByUrl(targetUrl);
      if (existingLinkByUrl) {
        return res.status(409).json({
          error: 'URL_ALREADY_EXISTS',
          existingLink: existingLinkByUrl,
          message: 'This URL already has a short link',
        });
      }
    }

    const linkCode = code || generateCode();

    const existingLinkByCode = await getLinkByCode(linkCode);
    if (existingLinkByCode) {
      return res.status(409).json({
        error: 'Code already exists',
      });
    }

    const link = await createLink(linkCode, targetUrl);
    res.status(201).json(link);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create link' });
  }
});

app.get('/api/links/:code', async (req, res) => {
  try {
    await initDatabase();
    const link = await getLinkByCode(req.params.code);

    if (!link) {
      return res.status(404).json({
        error: 'Link not found',
      });
    }

    res.json(link);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch link' });
  }
});

app.delete('/api/links/:code', async (req, res) => {
  try {
    const deleted = await deleteLink(req.params.code);

    if (!deleted) {
      return res.status(404).json({
        error: 'Link not found',
      });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete link' });
  }
});

app.get('/:code', async (req, res) => {
  try {
    await initDatabase();
    const link = await getLinkByCode(req.params.code);

    if (!link) {
      return res.status(404).json({
        error: 'Not found',
      });
    }

    await incrementClick(link.code);
    res.redirect(302, link.target_url);
  } catch (error) {
    res.status(500).json({ error: 'Failed to redirect' });
  }
});

async function startServer() {
  try {
    await initDatabase();
    
    app.listen(PORT, () => {
    });
  } catch (error) {
    process.exit(1);
  }
}

startServer();

