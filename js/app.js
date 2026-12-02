(() => {
'use strict';

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const chf = n => 'CHF ' + n.toLocaleString('de-CH', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace(/,/g, "'") + (n % 1 ? '' : '.–');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('gs_' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gs_' + k, JSON.stringify(v)); } catch {} }
};
const byId = id => PRODUCTS.find(p => p.id === id);
const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
const legalBadge = l => `<span class="legal legal--${LEGAL_INFO[l].cls}" title="${esc(LEGAL_INFO[l].text)}">${LEGAL_INFO[l].label}</span>`;
const thumb = p => `<div class="li-thumb" style="--g:${GRAD[p.cat]}">${ICONS[p.type]}</div>`;

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ---------- State ---------- */
const state = {
  cart: store.get('cart', []),          // [{id, qty}]
  wish: store.get('wish', []),          // [id]
  compare: [],
  promo: store.get('promo', null),
  f: { cat: 'all', cal: null, legal: [], max: 6000, stock: false, sale: false, sort: 'pop' }
};

/* ---------- Age gate ---------- */
if (!store.get('age', false)) {
  $('#ageGate').hidden = false;
  document.body.style.overflow = 'hidden';
}
$('#ageYes').onclick = () => { store.set('age', true); $('#ageGate').hidden = true; document.body.style.overflow = ''; };

/* ---------- Theme ---------- */
const savedTheme = store.get('theme', null);
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
$('#themeBtn').onclick = () => {
  const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next; store.set('theme', next);
};

/* ---------- Header ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 10), { passive: true });
$('#menuBtn').onclick = () => { $('#nav').classList.add('on'); overlay(true, () => $('#nav').classList.remove('on')); };
$$('#nav a').forEach(a => a.addEventListener('click', () => { $('#nav').classList.remove('on'); overlay(false); }));
$('#year').textContent = new Date().getFullYear();

/* ---------- Hero ---------- */
$('#brandTrack').innerHTML = [...BRANDS, ...BRANDS].map(b => `<span>${b}</span>`).join('');
const counterIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))).toLocaleString('de-CH').replace(/,/g, "'"); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); counterIO.unobserve(el);
}));
$$('[data-count]').forEach(el => counterIO.observe(el));

/* ---------- Kategorien ---------- */
$('#catGrid').innerHTML = CATEGORIES.filter(c => c.id !== 'ordonnanz' || true).slice(0, 5).map(c => `
  <div class="cat reveal" style="--g:${GRAD[c.id]}" data-cat="${c.id}">
    <span class="cat-ico">${c.icon}</span>
    <h3>${c.name}</h3><p>${c.desc} · ${PRODUCTS.filter(p => p.cat === c.id).length} Artikel</p>
  </div>`).join('');

document.addEventListener('click', e => {
  const c = e.target.closest('[data-cat]');
  if (!c) return;
  e.preventDefault();
  if ($('#drawer').classList.contains('on') || $('#nav').classList.contains('on')) closeAll();
  state.f.cat = c.dataset.cat; state.f.cal = null;
  renderChips(); renderProducts();
  $('#shop').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Filter ---------- */
function renderChips() {
  $('#catChips').innerHTML = [{ id: 'all', name: 'Alle' }, ...CATEGORIES].map(c =>
    `<button class="chip ${state.f.cat === c.id ? 'on' : ''}" data-fcat="${c.id}">${c.name}</button>`).join('');
  const cals = [...new Set(PRODUCTS.filter(p => p.cal !== '–' && (state.f.cat === 'all' || p.cat === state.f.cat)).map(p => p.cal))].sort();
  $('#calChips').innerHTML = cals.map(c => `<button class="chip ${state.f.cal === c ? 'on' : ''}" data-fcal="${esc(c)}">${esc(c)}</button>`).join('') || '<span class="muted small">–</span>';
  $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.cat === state.f.cat && state.f.cat !== 'all'));
}
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('[data-fcat],[data-fcal]'); if (!b) return;
  if (b.dataset.fcat) { state.f.cat = b.dataset.fcat; state.f.cal = null; }
  else state.f.cal = state.f.cal === b.dataset.fcal ? null : b.dataset.fcal;
  renderChips(); renderProducts();
});
$$('.legalF').forEach(i => i.onchange = () => { state.f.legal = $$('.legalF:checked').map(x => x.value); renderProducts(); });
$('#priceRange').oninput = e => { state.f.max = +e.target.value; renderProducts(); };
$('#stockOnly').onchange = e => { state.f.stock = e.target.checked; renderProducts(); };
$('#saleOnly').onchange = e => { state.f.sale = e.target.checked; renderProducts(); };
$('#sortSel').onchange = e => { state.f.sort = e.target.value; renderProducts(); };
$('#filterToggle').onclick = () => $('#filters').classList.toggle('on');
$('#resetFilters').onclick = resetFilters;
function resetFilters() {
  Object.assign(state.f, { cat: 'all', cal: null, legal: [], max: 6000, stock: false, sale: false });
  $$('.legalF').forEach(i => i.checked = false);
  $('#priceRange').value = 6000; $('#stockOnly').checked = $('#saleOnly').checked = false;
  renderChips(); renderProducts();
}

