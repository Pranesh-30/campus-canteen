'use strict';

const MENU = [
  { id: 1, name: 'Idli Sambar',   cat: 'Breakfast', price: 40, emoji: '🍚', desc: '3 idlis with sambar' },
  { id: 2, name: 'Masala Dosa',   cat: 'Breakfast', price: 60, emoji: '🥞', desc: 'Crisp dosa, potato filling' },
  { id: 3, name: 'Veg Thali',     cat: 'Lunch',     price: 90, emoji: '🍛', desc: 'Rice, dal, sabzi, roti' },
  { id: 4, name: 'Chole Bhature', cat: 'Lunch',     price: 70, emoji: '🥘', desc: 'Spicy chole, 2 bhature' },
  { id: 5, name: 'Samosa',        cat: 'Snacks',    price: 15, emoji: '🥟', desc: 'Served with chutney' },
  { id: 6, name: 'Vada Pav',      cat: 'Snacks',    price: 25, emoji: '🍔', desc: 'Mumbai-style street snack' },
  { id: 7, name: 'Masala Chai',   cat: 'Beverages', price: 15, emoji: '☕', desc: 'Hot ginger-cardamom tea' },
  { id: 8, name: 'Cold Coffee',   cat: 'Beverages', price: 50, emoji: '🧋', desc: 'Chilled, creamy, sweet' }
];
const CATS = ['All', 'Breakfast', 'Lunch', 'Snacks', 'Beverages'];

const $ = (s) => document.querySelector(s);
const inr = (n) => '₹' + n.toLocaleString('en-IN');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let cart = load('canteen_cart', {});      // { itemId: qty }
let orders = load('canteen_orders', []);  // newest first
let category = 'All';

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, isError) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('error', !!isError);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Tabs ---------- */
function showTab(name) {
  document.querySelectorAll('.tab').forEach((b) => {
    const on = b.dataset.tab === name;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on);
  });
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === name));
  window.scrollTo({ top: 0 });
}
document.querySelector('.tabs').addEventListener('click', (e) => {
  const b = e.target.closest('.tab');
  if (b) showTab(b.dataset.tab);
});

/* ---------- Menu ---------- */
function renderFilters() {
  $('#filters').innerHTML = CATS.map((c) =>
    `<button class="chip ${c === category ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');
}
function renderMenu() {
  const items = MENU.filter((m) => category === 'All' || m.cat === category);
  $('#menuGrid').innerHTML = items.map((m) => `
    <article class="item">
      <div class="emoji" aria-hidden="true">${m.emoji}</div>
      <h3>${m.name}</h3>
      <small>${m.desc}</small>
      <span class="price">${inr(m.price)}</span>
      <button class="add" data-add="${m.id}">Add to Cart</button>
    </article>`).join('');
}
$('#filters').addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  category = b.dataset.cat;
  renderFilters(); renderMenu();
});
$('#menuGrid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  const id = +b.dataset.add;
  cart[id] = (cart[id] || 0) + 1;
  persistCart();
  toast(`${MENU.find((m) => m.id === id).name} added to cart`);
});

/* ---------- Cart ---------- */
const cartEntries = () => Object.entries(cart).map(([id, qty]) => ({ ...MENU.find((m) => m.id === +id), qty }));
const cartTotal = () => cartEntries().reduce((s, i) => s + i.price * i.qty, 0);

function persistCart() { save('canteen_cart', cart); renderCart(); }

function renderCart() {
  const entries = cartEntries();
  const count = entries.reduce((s, i) => s + i.qty, 0);
  const pill = $('#cartCount');
  pill.textContent = count; pill.hidden = !count;

  if (!entries.length) {
    $('#cartList').innerHTML = `<div class="empty"><span class="big">🛒</span>Your cart is empty.<br><button data-goto="menu">Browse menu</button></div>`;
    $('#checkout').hidden = true;
    return;
  }
  $('#cartList').innerHTML = entries.map((i) => `
    <div class="row">
      <div class="emoji" aria-hidden="true">${i.emoji}</div>
      <div class="info"><b>${i.name}</b><span>${inr(i.price)} × ${i.qty} = ${inr(i.price * i.qty)}</span>
        <button class="remove" data-remove="${i.id}">Remove</button></div>
      <div class="qty">
        <button data-dec="${i.id}" aria-label="Decrease ${i.name}">−</button>
        <b>${i.qty}</b>
        <button data-inc="${i.id}" aria-label="Increase ${i.name}">+</button>
      </div>
    </div>`).join('');
  $('#cartTotal').textContent = inr(cartTotal());
  $('#checkout').hidden = false;
}
$('#cartList').addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.goto) return showTab(t.dataset.goto);
  const id = +(t.dataset.inc || t.dataset.dec || t.dataset.remove);
  if (!id) return;
  if (t.dataset.inc) cart[id]++;
  else if (t.dataset.dec) { if (--cart[id] <= 0) delete cart[id]; }
  else { delete cart[id]; toast('Item removed'); }
  persistCart();
});

$('#placeOrder').addEventListener('click', () => {
  const input = $('#studentName');
  const name = input.value.trim();
  if (!name) {
    input.classList.add('invalid'); input.focus();
    return toast('Enter your name or roll number to place the order', true);
  }
  input.classList.remove('invalid');
  const items = cartEntries().map(({ name, qty, price, emoji }) => ({ name, qty, price, emoji }));
  const order = {
    id: 'ORD-' + Date.now().toString(36).toUpperCase().slice(-6),
    student: name, time: new Date().toISOString(),
    items, total: cartTotal(), status: 'Preparing'
  };
  orders.unshift(order);
  save('canteen_orders', orders);
  cart = {}; persistCart(); renderOrders();
  input.value = '';
  toast(`Order ${order.id} placed. Preparing now!`);
  showTab('orders');
});
$('#studentName').addEventListener('input', (e) => e.target.classList.remove('invalid'));

/* ---------- Orders ---------- */
function renderOrders() {
  if (!orders.length) {
    $('#orderList').innerHTML = `<div class="empty"><span class="big">🧾</span>No orders yet.<br><button data-goto="menu">Order something</button></div>`;
    return;
  }
  $('#orderList').innerHTML = orders.map((o) => `
    <article class="order">
      <div class="order-head"><b>${esc(o.id)}</b><span class="status">${esc(o.status)}</span></div>
      <div class="meta">${esc(o.student)} · ${new Date(o.time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</div>
      <ul>${o.items.map((i) => `<li>${i.emoji} ${esc(i.name)} × ${i.qty}</li>`).join('')}</ul>
      <div class="sum">Total ${inr(o.total)}</div>
    </article>`).join('');
}
$('#orderList').addEventListener('click', (e) => { if (e.target.dataset.goto) showTab(e.target.dataset.goto); });

/* ---------- Online / offline badge ---------- */
function updateStatus() {
  const on = navigator.onLine, s = $('#status');
  s.textContent = on ? 'Online' : 'Offline';
  s.classList.toggle('online', on); s.classList.toggle('offline', !on);
}
window.addEventListener('online', () => { updateStatus(); toast('Back online'); });
window.addEventListener('offline', () => { updateStatus(); toast('You are offline. Orders still save on this device.'); });

/* ---------- PWA install ---------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); deferredPrompt = e; $('#installBtn').hidden = false;
});
$('#installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') toast('Installing Campus Canteen…');
  deferredPrompt = null; $('#installBtn').hidden = true;
});
window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; toast('App installed'); });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((err) => console.warn('SW failed', err)));
}

/* ---------- Init ---------- */
renderFilters(); renderMenu(); renderCart(); renderOrders(); updateStatus();
