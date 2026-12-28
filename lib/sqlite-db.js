const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js/dist/sql-wasm-inline.js');

let SQL = null;
let db = null;
let dbPromise = null;

function getSqlitePath() {
  // If running in serverless on Vercel or cloud, use /tmp if writable
  const tmpPath = path.join('/tmp', 'video.sqlite');
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    if (fs.existsSync(tmpPath)) return tmpPath;
    const bundledPath = path.join(process.cwd(), 'data', 'video.sqlite');
    if (fs.existsSync(bundledPath)) {
      try {
        fs.copyFileSync(bundledPath, tmpPath);
        return tmpPath;
      } catch (_) {}
    }
    return tmpPath;
  }
  return path.join(process.cwd(), 'data', 'video.sqlite');
}

async function getDb() {
  if (db) return db;
  if (dbPromise) return dbPromise;

  dbPromise = (async () => {
    if (!SQL) {
      SQL = await initSqlJs();
    }
    const dbPath = getSqlitePath();
    if (fs.existsSync(dbPath)) {
      try {
        const buffer = fs.readFileSync(dbPath);
        db = new SQL.Database(buffer);
      } catch (err) {
        console.warn('Could not read existing SQLite file, creating fresh DB:', err);
        db = new SQL.Database();
      }
    } else {
      db = new SQL.Database();
    }

    createTablesAndSeed(db);
    return db;
  })();

  return dbPromise;
}