function filtered() {
  const f = state.f;
  let list = PRODUCTS.filter(p =>
    (f.cat === 'all' || p.cat === f.cat) &&
    (!f.cal || p.cal === f.cal) &&
    (!f.legal.length || f.legal.includes(p.legal === 'mun' ? 'vertrag' : p.legal)) &&
    p.price <= f.max && (!f.stock || p.stock > 0) && (!f.sale || p.old));
  const s = { pop: (a, b) => b.pop - a.pop, new: (a, b) => (b.isNew|0) - (a.isNew|0) || b.id - a.id,
    asc: (a, b) => a.price - b.price, desc: (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating };
  return list.sort(s[f.sort]);
}

/* ---------- Produkte ---------- */
const heart = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.4 1 5 3 1.6-2 3-3 5-3 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z"/></svg>';
const eye = '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const cmp = '<svg viewBox="0 0 24 24"><path d="M8 3v18M16 3v18M3 8h5M16 16h5"/></svg>';
const plus = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';

function stockLabel(p) {
  if (p.stock === 0) return '<span class="stock out">Auf Bestellung</span>';
  if (p.stock <= 3) return `<span class="stock low">Nur noch ${p.stock}</span>`;
  return '<span class="stock">An Lager</span>';
}

function card(p, i) {
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  return `<article class="card" style="animation-delay:${Math.min(i, 12) * 35}ms" data-id="${p.id}">
    <div class="card-img" style="--g:${GRAD[p.cat]}" data-qv="${p.id}">
      ${ICONS[p.type]}
      <div class="card-tags">${off ? `<span class="tag tag--sale">−${off}%</span>` : ''}${p.isNew ? '<span class="tag tag--new">Neu</span>' : ''}</div>
    </div>
    <div class="card-actions">
      <button data-wish="${p.id}" class="${state.wish.includes(p.id) ? 'on' : ''}" aria-label="Merken">${heart}</button>
      <button data-qv="${p.id}" aria-label="Schnellansicht">${eye}</button>
      <button data-cmp="${p.id}" class="${state.compare.includes(p.id) ? 'on' : ''}" aria-label="Vergleichen">${cmp}</button>
    </div>
    <div class="card-body">
      <span class="card-brand">${esc(p.brand)}</span>
      <span class="card-name" data-qv="${p.id}">${esc(p.name)}</span>
      <div class="card-meta"><span class="rating">${stars(p.rating)}</span><span class="muted">(${p.reviews})</span></div>
      <div class="card-meta">${legalBadge(p.legal)}${p.cal !== '–' ? `<span class="muted">${esc(p.cal)}</span>` : ''}</div>
      ${stockLabel(p)}
      <div class="card-foot">
        <span class="price">${chf(p.price)}${p.old ? `<s>${chf(p.old)}</s>` : ''}</span>
        <button class="add-btn" data-add="${p.id}" aria-label="In den Warenkorb">${plus}</button>
      </div>
    </div>
  </article>`;
}

function renderProducts() {
  const list = filtered();
  $('#productGrid').innerHTML = list.map(card).join('');
  $('#emptyState').hidden = list.length > 0;
  $('#resultCount').textContent = `${list.length} Produkt${list.length === 1 ? '' : 'e'}`;
  $('#priceVal').textContent = state.f.max >= 6000 ? 'alle' : chf(state.f.max);
  const af = [];
  if (state.f.cat !== 'all') af.push(CATEGORIES.find(c => c.id === state.f.cat).name);
  if (state.f.cal) af.push(state.f.cal);
  state.f.legal.forEach(l => af.push(LEGAL_INFO[l].label));
  $('#activeFilters').innerHTML = af.map(a => `<span class="chip on">${esc(a)}</span>`).join('');
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-wish],[data-qv],[data-cmp]');
  if (!t) return;
  if (t.dataset.add) addToCart(+t.dataset.add);
  else if (t.dataset.wish) toggleWish(+t.dataset.wish, t);
  else if (t.dataset.cmp) toggleCompare(+t.dataset.cmp, t);
  else if (t.dataset.qv) quickView(+t.dataset.qv);
});

/* ---------- Merkliste ---------- */
function toggleWish(id, btn) {
  const i = state.wish.indexOf(id);
  if (i > -1) state.wish.splice(i, 1); else { state.wish.push(id); toast('❤ Zur Merkliste hinzugefügt'); }
  store.set('wish', state.wish);
  $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('on', state.wish.includes(id)));
  updateBadges();
  if ($('#drawer').dataset.mode === 'wish') renderWish();
}

/* ---------- Vergleich ---------- */
function toggleCompare(id) {
  const i = state.compare.indexOf(id);
  if (i > -1) state.compare.splice(i, 1);
  else { if (state.compare.length >= 3) return toast('Maximal 3 Produkte vergleichen'); state.compare.push(id); }
  $$(`[data-cmp="${id}"]`).forEach(b => b.classList.toggle('on', state.compare.includes(id)));
  renderCompareBar();
}
function renderCompareBar() {
  $('#compareBar').hidden = !state.compare.length;
  $('#compareItems').innerHTML = `<b style="padding:6px 4px">Vergleich (${state.compare.length}/3):</b>` + state.compare.map(id => `<span>${esc(byId(id).name)}</span>`).join('');
}
$('#compareClear').onclick = () => { state.compare = []; renderCompareBar(); renderProducts(); };
$('#compareGo').onclick = () => {
  if (state.compare.length < 2) return toast('Wähle mindestens 2 Produkte');
  const ps = state.compare.map(byId);
  const keys = [...new Set(ps.flatMap(p => Object.keys(p.specs)))];
  const row = (label, fn) => `<tr><th>${label}</th>${ps.map(p => `<td>${fn(p)}</td>`).join('')}</tr>`;
  openModal(`<div class="form-wrap"><span class="eyebrow">Vergleich</span><h2>Produkte vergleichen</h2>
    <div style="overflow:auto"><table class="compare-table">
      <tr><th></th>${ps.map(p => `<td>${thumb(p)}<b style="display:block;margin-top:8px">${esc(p.name)}</b></td>`).join('')}</tr>
      ${row('Preis', p => `<b>${chf(p.price)}</b>`)}
      ${row('Marke', p => esc(p.brand))}
      ${row('Kaliber', p => esc(p.cal))}
      ${row('Bewertung', p => `<span class="rating">${stars(p.rating)}</span> ${p.rating}`)}
      ${row('Bewilligung', p => legalBadge(p.legal))}
      ${keys.map(k => row(esc(k), p => esc(p.specs[k] || '–'))).join('')}
      ${row('', p => `<button class="btn btn--primary btn--sm" data-add="${p.id}">In den Warenkorb</button>`)}
    </table></div></div>`);
};

