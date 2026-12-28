const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
function getDbPath() {
  if (process.env.APPDATA) {
    const userDir = path.join(process.env.APPDATA, 'Video', 'data');
    if (!fs.existsSync(userDir)) {
      try { fs.mkdirSync(userDir, { recursive: true }); } catch (_) {}
    }
    const userDbPath = path.join(userDir, 'db.json');
    if (fs.existsSync(userDbPath)) {
      return userDbPath;
    }
    const bundledDbPath = path.join(__dirname, 'data', 'db.json');
    if (fs.existsSync(bundledDbPath)) {
      try {
        fs.copyFileSync(bundledDbPath, userDbPath);
        return userDbPath;
      } catch (_) {}
    }
  }
  return path.join(__dirname, 'data', 'db.json');
}

const DB_PATH = getDbPath();

// MIME types dictionary
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.zip': 'application/zip',
  '.bat': 'application/x-bat',
  '.vbs': 'text/plain'
};

// In-memory cache synced with disk
let db = null;

function loadDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      db = JSON.parse(raw);
    } else {
      console.error('db.json not found! Running generate_db.js...');
      require('./generate_db');
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      db = JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to load database:', err);
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
    const bundledDbPath = path.join(__dirname, 'data', 'db.json');
    if (bundledDbPath !== DB_PATH && fs.existsSync(path.dirname(bundledDbPath))) {
      try { fs.writeFileSync(bundledDbPath, JSON.stringify(db, null, 2), 'utf-8'); } catch (_) {}
    }
  } catch (err) {
    console.error('Failed to save database:', err);
  }
}

loadDatabase();

// Parse request JSON body helper
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

