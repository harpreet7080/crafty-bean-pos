// Vercel Serverless Function: /api/items (Persistent Menu Items & Price Updates in MongoDB)
const cloud = require('../lib/cloud-storage');

async function parseBody(req) {
  if (req.body) {
    if (typeof req.body === 'string') {
      try { return JSON.parse(req.body); } catch (_) { return {}; }
    }
    return req.body;
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk.toString(); });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const url = req.url || '';
  const urlObj = new URL(url, 'http://localhost');
  const pathParts = urlObj.pathname.split('/').filter(Boolean); // e.g. ['api', 'items', 'gb_1', 'toggle']
  const querySlug = req.query?.slug; // May be string or array if rewritten

  try {
    // 1. GET /api/items
    if (req.method === 'GET') {
      const items = await cloud.getItems();
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      return res.status(200).json(items);
    }

    const body = await parseBody(req);

    // 2. DELETE /api/items/:id or /api/items?id=...
    if (req.method === 'DELETE') {
      let targetId = req.query?.id || urlObj.searchParams.get('id');
      if (!targetId && querySlug) {
        targetId = Array.isArray(querySlug) ? querySlug[0] : querySlug;
      }
      if (!targetId && pathParts.length > 2) {
        targetId = pathParts[2];
      }
      if (!targetId && body?.id) {
        targetId = body.id;
      }

      if (!targetId) {
        return res.status(400).json({ error: 'Missing item ID for deletion' });
      }

      await cloud.deleteItem(targetId);
      return res.status(200).json({ success: true, deletedId: targetId });
    }

    // 3. POST / PUT operations
    if (req.method === 'POST' || req.method === 'PUT') {
      // Check for stock toggle: /api/items/:id/toggle
      const isToggle = url.includes('/toggle') || (Array.isArray(querySlug) && querySlug.includes('toggle')) || String(querySlug || '').endsWith('/toggle');
      if (isToggle) {
        let itemId = pathParts.length >= 3 ? pathParts[2] : null;
        if (!itemId && querySlug) {
          const parts = Array.isArray(querySlug) ? querySlug : String(querySlug).split('/');
          itemId = parts[0];
        }
        if (!itemId && body?.id) itemId = body.id;

        if (itemId) {
          await cloud.toggleItemStock(itemId, body?.inStock);
          return res.status(200).json({ success: true, itemId, inStock: body?.inStock });
        }
      }

      // Check for bulk price updates: /api/items/bulk or body.items array
      const isBulk = url.includes('/bulk') || querySlug === 'bulk' || (body && Array.isArray(body.items));
      if (isBulk && body && Array.isArray(body.items)) {
        await cloud.bulkUpdateItems(body.items);
        return res.status(200).json({ success: true, count: body.items.length });
      }

      // Single item add / price change: body = { id, name, price, ... }
      if (body && typeof body === 'object') {
        const itemToSave = body.item || body;
        if (!itemToSave.id && itemToSave.name) {
          itemToSave.id = 'item_' + Date.now();
        }
        if (itemToSave.id) {
          await cloud.upsertItem(itemToSave);
          return res.status(200).json({ success: true, item: itemToSave });
        }
      }

      return res.status(400).json({ error: 'Invalid item data payload' });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('/api/items error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
};