/* ---------- Schnellansicht ---------- */
function quickView(id) {
  const p = byId(id);
  const related = PRODUCTS.filter(x => x.id !== id && (x.cal === p.cal && p.cal !== '–' || x.cat === p.cat)).slice(0, 3);
  openModal(`<div class="qv">
    <div class="qv-img" style="--g:${GRAD[p.cat]}">${ICONS[p.type]}</div>
    <div class="qv-body">
      <span class="card-brand">${esc(p.brand)}</span>
      <h2>${esc(p.name)}</h2>
      <div class="card-meta"><span class="rating">${stars(p.rating)}</span><span class="muted">${p.rating} · ${p.reviews} Bewertungen</span></div>
      <div class="price">${chf(p.price)}${p.old ? `<s>${chf(p.old)}</s>` : ''}</div>
      ${stockLabel(p)}
      <div class="notice ${p.legal !== 'frei' ? 'notice--warn' : ''}">${legalBadge(p.legal)} ${esc(LEGAL_INFO[p.legal].text)}</div>
      <dl class="specs">${p.cal !== '–' ? `<dt>Kaliber</dt><dd>${esc(p.cal)}</dd>` : ''}${Object.entries(p.specs).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn--primary" data-add="${p.id}">In den Warenkorb ${plus}</button>
        <button class="btn btn--ghost" data-wish="${p.id}">${state.wish.includes(p.id) ? '♥ Gemerkt' : '♡ Merken'}</button>
      </div>
      ${related.length ? `<div><div class="sr-head" style="padding-left:0">Passt dazu</div>${related.map(r => `<div class="sr" data-qv="${r.id}">${thumb(r)}<div><div class="sr-name">${esc(r.name)}</div><div class="sr-sub">${esc(r.brand)} · ${esc(r.cal)}</div></div><span class="sr-price">${chf(r.price)}</span></div>`).join('')}</div>` : ''}
    </div></div>`);
}

/* ---------- Overlay / Modal / Drawer ---------- */
let overlayClose = null;
function overlay(on, onClose) {
  $('#overlay').classList.toggle('on', on);
  overlayClose = on ? onClose : null;
  document.body.style.overflow = on ? 'hidden' : '';
}
$('#overlay').onclick = () => closeAll();
function closeAll() {
  $('#modal').classList.remove('on'); $('#drawer').classList.remove('on'); $('#nav').classList.remove('on');
  $('#searchPal').classList.remove('on');
  $('#drawer').dataset.mode = '';
  if (overlayClose) overlayClose();
  overlay(false);
}
function openModal(html) {
  $('#drawer').classList.remove('on');
  $('#modalBody').innerHTML = html;
  $('#modal').classList.add('on'); overlay(true);
  $('#modal .modal-card').scrollTop = 0;
}
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeAll(); });
$('#drawer').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeAll(); });

/* ---------- Warenkorb ---------- */
const FREE_SHIP = 150;
const PROMOS = { WILLKOMMEN10: 0.10, JAGD26: 0.05 };