function createTablesAndSeed(database) {
  database.run(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
    CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, name TEXT, sort_order INTEGER);
    CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY, name TEXT, category_id TEXT, price REAL, is_veg INTEGER, short_code TEXT, in_stock INTEGER, data_json TEXT);
    CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, bill_no TEXT, token_no TEXT, order_type TEXT, payment_mode TEXT, total REAL, data_json TEXT, created_at TEXT);
    CREATE TABLE IF NOT EXISTS held_bills (id TEXT PRIMARY KEY, label TEXT, data_json TEXT, created_at TEXT);
    CREATE TABLE IF NOT EXISTS kots (id TEXT PRIMARY KEY, kot_no TEXT, bill_no TEXT, data_json TEXT, created_at TEXT);
    CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, name TEXT, phone TEXT, address TEXT);
  `);

  // Check if categories already exist
  let catCount = 0;
  try {
    const res = database.exec('SELECT count(*) FROM categories');
    if (res.length && res[0].values) catCount = res[0].values[0][0];
  } catch (_) {}

  if (catCount === 0) {
    try {
      const dbJsonPath = path.join(process.cwd(), 'data', 'db.json');
      if (fs.existsSync(dbJsonPath)) {
        const raw = fs.readFileSync(dbJsonPath, 'utf8');
        const data = JSON.parse(raw);

        if (data.settings) {
          Object.keys(data.settings).forEach(k => {
            database.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [k, JSON.stringify(data.settings[k])]);
          });
        }

        if (Array.isArray(data.categories)) {
          data.categories.forEach((cat, idx) => {
            database.run('INSERT OR REPLACE INTO categories (id, name, sort_order) VALUES (?, ?, ?)', [cat.id, cat.name, idx]);
          });
        }

        if (Array.isArray(data.items)) {
          data.items.forEach(item => {
            database.run(
              'INSERT OR REPLACE INTO items (id, name, category_id, price, is_veg, short_code, in_stock, data_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
              [
                item.id,
                item.name,
                item.categoryId,
                item.price || 0,
                item.isVeg ? 1 : 0,
                item.shortCode || '',
                item.inStock !== false ? 1 : 0,
                JSON.stringify(item)
              ]
            );
          });
        }
      }
    } catch (seedErr) {
      console.warn('Could not auto-seed SQLite tables:', seedErr);
    }
  }
}

function persistDb() {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    const targetPath = getSqlitePath();
    fs.writeFileSync(targetPath, buffer);
  } catch (err) {
    console.warn('Could not persist SQLite buffer to disk:', err);
  }
}

async function getFullState() {
  const database = await getDb();

  // 1. Settings
  const settings = {};
  try {
    const sRes = database.exec('SELECT key, value FROM settings');
    if (sRes.length && sRes[0].values) {
      sRes[0].values.forEach(([k, v]) => {
        try { settings[k] = JSON.parse(v); } catch (_) { settings[k] = v; }
      });
    }
  } catch (_) {}

  // 2. Categories
  const categories = [];
  try {
    const cRes = database.exec('SELECT id, name, sort_order FROM categories ORDER BY sort_order ASC');
    if (cRes.length && cRes[0].values) {
      cRes[0].values.forEach(([id, name]) => {
        categories.push({ id, name });
      });
    }
  } catch (_) {}

  // 3. Items
  const items = [];
  try {
    const iRes = database.exec('SELECT data_json FROM items');
    if (iRes.length && iRes[0].values) {
      iRes[0].values.forEach(([dataJson]) => {
        try { items.push(JSON.parse(dataJson)); } catch (_) {}
      });
    }
  } catch (_) {}

  // 4. Orders
  const orders = [];
  try {
    const oRes = database.exec('SELECT data_json FROM orders ORDER BY created_at DESC');
    if (oRes.length && oRes[0].values) {
      oRes[0].values.forEach(([dataJson]) => {
        try { orders.push(JSON.parse(dataJson)); } catch (_) {}
      });
    }
  } catch (_) {}

  // 5. Held Bills
  const heldBills = [];
  try {
    const hRes = database.exec('SELECT data_json FROM held_bills ORDER BY created_at DESC');
    if (hRes.length && hRes[0].values) {
      hRes[0].values.forEach(([dataJson]) => {
        try { heldBills.push(JSON.parse(dataJson)); } catch (_) {}
      });
    }
  } catch (_) {}

  // 6. KOTs
  const kots = [];
  try {
    const kRes = database.exec('SELECT data_json FROM kots ORDER BY created_at DESC');
    if (kRes.length && kRes[0].values) {
      kRes[0].values.forEach(([dataJson]) => {
        try { kots.push(JSON.parse(dataJson)); } catch (_) {}
      });
    }
  } catch (_) {}

  return {
    settings,
    categories,
    items,
    orders,
    heldBills,
    kots,
    tables: [
      { id: 't1', name: 'Table 1', capacity: 4, status: 'vacant' },
      { id: 't2', name: 'Table 2', capacity: 2, status: 'vacant' },
      { id: 't3', name: 'Table 3', capacity: 6, status: 'vacant' },
      { id: 't4', name: 'Table 4', capacity: 4, status: 'vacant' },
      { id: 't5', name: 'Table 5', capacity: 4, status: 'vacant' },
      { id: 't6', name: 'Table 6', capacity: 8, status: 'vacant' }
    ],
    onlineOrders: [],
    expenses: [],
    customers: [],
    inventory: [],
    cashFlow: { openingCash: 2500, cashIn: 0, cashOut: 0, closingCash: 2500 }
  };
}

async function insertOrUpdateOrder(order) {
  const database = await getDb();
  const id = String(order.id || order.billNo || Date.now());
  const billNo = String(order.billNo || id);
  const tokenNo = String(order.tokenNo || '');
  const orderType = String(order.orderType || 'Dine In');
  const paymentMode = String(order.paymentMode || 'Cash');
  const total = Number(order.total || 0);
  const dataJson = JSON.stringify(order);
  const createdAt = String(order.createdAt || new Date().toISOString());

  database.run(
    'INSERT OR REPLACE INTO orders (id, bill_no, token_no, order_type, payment_mode, total, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, billNo, tokenNo, orderType, paymentMode, total, dataJson, createdAt]
  );
  persistDb();
  return order;
}

async function deleteOrderById(idOrBillNo) {
  const database = await getDb();
  database.run('DELETE FROM orders WHERE id = ? OR bill_no = ?', [String(idOrBillNo), String(idOrBillNo)]);
  persistDb();
  return true;
}

async function clearOrdersTable() {
  const database = await getDb();
  database.run('DELETE FROM orders');
  persistDb();
  return true;
}

async function saveSyncState(fullState) {
  const database = await getDb();

  // Save orders
  if (Array.isArray(fullState.orders)) {
    fullState.orders.forEach(order => {
      insertOrUpdateOrder(order);
    });
  }

  // Save held bills
  if (Array.isArray(fullState.heldBills)) {
    database.run('DELETE FROM held_bills');
    fullState.heldBills.forEach(hb => {
      const id = String(hb.id || Date.now());
      database.run(
        'INSERT OR REPLACE INTO held_bills (id, label, data_json, created_at) VALUES (?, ?, ?, ?)',
        [id, hb.label || 'Held Order', JSON.stringify(hb), hb.createdAt || new Date().toISOString()]
      );
    });
  }

  // Save settings
  if (fullState.settings && typeof fullState.settings === 'object') {
    Object.keys(fullState.settings).forEach(k => {
      database.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [k, JSON.stringify(fullState.settings[k])]);
    });
  }

  // Save items (if prices edited)
  if (Array.isArray(fullState.items)) {
    fullState.items.forEach(item => {
      database.run(
        'INSERT OR REPLACE INTO items (id, name, category_id, price, is_veg, short_code, in_stock, data_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          item.id,
          item.name,
          item.categoryId,
          item.price || 0,
          item.isVeg ? 1 : 0,
          item.shortCode || '',
          item.inStock !== false ? 1 : 0,
          JSON.stringify(item)
        ]
      );
    });
  }

  persistDb();
  return true;
}

module.exports = {
  getDb,
  getFullState,
  insertOrUpdateOrder,
  deleteOrderById,
  clearOrdersTable,
  saveSyncState,
  persistDb
};