// Send JSON response helper
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  // Service Worker Scope Header
  if (pathname === '/sw.js') {
    res.setHeader('Service-Worker-Allowed', '/');
  }

  // Offline ZIP Download Endpoint
  if (pathname === '/download-offline-package' || pathname === '/download-app') {
    const zipPath = path.join(__dirname, 'Video_Web_POS_Offline.zip');
    if (fs.existsSync(zipPath)) {
      res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="Video_Web_POS_Offline.zip"'
      });
      return fs.createReadStream(zipPath).pipe(res);
    }
  }

  // --- API ROUTES ---
  if (pathname.startsWith('/api/')) {
    try {
      // 1. GET Full DB
      if (pathname === '/api/db' && method === 'GET') {
        loadDatabase();
        return sendJson(res, 200, db);
      }

      // 1b. Sync state (POST /api/sync or POST /api/db)
      if ((pathname === '/api/sync' || pathname === '/api/db') && (method === 'POST' || method === 'PUT')) {
        const body = await parseJsonBody(req);
        if (body && typeof body === 'object') {
          if (body.settings) db.settings = { ...db.settings, ...body.settings };
          if (Array.isArray(body.categories) && body.categories.length) db.categories = body.categories;
          if (Array.isArray(body.items) && body.items.length) db.items = body.items;
          if (Array.isArray(body.orders)) db.orders = body.orders;
          if (Array.isArray(body.heldBills)) db.heldBills = body.heldBills;
          if (Array.isArray(body.kots)) db.kots = body.kots;
          saveDatabase();
          return sendJson(res, 200, { success: true, db });
        }
        return sendJson(res, 400, { error: 'Invalid sync payload' });
      }

      // 2. Health check
      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, {
          status: 'ok',
          outlet: db.settings.restaurantName,
          version: db.settings.version || '129.0.1',
          uptime: process.uptime()
        });
      }

      // 3. Menu items & categories
      if (pathname === '/api/menu' && method === 'GET') {
        return sendJson(res, 200, {
          categories: db.categories,
          items: db.items
        });
      }

      // 4. Toggle Item Stock (Item On/Off)
      if (pathname.startsWith('/api/items/') && pathname.endsWith('/toggle') && method === 'POST') {
        const parts = pathname.split('/');
        const itemId = parts[3];
        const item = db.items.find(i => i.id === itemId);
        if (item) {
          item.inStock = !item.inStock;
          saveDatabase();
          return sendJson(res, 200, { success: true, item });
        }
        return sendJson(res, 404, { error: 'Item not found' });
      }

      // 5. Add / Update Menu Item
      if (pathname === '/api/items' && method === 'POST') {
        const body = await parseJsonBody(req);
        if (body.id) {
          const index = db.items.findIndex(i => i.id === body.id);
          if (index !== -1) {
            db.items[index] = { ...db.items[index], ...body };
          } else {
            db.items.push(body);
          }
        } else {
          body.id = 'item_' + Date.now();
          db.items.push(body);
        }
        saveDatabase();
        return sendJson(res, 200, { success: true, item: body });
      }

      // 5b. Bulk Update Items & Prices
      if (pathname === '/api/items/bulk' && method === 'POST') {
        const body = await parseJsonBody(req);
        if (Array.isArray(body.items)) {
          body.items.forEach(updatedItem => {
            const index = db.items.findIndex(i => i.id === updatedItem.id);
            if (index !== -1) {
              db.items[index] = { ...db.items[index], ...updatedItem };
            }
          });
          saveDatabase();
          return sendJson(res, 200, { success: true, count: body.items.length });
        }
        return sendJson(res, 400, { error: 'Invalid items array' });
      }

      // 5c. Delete Menu Item
      if (pathname.startsWith('/api/items/') && method === 'DELETE') {
        const parts = pathname.split('/');
        const itemId = parts[3];
        const initialLen = db.items.length;
        db.items = db.items.filter(i => i.id !== itemId);
        saveDatabase();
        return sendJson(res, 200, { success: true, deleted: initialLen !== db.items.length });
      }

      // 6. Orders
      if (pathname === '/api/orders' && method === 'GET') {
        return sendJson(res, 200, db.orders || []);
      }

      if (pathname === '/api/orders' && method === 'POST') {
        const order = await parseJsonBody(req);
        if (!order.id) {
          order.id = 'CB-' + (1000 + (db.orders ? db.orders.length + 1 : 1));
        }
        order.createdAt = order.createdAt || new Date().toISOString();
        if (!db.orders) db.orders = [];
        db.orders.unshift(order);

        // Update cash flow if paid in cash
        if (order.isPaid && order.paymentMode === 'Cash') {
          if (!db.cashFlow) {
            db.cashFlow = { openingCash: 2500, cashSales: 0, expensesPaid: 0, currentCash: 2500 };
          }
          db.cashFlow.cashSales = (db.cashFlow.cashSales || 0) + (order.total || 0);
          db.cashFlow.currentCash = (db.cashFlow.currentCash || 0) + (order.total || 0);
        }

        // Update table status if dine-in
        if (order.table && order.orderType === 'dine-in') {
          const t = db.tables.find(tbl => tbl.name === order.table || tbl.id === order.table);
          if (t) {
            t.status = order.isPaid ? 'vacant' : 'occupied';
            t.currentOrder = order.isPaid ? null : { billNo: order.id, amount: order.total, pax: order.pax, time: 'Just now' };
          }
        }

        saveDatabase();
        return sendJson(res, 201, { success: true, order });
      }

      // Delete single order from history completely
      if (pathname.startsWith('/api/orders/') && method === 'DELETE') {
        const parts = pathname.split('/');
        const orderId = decodeURIComponent(parts[3] || '');
        const targetClean = orderId.replace(/\D/g, '') || orderId;
        if (db.orders) {
          const prevLen = db.orders.length;
          db.orders = db.orders.filter(o => {
            const b = String(o.billNo || o.id || '').replace(/\D/g, '');
            return b !== targetClean && String(o.id) !== orderId && String(o.billNo) !== orderId;
          });
          saveDatabase();
          return sendJson(res, 200, { success: true, deleted: prevLen - db.orders.length });
        }
        return sendJson(res, 200, { success: true, deleted: 0 });
      }

      // Clear all orders from history completely
      if (pathname === '/api/orders/clear-all' && method === 'POST') {
        if (db.orders) {
          db.orders = [];
          saveDatabase();
        }
        return sendJson(res, 200, { success: true });
      }

      // 7. KOTs
      if (pathname === '/api/kots' && method === 'GET') {
        return sendJson(res, 200, db.kots || []);
      }

      if (pathname === '/api/kots' && method === 'POST') {
        const kot = await parseJsonBody(req);
        kot.id = kot.id || 'KOT-' + (100 + (db.kots ? db.kots.length + 1 : 1));
        kot.createdAt = kot.createdAt || new Date().toISOString();
        kot.status = kot.status || 'cooking';
        if (!db.kots) db.kots = [];
        db.kots.unshift(kot);
        saveDatabase();
        return sendJson(res, 201, { success: true, kot });
      }

      if (pathname.startsWith('/api/kots/') && method === 'PATCH') {
        const parts = pathname.split('/');
        const kotId = parts[3];
        const body = await parseJsonBody(req);
        const kot = (db.kots || []).find(k => k.id === kotId);
        if (kot) {
          Object.assign(kot, body);
          saveDatabase();
          return sendJson(res, 200, { success: true, kot });
        }
        return sendJson(res, 404, { error: 'KOT not found' });
      }

      // 8. Held / Parked Bills
      if (pathname === '/api/held-bills' && method === 'GET') {
        return sendJson(res, 200, db.heldBills || []);
      }

      if (pathname === '/api/held-bills' && method === 'POST') {
        const held = await parseJsonBody(req);
        held.id = held.id || 'HOLD-' + (100 + (db.heldBills ? db.heldBills.length + 1 : 1));
        held.timestamp = held.timestamp || new Date().toISOString();
        if (!db.heldBills) db.heldBills = [];
        db.heldBills.unshift(held);
        saveDatabase();
        return sendJson(res, 201, { success: true, heldBill: held, count: db.heldBills.length });
      }

      if (pathname.startsWith('/api/held-bills/') && method === 'DELETE') {
        const parts = pathname.split('/');
        const heldId = parts[3];
        const initialLen = (db.heldBills || []).length;
        db.heldBills = (db.heldBills || []).filter(h => h.id !== heldId);
        saveDatabase();
        return sendJson(res, 200, { success: true, deleted: initialLen !== db.heldBills.length, count: db.heldBills.length });
      }

      // 9. Tables
      if (pathname === '/api/tables' && method === 'GET') {
        return sendJson(res, 200, db.tables || []);
      }

      if (pathname.startsWith('/api/tables/') && method === 'PATCH') {
        const parts = pathname.split('/');
        const tableId = parts[3];
        const body = await parseJsonBody(req);
        const table = (db.tables || []).find(t => t.id === tableId || t.name === tableId);
        if (table) {
          Object.assign(table, body);
          saveDatabase();
          return sendJson(res, 200, { success: true, table });
        }
        return sendJson(res, 404, { error: 'Table not found' });
      }

      // 10. Expenses
      if (pathname === '/api/expenses' && method === 'GET') {
        return sendJson(res, 200, db.expenses || []);
      }

      if (pathname === '/api/expenses' && method === 'POST') {
        const exp = await parseJsonBody(req);
        exp.id = 'EXP-' + Date.now();
        exp.date = exp.date || new Date().toISOString().split('T')[0];
        if (!db.expenses) db.expenses = [];
        db.expenses.unshift(exp);

        if (!db.cashFlow) {
          db.cashFlow = { openingCash: 2500, cashSales: 0, expensesPaid: 0, currentCash: 2500 };
        }
        db.cashFlow.expensesPaid = (db.cashFlow.expensesPaid || 0) + (exp.amount || 0);
        db.cashFlow.currentCash = Math.max(0, (db.cashFlow.currentCash || 0) - (exp.amount || 0));

        saveDatabase();
        return sendJson(res, 201, { success: true, expense: exp });
      }

      // 11. Online Orders (Swiggy / Zomato)
      if (pathname === '/api/online-orders' && method === 'GET') {
        return sendJson(res, 200, db.onlineOrders || []);
      }

      if (pathname.startsWith('/api/online-orders/') && method === 'PATCH') {
        const parts = pathname.split('/');
        const ordId = parts[3];
        const body = await parseJsonBody(req);
        const ord = (db.onlineOrders || []).find(o => o.id === ordId);
        if (ord) {
          Object.assign(ord, body);
          saveDatabase();
          return sendJson(res, 200, { success: true, order: ord });
        }
        return sendJson(res, 404, { error: 'Online order not found' });
      }

      // 12. Customers
      if (pathname === '/api/customers' && method === 'GET') {
        return sendJson(res, 200, db.customers || []);
      }

      if (pathname === '/api/customers' && method === 'POST') {
        const cust = await parseJsonBody(req);
        cust.id = cust.id || 'CUST-' + Date.now();
        if (!db.customers) db.customers = [];
        const existing = db.customers.find(c => c.phone === cust.phone);
        if (existing) {
          Object.assign(existing, cust);
        } else {
          db.customers.push(cust);
        }
        saveDatabase();
        return sendJson(res, 200, { success: true, customer: cust });
      }

      // 13. Inventory
      if (pathname === '/api/inventory' && method === 'GET') {
        return sendJson(res, 200, db.inventory || []);
      }

      if (pathname.startsWith('/api/inventory/') && method === 'PATCH') {
        const parts = pathname.split('/');
        const invId = parts[3];
        const body = await parseJsonBody(req);
        const item = (db.inventory || []).find(i => i.id === invId);
        if (item) {
          Object.assign(item, body);
          saveDatabase();
          return sendJson(res, 200, { success: true, item });
        }
        return sendJson(res, 404, { error: 'Inventory item not found' });
      }

      // 14. Settings
      if (pathname === '/api/settings' && method === 'GET') {
        return sendJson(res, 200, db.settings);
      }

      if (pathname === '/api/settings' && method === 'POST') {
        const body = await parseJsonBody(req);
        db.settings = { ...db.settings, ...body };
        saveDatabase();
        return sendJson(res, 200, { success: true, settings: db.settings });
      }

      // Unknown API endpoint
      return sendJson(res, 404, { error: 'API endpoint not found' });
    } catch (apiErr) {
      console.error('API Error:', apiErr);
      return sendJson(res, 500, { error: 'Internal Server Error', message: apiErr.message });
    }
  }

  // Explicit download endpoint for standalone offline package
  if (pathname === '/download-offline-package') {
    const zipPath = path.join(__dirname, 'Video_Web_Offline.zip');
    if (fs.existsSync(zipPath)) {
      res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="Video_Web_Offline.zip"'
      });
      return fs.createReadStream(zipPath).pipe(res);
    }
  }

  // Explicit download endpoint for 1-click standalone installer exe
  if (pathname === '/download-installer' || pathname === '/Install_Video.exe') {
    const exePath = path.join(__dirname, 'Install_Video.exe');
    if (fs.existsSync(exePath)) {
      res.writeHead(200, {
        'Content-Type': 'application/vnd.microsoft.portable-executable',
        'Content-Disposition': 'attachment; filename="Install_Video.exe"'
      });
      return fs.createReadStream(exePath).pipe(res);
    }
  }

  // --- STATIC FILE SERVING ---
  let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);

  // Security check: prevent directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    return res.end('Access Denied');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for SPA if not found
      filePath = path.join(__dirname, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500);
        return res.end('Error loading file');
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });
      res.end(content);
    });
  });
});

function startServer(preferredPort = 3101) {
  return new Promise((resolve) => {
    function tryListen(p) {
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && p !== 0) {
          console.warn(`Port ${p} already in use. Binding to available dynamic port...`);
          tryListen(0);
        } else {
          console.error('Server listen error:', err);
          resolve(null);
        }
      });

      server.listen(p, '127.0.0.1', () => {
        const actualPort = server.address().port;
        console.log(`=======================================================`);
        console.log(`   VIDEO — LOCALHOST SERVER ACTIVE`);
        console.log(`   Local URL:    http://127.0.0.1:${actualPort}`);
        console.log(`=======================================================`);
        resolve(actualPort);
      });
    }

    tryListen(preferredPort);
  });
}

if (require.main === module) {
  startServer(PORT);
}

module.exports = { server, startServer, getDbPath };