function addToCart(id) {
  const p = byId(id);
  const it = state.cart.find(i => i.id === id);
  if (it) it.qty++; else state.cart.push({ id, qty: 1 });
  saveCart();
  toast(`✓ ${p.name} im Warenkorb`);
  const b = $('#cartCount'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
function saveCart() { store.set('cart', state.cart); updateBadges(); if ($('#drawer').dataset.mode === 'cart') renderCart(); }
function totals() {
  const sub = state.cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const disc = state.promo ? Math.round(sub * PROMOS[state.promo] * 20) / 20 : 0;
  const shipItems = state.cart.filter(i => !['wes', 'ab'].includes(byId(i.id).legal));
  const ship = !state.cart.length || sub - disc >= FREE_SHIP ? 0 : 9.9;
  return { sub, disc, ship, total: sub - disc + ship, shipItems };
}
function updateBadges() {
  const n = state.cart.reduce((s, i) => s + i.qty, 0);
  $('#cartCount').textContent = n; $('#cartCount').classList.toggle('on', n > 0);
  $('#wishCount').textContent = state.wish.length; $('#wishCount').classList.toggle('on', state.wish.length > 0);
}
function openDrawer(mode) {
  $('#modal').classList.remove('on');
  $('#drawer').dataset.mode = mode;
  mode === 'cart' ? renderCart() : renderWish();
  $('#drawer').classList.add('on'); overlay(true);
}
$('#cartBtn').onclick = () => openDrawer('cart');
$('#wishBtn').onclick = () => openDrawer('wish');

function renderCart() {
  $('#drawerTitle').textContent = 'Warenkorb';
  if (!state.cart.length) {
    $('#drawerBody').innerHTML = '<div class="empty-cart"><div>🛒</div><p>Dein Warenkorb ist leer.</p></div>';
    $('#drawerFoot').innerHTML = '<a href="#shop" class="btn btn--primary btn--block" data-cat="all">Weiter einkaufen</a>';
    return;
  }
  const t = totals();
  const needs = [...new Set(state.cart.map(i => byId(i.id).legal).filter(l => l !== 'frei'))];
  $('#drawerBody').innerHTML = state.cart.map(i => { const p = byId(i.id); return `
    <div class="line-item">${thumb(p)}
      <div><div class="li-name">${esc(p.name)}</div><div class="card-meta" style="margin-top:4px">${legalBadge(p.legal)}</div>
        <div class="qty"><button data-q="${p.id}" data-d="-1">−</button><span>${i.qty}</span><button data-q="${p.id}" data-d="1">+</button></div></div>
      <div class="li-right"><b>${chf(p.price * i.qty)}</b><button class="li-remove" data-rm="${p.id}">Entfernen</button></div>
    </div>`; }).join('') +
    (needs.length ? `<div class="notice notice--warn" style="margin-top:14px"><b>Bewilligungen erforderlich:</b><br>${needs.map(l => `• ${esc(LEGAL_INFO[l].text)}`).join('<br>')}</div>` : '');
  const left = FREE_SHIP - (t.sub - t.disc);
  $('#drawerFoot').innerHTML = `
    <div class="small">${left > 0 ? `Noch <b>${chf(left)}</b> bis zum Gratisversand` : '🎉 Du erhältst <b>Gratisversand</b>'}</div>
    <div class="ship-progress"><i style="width:${Math.min(100, (t.sub - t.disc) / FREE_SHIP * 100)}%"></i></div>
    <form id="promoForm" style="display:flex;gap:6px"><input class="search-trigger" style="flex:1;margin:0;color:var(--text);min-width:0" placeholder="Gutscheincode" value="${state.promo || ''}" id="promoIn"><button class="btn btn--ghost btn--sm">Einlösen</button></form>
    <div class="sum-row"><span>Zwischensumme</span><span>${chf(t.sub)}</span></div>
    ${t.disc ? `<div class="sum-row" style="color:var(--olive)"><span>Rabatt (${state.promo})</span><span>−${chf(t.disc)}</span></div>` : ''}
    <div class="sum-row"><span>Versand</span><span>${t.ship ? chf(t.ship) : 'Gratis'}</span></div>
    <div class="sum-row total"><span>Total inkl. MWST</span><span>${chf(t.total)}</span></div>
    <button class="btn btn--primary btn--block btn--lg" id="checkoutBtn">Zur Kasse <span>→</span></button>`;
  $('#promoForm').onsubmit = e => {
    e.preventDefault();
    const c = $('#promoIn').value.trim().toUpperCase();
    if (!c) { state.promo = null; } else if (PROMOS[c]) { state.promo = c; toast(`Gutschein ${c} aktiviert`); } else { toast('Ungültiger Gutscheincode'); return; }
    store.set('promo', state.promo); renderCart();
  };
  $('#checkoutBtn').onclick = checkout;
}
$('#drawerBody').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
  if (q) { const it = state.cart.find(i => i.id === +q.dataset.q); it.qty += +q.dataset.d; if (it.qty < 1) state.cart = state.cart.filter(i => i !== it); saveCart(); }
  if (rm) { state.cart = state.cart.filter(i => i.id !== +rm.dataset.rm); saveCart(); }
});

function renderWish() {
  $('#drawerTitle').textContent = 'Merkliste';
  $('#drawerBody').innerHTML = state.wish.length ? state.wish.map(id => { const p = byId(id); return `
    <div class="line-item">${thumb(p)}<div><div class="li-name">${esc(p.name)}</div><div class="small muted">${chf(p.price)}</div></div>
    <div class="li-right"><button class="btn btn--primary btn--sm" data-add="${p.id}">+ Korb</button><button class="li-remove" data-wish="${p.id}">Entfernen</button></div></div>`; }).join('')
    : '<div class="empty-cart"><div>♡</div><p>Noch nichts gemerkt.</p></div>';
  $('#drawerFoot').innerHTML = state.wish.length ? '<button class="btn btn--ghost btn--block" id="shareWish">Merkliste teilen</button>' : '';
  const sw = $('#shareWish');
  if (sw) sw.onclick = () => {
    const txt = 'Meine Merkliste bei Gunshop Schweiz:\n' + state.wish.map(id => `• ${byId(id).name} – ${chf(byId(id).price)}`).join('\n');
    navigator.clipboard?.writeText(txt).then(() => toast('Merkliste kopiert'), () => toast('Kopieren nicht möglich'));
  };
}

