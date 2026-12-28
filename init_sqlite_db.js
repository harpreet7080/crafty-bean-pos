const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

async function createSqliteDb() {
  console.log('Initializing SQLite database with sql.js...');
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT,
      sort_order INTEGER
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      name TEXT,
      category_id TEXT,
      price REAL,
      is_veg INTEGER,
      short_code TEXT,
      in_stock INTEGER,
      data_json TEXT
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      bill_no TEXT,
      token_no TEXT,
      order_type TEXT,
      payment_mode TEXT,
      total REAL,
      data_json TEXT,
      created_at TEXT
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS held_bills (
      id TEXT PRIMARY KEY,
      label TEXT,
      data_json TEXT,
      created_at TEXT
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS kots (
      id TEXT PRIMARY KEY,
      kot_no TEXT,
      bill_no TEXT,
      data_json TEXT,
      created_at TEXT
    );
  `);

  // Load existing data from data/db.json if available
  const dbJsonPath = path.join(__dirname, 'data', 'db.json');
  if (fs.existsSync(dbJsonPath)) {
    const raw = fs.readFileSync(dbJsonPath, 'utf8');
    const data = JSON.parse(raw);

    // Populate settings
    if (data.settings) {
      Object.keys(data.settings).forEach(k => {
        db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [k, JSON.stringify(data.settings[k])]);
      });
    }

    // Populate categories
    if (Array.isArray(data.categories)) {
      data.categories.forEach((cat, idx) => {
        db.run('INSERT OR REPLACE INTO categories (id, name, sort_order) VALUES (?, ?, ?)', [cat.id, cat.name, idx]);
      });
    }

    // Populate items
    if (Array.isArray(data.items)) {
      data.items.forEach(item => {
        db.run(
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

    // Populate orders if any
    if (Array.isArray(data.orders)) {
      data.orders.forEach(order => {
        db.run(
          'INSERT OR REPLACE INTO orders (id, bill_no, token_no, order_type, payment_mode, total, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [
            order.id || order.billNo,
            order.billNo,
            order.tokenNo || '',
            order.orderType || 'Dine In',
            order.paymentMode || 'Cash',
            order.total || 0,
            JSON.stringify(order),
            order.createdAt || new Date().toISOString()
          ]
        );
      });
    }
  }

  // Export binary database buffer
  const binaryArray = db.export();
  const buffer = Buffer.from(binaryArray);
  const outPath = path.join(__dirname, 'data', 'video.sqlite');
  fs.writeFileSync(outPath, buffer);
  console.log(`SQLite database successfully written to: ${outPath} (${(buffer.length / 1024).toFixed(1)} KB)`);

  // Verify by re-opening and counting rows
  const verifyDb = new SQL.Database(buffer);
  const catsCount = verifyDb.exec('SELECT count(*) FROM categories')[0].values[0][0];
  const itemsCount = verifyDb.exec('SELECT count(*) FROM items')[0].values[0][0];
  const settingsCount = verifyDb.exec('SELECT count(*) FROM settings')[0].values[0][0];
  console.log(`Verification: ${catsCount} categories, ${itemsCount} items, ${settingsCount} settings in SQLite.`);
}

createSqliteDb().catch(console.error);
