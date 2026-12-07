// Northfield Supply backend – zero dependencies, Node 16+.
// Run:  node backend/backend.js   then open http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, '..', 'e-comerce');
const DATA_FILE = path.join(__dirname, 'data.json');

const SEED = {
  products: [
    { id: 'p1', name: 'Ridgeline 2P Tent', category: 'Shelter', price: 249, stock: 12, color: '#2e7d6b' },
    { id: 'p2', name: 'Basecamp 4P Tent', category: 'Shelter', price: 389, stock: 5, color: '#1f5f8b' },
    { id: 'p3', name: 'Tarp Kit 3x3m', category: 'Shelter', price: 59, stock: 30, color: '#6b7a3a' },
    { id: 'p4', name: 'Summit 45L Pack', category: 'Packs', price: 179, stock: 18, color: '#b5532f' },
    { id: 'p5', name: 'Daybreak 20L Pack', category: 'Packs', price: 89, stock: 25, color: '#7a4e9e' },
    { id: 'p6', name: 'Trail Stove', category: 'Cooking', price: 45, stock: 40, color: '#c07a00' },
    { id: 'p7', name: 'Titanium Cook Set', category: 'Cooking', price: 72, stock: 0, color: '#4a5568' },
    { id: 'p8', name: 'Down Quilt -5°C', category: 'Sleep', price: 215, stock: 9, color: '#14213d' },
    { id: 'p9', name: 'Insulated Sleeping Pad', category: 'Sleep', price: 99, stock: 20, color: '#2a7f9e' },
  ],
  orders: [],
};

// ---------- storage (JSON file) ----------
function load() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { save(SEED); return structuredClone(SEED); }
}
function save(db) { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }

// ---------- pricing ----------
const TAX_RATE = 0.08, FREE_SHIPPING_OVER = 100, SHIPPING = 8;

function priceCart(db, items) {
  if (!Array.isArray(items) || !items.length) throw httpError(400, 'Cart is empty.');
  const lines = items.map(({ id, qty }) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) throw httpError(400, `Unknown product: ${id}`);
    if (!Number.isInteger(qty) || qty < 1) throw httpError(400, 'Invalid quantity.');
    if (qty > p.stock) throw httpError(409, `Only ${p.stock} of ${p.name} in stock.`);
    return { id, name: p.name, qty, unitPrice: p.price, lineTotal: p.price * qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;
  return { lines, subtotal, shipping, tax, total };
}

// ---------- routes ----------
const routes = [
  ['GET', /^\/api\/products$/, (db) => db.products],

  ['GET', /^\/api\/products\/([\w-]+)$/, (db, m) => {
    const p = db.products.find((x) => x.id === m[1]);
    if (!p) throw httpError(404, 'Product not found.');
    return p;
  }],

  ['POST', /^\/api\/cart\/price$/, (db, m, body) => priceCart(db, body.items)],

  ['POST', /^\/api\/orders$/, (db, m, body) => {
    const c = body.customer || {};
    if (!c.name || !/^\S+@\S+\.\S+$/.test(c.email || '') || !c.address)
      throw httpError(400, 'Name, valid email and address are required.');
    const priced = priceCart(db, body.items);
    priced.lines.forEach((l) => { db.products.find((p) => p.id === l.id).stock -= l.qty; });
    const order = {
      id: 'NF-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
      customer: { name: String(c.name), email: String(c.email), address: String(c.address) },
      ...priced,
      status: 'received',
      createdAt: new Date().toISOString(),
    };
    db.orders.push(order);
    save(db);
    return order;
  }, 201],

  ['GET', /^\/api\/orders\/([\w-]+)$/, (db, m) => {
    const o = db.orders.find((x) => x.id === m[1]);
    if (!o) throw httpError(404, 'Order not found.');
    return o;
  }],
];

// ---------- helpers ----------
function httpError(status, message) { return Object.assign(new Error(message), { status }); }

function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) { req.destroy(); reject(httpError(413, 'Body too large.')); } });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(httpError(400, 'Invalid JSON.')); } });
  });
}

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
  const file = path.normalize(path.join(FRONTEND_DIR, rel));
  if (!file.startsWith(FRONTEND_DIR)) return send(res, 403, { error: 'Forbidden.' });
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, { error: 'Not found.' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}

// ---------- server ----------
http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (!pathname.startsWith('/api/')) return serveStatic(req, res, pathname);

  try {
    for (const [method, pattern, handler, status = 200] of routes) {
      const m = pathname.match(pattern);
      if (req.method === method && m) {
        const body = method === 'POST' ? await readBody(req) : {};
        return send(res, status, handler(load(), m, body));
      }
    }
    send(res, 404, { error: 'Unknown endpoint.' });
  } catch (err) {
    send(res, err.status || 500, { error: err.status ? err.message : 'Server error.' });
    if (!err.status) console.error(err);
  }
}).listen(PORT, () => console.log(`Northfield Supply running at http://localhost:${PORT}`));
