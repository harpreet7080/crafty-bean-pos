
const fs = require('fs');
// Mock state and dom
global.state = {
  settings: { restaurantName: 'Crafty Bean', city: 'SHAHKOT', gstin: '03ILYPS9916L1ZU', taxRates: { cgst: 2.5, sgst: 2.5 } },
  cart: [{ name: 'Chicken Garlic Breads', price: 149, qty: 1, isVeg: false }]
};
global.window = {};
global.document = { title: '' };
const code = fs.readFileSync('app.js', 'utf8');
eval(code);

const kot = {
  id: 'KOT-1',
  kotNo: '1',
  table: 'Table 1',
  orderType: 'dine-in',
  pax: 1,
  items: [{ name: 'Chicken Garlic Breads', qty: 1, notes: '' }]
};
const order = {
  billNo: '6798',
  kotNo: 'KOT-1',
  table: 'Table 1',
  orderType: 'dine-in',
  items: [{ name: 'Chicken Garlic Breads', qty: 1, price: 149 }],
  subtotal: 149,
  cgst: 3.73,
  sgst: 3.73,
  total: 156
};

const combined = generateCombinedKotAndBillHtml(kot, order);
const fullHtml = wrapPrintHtml(combined);
fs.writeFileSync('generated_print_test.html', fullHtml);
console.log('generated_print_test.html written, length:', fullHtml.length);