/* ---------- Checkout ---------- */
function checkout() {
  const t = totals();
  const hasWes = state.cart.some(i => ['wes', 'ab'].includes(byId(i.id).legal));
  openModal(`<div class="form-wrap"><span class="eyebrow">Checkout</span><h2>Bestellung abschliessen</h2>
    <p class="muted">Total ${chf(t.total)} · ${state.cart.reduce((s, i) => s + i.qty, 0)} Artikel</p>
    ${hasWes ? '<div class="notice notice--warn" style="margin-top:14px">Dein Warenkorb enthält bewilligungspflichtige Waffen. Bitte sende uns den <b>Original-WES</b> bzw. die Ausnahmebewilligung per Post oder bring ihn bei Abholung mit. Wir reservieren die Ware für 30 Tage.</div>' : ''}
    <form class="form" id="coForm">
      <label>Vorname<input required autocomplete="given-name"></label>
      <label>Nachname<input required autocomplete="family-name"></label>
      <label class="full">E-Mail<input type="email" required autocomplete="email"></label>
      <label class="full">Strasse / Nr.<input required autocomplete="street-address"></label>
      <label>PLZ<input required pattern="[0-9]{4}" inputmode="numeric" placeholder="8000"></label>
      <label>Ort<input required></label>
      <label>Lieferart<select required><option>Versand (Post)</option><option>Abholung im Laden</option></select></label>
      <label>Zahlung<select required><option>TWINT</option><option>Kreditkarte</option><option>PostFinance</option><option>Rechnung</option><option>Vorauskasse</option></select></label>
      <label class="full check"><input type="checkbox" required> Ich bestätige, dass ich volljährig bin und die AGB sowie die waffenrechtlichen Bestimmungen akzeptiere.</label>
      <button class="btn btn--primary btn--lg full">Zahlungspflichtig bestellen · ${chf(t.total)}</button>
      <p class="fine full">Demo – es wird keine echte Bestellung ausgelöst.</p>
    </form></div>`);
  $('#coForm').onsubmit = e => {
    e.preventDefault();
    const nr = 'GS-' + Date.now().toString().slice(-6);
    state.cart = []; state.promo = null; store.set('promo', null); saveCart();
    $('#modalBody').innerHTML = `<div class="success"><div class="big">✓</div><h2>Danke für deine Bestellung!</h2><p class="muted">Bestellnummer <b>${nr}</b>. Eine Bestätigung ist unterwegs.${hasWes ? ' Wir melden uns, sobald dein WES eingetroffen ist.' : ''}</p><button class="btn btn--primary" data-close style="margin-top:20px">Weiter</button></div>`;
  };
}

/* ---------- Suche (Command-Palette) ---------- */
let sel = 0, results = [];
function openSearch() { $('#searchPal').classList.add('on'); document.body.style.overflow = 'hidden'; $('#searchInput').value = ''; runSearch(''); setTimeout(() => $('#searchInput').focus(), 50); }
function closeSearch() { $('#searchPal').classList.remove('on'); document.body.style.overflow = ''; }
$('#searchBtn').onclick = openSearch;
$('#searchPal').onclick = e => { if (e.target.id === 'searchPal') closeSearch(); };
function hl(text, q) { if (!q) return esc(text); const i = text.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length)); }
function runSearch(q) {
  q = q.trim();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  results = q ? PRODUCTS.map(p => {
    const hay = `${p.name} ${p.brand} ${p.cal} ${p.cat}`.toLowerCase();
    const score = terms.reduce((s, t) => s + (hay.includes(t) ? (p.name.toLowerCase().startsWith(t) || p.brand.toLowerCase().startsWith(t) ? 3 : 1) : -99), 0);
    return { p, score };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score || b.p.pop - a.p.pop).map(r => r.p).slice(0, 8)
    : [...PRODUCTS].sort((a, b) => b.pop - a.pop).slice(0, 5);
  sel = 0;
  $('#searchResults').innerHTML = (q ? '' : '<div class="sr-head">Beliebt</div>') + (results.length ? results.map((p, i) => `
    <div class="sr ${i === 0 ? 'sel' : ''}" data-sr="${p.id}">${thumb(p)}<div><div class="sr-name">${hl(p.name, terms[0])}</div><div class="sr-sub">${hl(p.brand, terms[0])} · ${hl(p.cal, terms[0])}</div></div><span class="sr-price">${chf(p.price)}</span></div>`).join('')
    : '<div class="empty">Keine Treffer für „' + esc(q) + '“</div>');
}
$('#searchInput').oninput = e => runSearch(e.target.value);
$('#searchResults').onclick = e => { const r = e.target.closest('[data-sr]'); if (r) { closeSearch(); quickView(+r.dataset.sr); } };
$('#searchInput').onkeydown = e => {
  const items = $$('.sr', $('#searchResults'));
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items.forEach((x, i) => x.classList.toggle('sel', i === sel)); items[sel]?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter' && results[sel]) { closeSearch(); quickView(results[sel].id); }
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeSearch(); closeAll(); }
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); }
});

