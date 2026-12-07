// Northfield Supply – storefront logic.
// Talks to backend/backend.js (run it with: node backend/backend.js).
const API = location.protocol === 'file:' ? 'http://localhost:3000' : '';
const $ = (id) => document.getElementById(id);
const money = (n) => '$' + n.toFixed(2);

let products = [];
let category = 'All';
let query = '';
let cart = loadCart(); // { productId: qty }

function loadCart() {
  try { return JSON.parse(localStorage.getItem('cart')) || {}; } catch { return {}; }
}
function saveCart() {
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch {}
  $('cart-count').textContent = Object.values(cart).reduce((a, b) => a + b, 0);
}

async function api(path, options) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

async function init() {
  saveCart();
  try {
    products = await api('/api/products');
  } catch {
    $('grid').innerHTML = '<p class="empty">Can’t reach the store server. Start it with <code>node backend/backend.js</code> and reload.</p>';
    return;
  }
  renderFilters();
  renderGrid();
}

function renderFilters() {
  const cats = ['All', ...new Set(products.map((p) => p.category))];
  $('filters').innerHTML = '';
  cats.forEach((c) => {
    const b = document.createElement('button');
    b.textContent = c;
    b.setAttribute('aria-pressed', c === category);
    b.onclick = () => { category = c; renderFilters(); renderGrid(); };
    $('filters').appendChild(b);
  });
}

function renderGrid() {
  const list = products.filter((p) =>
    (category === 'All' || p.category === category) &&
    p.name.toLowerCase().includes(query));
  $('grid').innerHTML = list.length ? '' : '<p class="empty">No gear matches that search.</p>';
  list.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="swatch" style="background:${p.color}">${p.name[0]}</div>
      <div class="card-body">
        <h3></h3><span class="cat"></span>
        <div class="row"><span class="price">${money(p.price)}</span>
        <button class="add" ${p.stock < 1 ? 'disabled' : ''}>${p.stock < 1 ? 'Sold out' : 'Add to cart'}</button></div>
      </div>`;
    card.querySelector('h3').textContent = p.name;
    card.querySelector('.cat').textContent = `${p.category} · ${p.stock} in stock`;
    card.querySelector('.add').onclick = () => addToCart(p.id);
    $('grid').appendChild(card);
  });
}

function addToCart(id) {
  const p = products.find((x) => x.id === id);
  if ((cart[id] || 0) >= p.stock) return setMessage('No more of that in stock.', 'err');
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  openCart();
}

function changeQty(id, delta) {
  const p = products.find((x) => x.id === id);
  const next = (cart[id] || 0) + delta;
  if (next <= 0) delete cart[id];
  else if (next <= p.stock) cart[id] = next;
  saveCart();
  renderCart();
}

async function renderCart() {
  const ids = Object.keys(cart);
  $('cart-items').innerHTML = ids.length ? '' : '<li>Your cart is empty. Add something from the shop.</li>';
  $('totals').innerHTML = '';
  $('place-order').disabled = !ids.length;
  if (!ids.length) return;

  ids.forEach((id) => {
    const p = products.find((x) => x.id === id);
    if (!p) { delete cart[id]; return; }
    const li = document.createElement('li');
    li.innerHTML = `<strong></strong><span>${money(p.price * cart[id])}</span>
      <div class="qty"><button aria-label="Decrease">−</button><span>${cart[id]}</span><button aria-label="Increase">+</button></div>
      <button class="remove">Remove</button>`;
    li.querySelector('strong').textContent = p.name;
    const [dec, inc] = li.querySelectorAll('.qty button');
    dec.onclick = () => changeQty(id, -1);
    inc.onclick = () => changeQty(id, 1);
    li.querySelector('.remove').onclick = () => changeQty(id, -cart[id]);
    $('cart-items').appendChild(li);
  });

  // Totals come from the server so prices can't be tampered with.
  try {
    const t = await api('/api/cart/price', { method: 'POST', body: JSON.stringify({ items: toItems() }) });
    $('totals').innerHTML = `
      <div><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
      <div><span>Shipping</span><span>${t.shipping ? money(t.shipping) : 'Free'}</span></div>
      <div><span>Tax</span><span>${money(t.tax)}</span></div>
      <div class="grand"><span>Total</span><span>${money(t.total)}</span></div>`;
  } catch (e) { setMessage(e.message, 'err'); }
}

const toItems = () => Object.entries(cart).map(([id, qty]) => ({ id, qty }));

function setMessage(text, type = '') {
  $('message').textContent = text;
  $('message').className = 'message ' + type;
}

function openCart() {
  $('drawer').classList.add('open');
  $('scrim').classList.add('open');
  $('drawer').setAttribute('aria-hidden', 'false');
  setMessage('');
  renderCart();
}
function closeCart() {
  $('drawer').classList.remove('open');
  $('scrim').classList.remove('open');
  $('drawer').setAttribute('aria-hidden', 'true');
}

$('checkout').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  $('place-order').disabled = true;
  try {
    const order = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        customer: { name: f.get('name'), email: f.get('email'), address: f.get('address') },
        items: toItems(),
      }),
    });
    cart = {}; saveCart(); e.target.reset();
    products = await api('/api/products');
    renderGrid(); renderCart();
    setMessage(`Order ${order.id} placed. Total ${money(order.total)}.`, 'ok');
  } catch (err) {
    setMessage(err.message, 'err');
    $('place-order').disabled = false;
  }
});

$('cart-btn').onclick = openCart;
$('close-cart').onclick = closeCart;
$('scrim').onclick = closeCart;
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCart(); });
$('search').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); renderGrid(); });

init();
