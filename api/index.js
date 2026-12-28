// Vercel Serverless Function: SQLite Router
const sqlite = require('../lib/sqlite-db');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const url = req.url || '';

  // Return database snapshot from SQLite on GET /api/db or /api
  if (req.method === 'GET' && (url.includes('/api/db') || url === '/api' || url.endsWith('/db'))) {
    try {
      const fullState = await sqlite.getFullState();
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      return res.status(200).json(fullState);
    } catch (err) {
      console.error('SQLite /api/index error:', err);
      return res.status(500).json({ error: 'Internal Server Error', details: err.message });
    }
  }

  // Handle all other API calls
  return res.status(200).json({ status: 'ok', service: 'Video SQLite API', timestamp: new Date().toISOString() });
};