/* ---------- Kaliber-Finder ---------- */
const FINDER = [
  { q: 'Wofür möchtest du die Waffe einsetzen?', key: 'use', opts: [
    ['jagd', '🦌', 'Jagd', 'Pirsch, Ansitz, Drückjagd'], ['sport', '🎯', 'Sportschiessen', 'Präzision & Wettkampf'],
    ['ordonnanz', '✚', 'Feldschiessen', 'Obligatorisch & Tradition'], ['selbst', '🛡', 'Einstieg', 'Erste Waffe, Training'] ] },
  { q: 'Welche Distanz ist typisch?', key: 'dist', opts: [
    ['kurz', '25', 'bis 50 m', 'Kurzwaffe, Drückjagd'], ['mittel', '150', '50–200 m', 'Ansitz, Standard'], ['weit', '300', 'über 200 m', 'Gebirge, Langdistanz'] ] },
  { q: 'Was ist dir wichtiger?', key: 'prio', opts: [
    ['budget', 'CHF', 'Preis-Leistung', 'Günstige Munition'], ['leistung', '⚡', 'Leistung', 'Energie & Reserve'], ['rueckstoss', '〰', 'Wenig Rückstoss', 'Komfort & Präzision'] ] }
];
let fStep = 0, fAns = {};
function recommend(a) {
  const m = {
    jagd: { kurz: ['9.3x62', '.30-06', '.308 Win'], mittel: ['.308 Win', '.30-06', '7x64'], weit: ['6.5 Creedmoor', '7mm Rem Mag', '.300 Win Mag'] },
    sport: { kurz: ['.22 LR', '9mm Luger', '4.5 mm'], mittel: ['.223 Rem', '6.5 Creedmoor', '.308 Win'], weit: ['6.5 Creedmoor', '.308 Win', '7.5x55 Swiss'] },
    ordonnanz: { kurz: ['9mm Luger', '7.65 Para', '.22 LR'], mittel: ['5.6mm GP90', '7.5x55 Swiss', '.308 Win'], weit: ['7.5x55 Swiss', '5.6mm GP90', '6.5 Creedmoor'] },
    selbst: { kurz: ['9mm Luger', '.22 LR', '.38 Special'], mittel: ['.223 Rem', '.22 LR', '5.6mm GP90'], weit: ['.308 Win', '6.5 Creedmoor', '.223 Rem'] }
  };
  let list = [...m[a.use][a.dist]];
  if (a.prio === 'rueckstoss') list.sort((x, y) => /\.22|6\.5|5\.6|\.223|4\.5/.test(y) - /\.22|6\.5|5\.6|\.223|4\.5/.test(x));
  if (a.prio === 'leistung') list.sort((x, y) => /Mag|9\.3|\.30-06/.test(y) - /Mag|9\.3|\.30-06/.test(x));
  if (a.prio === 'budget') list.sort((x, y) => /9mm|\.22|GP90|7\.5x55|\.308/.test(y) - /9mm|\.22|GP90|7\.5x55|\.308/.test(x));
  return list;
}
function renderFinder() {
  const steps = `<div class="steps">${FINDER.map((_, i) => `<i class="${i <= fStep ? 'on' : ''}"></i>`).join('')}</div>`;
  if (fStep < FINDER.length) {
    const s = FINDER[fStep];
    $('#finderCard').innerHTML = steps + `<span class="muted small">Schritt ${fStep + 1} von ${FINDER.length}</span><h3>${s.q}</h3>
      <div class="opts">${s.opts.map(([v, i, t, d]) => `<button class="opt" data-fv="${v}"><b>${i}</b>${t}<br><span>${d}</span></button>`).join('')}</div>
      ${fStep ? '<button class="btn btn--ghost btn--sm" id="fBack" style="margin-top:16px">← Zurück</button>' : ''}`;
  } else {
    const rec = recommend(fAns);
    const prods = PRODUCTS.filter(p => rec.includes(p.cal)).sort((a, b) => rec.indexOf(a.cal) - rec.indexOf(b.cal)).slice(0, 3);
    $('#finderCard').innerHTML = steps + `<span class="eyebrow">Deine Empfehlung</span><h3>Diese Kaliber passen zu dir</h3>
      <div class="rec">${rec.map((c, i) => `<div class="rec-item"><div><strong>${esc(c)}</strong><div class="small muted">${['Top-Empfehlung', 'Sehr gute Alternative', 'Ebenfalls geeignet'][i]}</div></div>${PRODUCTS.some(p => p.cal === c) ? `<button class="btn btn--ghost btn--sm" data-showcal="${esc(c)}">Produkte →</button>` : '<span class="small muted">auf Anfrage</span>'}</div>`).join('')}</div>
      ${prods.length ? `<div class="sr-head" style="padding-left:0">Passende Produkte</div>${prods.map(p => `<div class="sr" data-qv="${p.id}">${thumb(p)}<div><div class="sr-name">${esc(p.name)}</div><div class="sr-sub">${esc(p.cal)}</div></div><span class="sr-price">${chf(p.price)}</span></div>`).join('')}` : ''}
      <button class="btn btn--ghost btn--sm" id="fReset" style="margin-top:12px">↺ Neu starten</button>`;
  }
}
$('#finderCard').addEventListener('click', e => {
  const o = e.target.closest('[data-fv]');
  if (o) { fAns[FINDER[fStep].key] = o.dataset.fv; fStep++; renderFinder(); }
  if (e.target.id === 'fBack') { fStep--; renderFinder(); }
  if (e.target.id === 'fReset') { fStep = 0; fAns = {}; renderFinder(); }
  const sc = e.target.closest('[data-showcal]');
  if (sc) { state.f.cat = 'all'; state.f.cal = sc.dataset.showcal; renderChips(); renderProducts(); $('#shop').scrollIntoView({ behavior: 'smooth' }); }
});

/* ---------- Services ---------- */
const today = new Date();
const isoDate = d => d.toISOString().slice(0, 10);
const SERVICES = {
  range() {
    const slots = ['09:00', '10:00', '11:00', '13:30', '14:30', '15:30', '16:30', '17:30'];
    openModal(`<div class="form-wrap"><span class="eyebrow">Schiessstand</span><h2>Bahn reservieren</h2>
      <p class="muted">Wähle Distanz, Datum und Zeitfenster (60 Min.).</p>
      <form class="form" id="rForm">
        <label>Distanz<select id="rDist"><option value="25">25 m Kurzwaffe</option><option value="50">50 m Kleinkaliber</option><option value="100">100 m Langwaffe</option></select></label>
        <label>Datum<input type="date" id="rDate" required min="${isoDate(today)}" value="${isoDate(new Date(today.getTime() + 864e5))}"></label>
        <label class="full">Zeitfenster<div class="slots" id="rSlots"></div></label>
        <label>Personen<select><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
        <label>Mietwaffe<select><option>Nein, eigene Waffe</option><option>Ja – Pistole 9mm</option><option>Ja – Kleinkaliber .22</option></select></label>
        <label>Name<input required autocomplete="name"></label>
        <label>Telefon<input type="tel" required autocomplete="tel"></label>
        <div class="full sum-row total" id="rPrice"></div>
        <button class="btn btn--primary btn--lg full">Verbindlich reservieren</button>
      </form></div>`);
    let chosen = null;
    const draw = () => {
      const seed = $('#rDate').value + $('#rDist').value;
      $('#rSlots').innerHTML = slots.map((s, i) => { const taken = (seed.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * (i + 3)) % 5 === 0;
        return `<button type="button" class="slot ${chosen === s ? 'on' : ''}" data-slot="${s}" ${taken ? 'disabled' : ''}>${s}</button>`; }).join('');
      $('#rPrice').innerHTML = `<span>Preis pro Bahn</span><span>${chf({ 25: 25, 50: 30, 100: 40 }[$('#rDist').value])}</span>`;
    };
    $('#rDate').onchange = $('#rDist').onchange = () => { chosen = null; draw(); };
    $('#rSlots').onclick = e => { const b = e.target.closest('[data-slot]'); if (b && !b.disabled) { chosen = b.dataset.slot; draw(); } };
    draw();
    $('#rForm').onsubmit = e => { e.preventDefault(); if (!chosen) return toast('Bitte Zeitfenster wählen');
      success('Reservation bestätigt', `${new Date($('#rDate').value).toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' })}, ${chosen} Uhr · ${$('#rDist').value} m. Bitte Ausweis mitbringen.`); };
  },
  smith() {
    openModal(`<div class="form-wrap"><span class="eyebrow">Büchsenmacher</span><h2>Werkstatt-Auftrag</h2>
      <p class="muted">Beschreibe deinen Auftrag – wir melden uns innert 24 h mit Kostenvoranschlag.</p>
      <form class="form" id="sForm">
        <label>Leistung<select><option>Zielfernrohr-Montage & Einschiessen</option><option>Reinigung & Service</option><option>Reparatur</option><option>Schaftanpassung</option><option>Abzug einstellen</option><option>Gewinde / Schalldämpfer</option></select></label>
        <label>Waffe (Hersteller / Modell)<input required placeholder="z. B. Tikka T3x"></label>
        <label class="full">Beschreibung<textarea rows="4" placeholder="Was soll gemacht werden?"></textarea></label>
        <label>Name<input required autocomplete="name"></label>
        <label>E-Mail<input type="email" required autocomplete="email"></label>
        <label class="full">Abgabe<select><option>Im Laden vorbeibringen</option><option>Abholung vereinbaren</option></select></label>
        <button class="btn btn--primary btn--lg full">Auftrag senden</button>
      </form></div>`);
    $('#sForm').onsubmit = e => { e.preventDefault(); success('Auftrag erhalten', 'Unser Büchsenmacher meldet sich innert 24 Stunden mit einem Kostenvoranschlag.'); };
  },
  trade() {
    openModal(`<div class="form-wrap"><span class="eyebrow">Ankauf & Eintausch</span><h2>Schätzung anfragen</h2>
      <form class="form" id="tForm">
        <label>Art<select><option>Langwaffe</option><option>Kurzwaffe</option><option>Optik</option><option>Sammlung / Nachlass</option></select></label>
        <label>Zustand<select><option>Neuwertig</option><option>Sehr gut</option><option>Gut</option><option>Gebraucht</option></select></label>
        <label class="full">Hersteller / Modell / Kaliber<input required></label>
        <label class="full">Zubehör, Baujahr, Besonderheiten<textarea rows="3"></textarea></label>
        <label>Name<input required autocomplete="name"></label>
        <label>E-Mail<input type="email" required autocomplete="email"></label>
        <label class="full check"><input type="checkbox"> Wert an Neukauf anrechnen (+5 % Bonus)</label>
        <button class="btn btn--primary btn--lg full">Schätzung anfragen</button>
      </form></div>`);
    $('#tForm').onsubmit = e => { e.preventDefault(); success('Anfrage gesendet', 'Du erhältst eine unverbindliche Schätzung per E-Mail.'); };
  },
  wes() {
    const Q = [
      ['Was möchtest du erwerben?', [['Kurzwaffe (Pistole/Revolver)', 'wes'], ['Repetier- / Kipplaufbüchse, Flinte', 'wes'], ['Halbautomat mit grossem Magazin (z. B. Stgw 90)', 'ab'], ['Luftdruckwaffe / Softair', 'vertrag'], ['Munition', 'mun'], ['Optik, Zubehör, Messer', 'frei']]]
    ];
    const DOCS = {
      wes: ['Waffenerwerbsschein (WES) – beim kantonalen Waffenbüro beantragen', 'Kopie amtlicher Ausweis', 'Aktueller Strafregisterauszug (für den Antrag)', 'Pro WES max. 1 Waffe (Ausnahme: Erbschaft/Sammlung)'],
      ab: ['Ausnahmebewilligung des Kantons (Art. 28c WG)', 'Nachweis Mitgliedschaft Schützenverein oder regelmässiges Schiessen', 'Nach 5 und 10 Jahren erneut nachweisen', 'Strafregisterauszug & amtlicher Ausweis'],
      vertrag: ['Schriftlicher Vertrag (erstellen wir für dich)', 'Amtlicher Ausweis (Kopie)', 'Mindestalter 18 Jahre'],
      mun: ['Amtlicher Ausweis', 'Nachweis Erwerbsberechtigung für die Waffe (z. B. WES-Kopie oder Waffenkarte)', 'Keine Ausweisung von Staatsangehörigen bestimmter Länder (Art. 12 WV)'],
      frei: ['Keine Bewilligung nötig', 'Mindestalter 18 Jahre']
    };
    openModal(`<div class="form-wrap"><span class="eyebrow">WES-Check</span><h2>${Q[0][0]}</h2>
      <div class="opts" style="margin-top:16px">${Q[0][1].map(([t, v]) => `<button class="opt" data-wes="${v}"><span style="color:var(--text);font-weight:600">${t}</span></button>`).join('')}</div>
      <div id="wesOut" style="margin-top:20px"></div>
      <p class="fine">Allgemeine Information ohne Gewähr. Massgebend sind das Waffengesetz (WG), die Waffenverordnung (WV) und die Praxis deines Wohnkantons.</p></div>`);
    $('#modalBody').onclick = e => {
      const b = e.target.closest('[data-wes]'); if (!b) return;
      $$('[data-wes]').forEach(x => x.style.borderColor = x === b ? 'var(--accent)' : '');
      const v = b.dataset.wes;
      $('#wesOut').innerHTML = `<div class="notice ${v === 'frei' ? '' : 'notice--warn'}"><div style="margin-bottom:8px">${legalBadge(v)}</div><b>Das brauchst du:</b><ul style="margin:8px 0 0 18px">${DOCS[v].map(d => `<li>${d}</li>`).join('')}</ul></div>
        <button class="btn btn--primary btn--sm" style="margin-top:12px" data-close data-showlegal="${v}">Passende Produkte anzeigen →</button>`;
    };
  }
};
function success(title, text) {
  $('#modalBody').innerHTML = `<div class="success"><div class="big">✓</div><h2>${esc(title)}</h2><p class="muted">${esc(text)}</p><button class="btn btn--primary" data-close style="margin-top:20px">Schliessen</button></div>`;
  $('#modalBody').onclick = null;
}
$$('[data-open]').forEach(s => s.onclick = () => { $('#modalBody').onclick = null; SERVICES[s.dataset.open](); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-showlegal]'); if (!b) return;
  resetFilters();
  const v = b.dataset.showlegal === 'mun' ? 'vertrag' : b.dataset.showlegal;
  const box = $(`.legalF[value="${v}"]`); if (box) { box.checked = true; state.f.legal = [v]; }
  renderProducts(); setTimeout(() => $('#shop').scrollIntoView({ behavior: 'smooth' }), 50);
});

/* ---------- Ballistik ---------- */
function ballistics() {
  const v0 = +$('#bV0').value || 800, bc = Math.max(0.1, +$('#bBC').value || 0.4),
        zero = Math.max(25, +$('#bZero').value || 100), sight = (+$('#bSight').value || 4) / 100, g = 9.81;
  const k = 0.000259 / bc;                           // vereinfachte Verzögerung
  const t = x => (Math.exp(k * x) - 1) / (k * v0);   // Flugzeit bei v(x)=v0·e^(−kx)
  const drop = x => 0.5 * g * t(x) ** 2;
  const ang = (drop(zero) + sight) / zero;
  const y = x => (x * ang - drop(x) - sight) * 100;  // cm relativ zur Visierlinie
  const pts = [], max = 400;
  for (let x = 0; x <= max; x += 5) pts.push([x, y(x)]);
  const ys = pts.map(p => p[1]), lo = Math.min(...ys, -10), hi = Math.max(...ys, 10);
  const W = 600, H = 300, px = x => x / max * W, py = v => H - 20 - (v - lo) / (hi - lo) * (H - 40);
  const css = getComputedStyle(document.documentElement);
  const line = css.getPropertyValue('--line'), acc = css.getPropertyValue('--accent'), mut = css.getPropertyValue('--muted');
  let svg = '';
  for (let x = 0; x <= max; x += 50) svg += `<line x1="${px(x)}" x2="${px(x)}" y1="0" y2="${H}" stroke="${line}"/><text x="${px(x) + 3}" y="${H - 4}" font-size="11" fill="${mut}" stroke="none">${x}m</text>`;
  svg += `<line x1="0" x2="${W}" y1="${py(0)}" y2="${py(0)}" stroke="${mut}" stroke-dasharray="4 4"/>`;
  svg += `<path d="M${pts.map(p => px(p[0]) + ',' + py(p[1])).join(' L')}" stroke="${acc}" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<circle cx="${px(zero)}" cy="${py(0)}" r="5" fill="${acc}" stroke="none"/>`;
  $('#bChart').innerHTML = svg;
  const rows = [50, 100, 150, 200, 250, 300, 400];
  $('#bTable').innerHTML = `<tr><th>Distanz</th>${rows.map(r => `<th>${r} m</th>`).join('')}</tr>
    <tr><td>Treffpunkt (cm)</td>${rows.map(r => { const v = y(r); return `<td style="color:${Math.abs(v) < 4 ? 'var(--olive)' : 'inherit'}">${v > 0 ? '+' : ''}${v.toFixed(1)}</td>`; }).join('')}</tr>
    <tr><td>V (m/s)</td>${rows.map(r => `<td>${Math.round(v0 * Math.exp(-k * r))}</td>`).join('')}</tr>
    <tr><td>Korrektur (MRAD)</td>${rows.map(r => `<td>${(-y(r) / r * 10).toFixed(1)}</td>`).join('')}</tr>`;
}
$$('#ballistik input').forEach(i => i.addEventListener('input', ballistics));
new MutationObserver(ballistics).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- Öffnungszeiten ---------- */
(function openNow() {
  const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
  const open = (HOURS[d.getDay()] || []).some(([a, b]) => m >= a && m < b);
  const el = $('#openNow'); el.textContent = open ? '● Jetzt geöffnet' : '● Aktuell geschlossen'; el.classList.toggle('closed', !open);
})();

/* ---------- Newsletter ---------- */
$('#nlForm').onsubmit = e => { e.preventDefault(); e.target.reset(); toast('Danke! Dein Gutscheincode: WILLKOMMEN10'); };

/* ---------- Reveal ---------- */
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .12 });
$$('.section-head, .service, blockquote, .finder-card, .ballistic-chart, .reveal').forEach(el => { el.classList.add('reveal'); rio.observe(el); });

/* ---------- Init ---------- */
renderChips(); renderProducts(); renderFinder(); ballistics(); updateBadges();
})();
