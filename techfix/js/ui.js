/* ==========================================================
   TechFix shared UI: icons, toast, dialog, validation, header
   ========================================================== */
(function (global) {
  'use strict';
  var TF = global.TF, esc = TF.esc, money = TF.money;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- icons ---------- */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    truck: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
    box: '<path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
    chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    card: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
    watch: '<circle cx="12" cy="12" r="7"/><polyline points="12 9 12 12 13.5 13.5"/><path d="M16.51 17.35l-.35 3.83a2 2 0 0 1-2 1.82H9.83a2 2 0 0 1-2-1.82l-.35-3.83m.01-10.7l.35-3.83A2 2 0 0 1 9.83 1h4.35a2 2 0 0 1 2 1.82l.35 3.83"/>',
    battery: '<rect x="1" y="6" width="18" height="12" rx="2" ry="2"/><line x1="23" y1="13" x2="23" y2="11"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    down: '<polyline points="6 9 12 15 18 9"/>',
    up: '<polyline points="18 15 12 9 6 15"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
    layout: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
    key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>'
  };
  function icon(name, size) {
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"' + (size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '') + '>' + (ICONS[name] || '') + '</svg>';
  }
  function hydrateIcons(root) {
    $$('[data-icon]', root).forEach(function (el) { if (!el.firstChild) { el.innerHTML = icon(el.getAttribute('data-icon'), el.getAttribute('data-size')); } });
  }

  /* ---------- images with graceful fallback ---------- */
  function placeholder(label) {
    var t = esc((label || 'TechFix').slice(0, 26));
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f45ff"/><stop offset="1" stop-color="#0a1530"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><polygon points="215,70 135,215 195,215 180,330 270,185 210,185" fill="#ffd21f"/><text x="200" y="372" font-family="Arial,sans-serif" font-size="20" font-weight="700" fill="#fff" text-anchor="middle" opacity=".85">' + t + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function imgFail(el) { el.onerror = null; el.src = placeholder(el.alt); }
  function img(src, alt, cls, eager) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (cls ? ' class="' + cls + '"' : '') + (eager ? '' : ' loading="lazy"') + ' onerror="TF.imgFail(this)">';
  }

  /* ---------- toast ---------- */
  function toast(msg, type, ms) {
    var box = $('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'toast ' + (type || 'success');
    t.innerHTML = '<span class="ti">' + icon(type === 'error' ? 'x' : type === 'warn' ? 'alert' : type === 'info' ? 'zap' : 'check', 16) + '</span><span>' + msg + '</span>';
    box.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 320); }, ms || 3200);
  }

  /* ---------- dialog ---------- */
  function dialog(html, cls) {
    var d = document.createElement('dialog'); d.className = cls || '';
    d.innerHTML = '<button class="icon-btn dlg-x" aria-label="Close" data-close>' + icon('x') + '</button>' + html;
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    d.showModal(); return d;
  }

  /* ---------- validation ---------- */
  function setErr(input, msg) {
    var f = input.closest('.field'); if (!f) return;
    var e = f.querySelector('.err');
    if (!e) { e = document.createElement('div'); e.className = 'err'; e.id = (input.id || input.name) + '-err'; f.appendChild(e); }
    if (msg) { f.classList.add('invalid'); f.classList.remove('valid'); e.textContent = msg; input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', e.id); }
    else { f.classList.remove('invalid'); if (input.value) f.classList.add('valid'); e.textContent = ''; input.removeAttribute('aria-invalid'); }
  }
  function fieldMsg(el) {
    var label = el.dataset.label || 'This field', v = el.validity;
    if (v.valueMissing) return el.type === 'checkbox' ? 'Please accept to continue.' : label + ' is required.';
    if (v.typeMismatch) return 'Enter a valid ' + label.toLowerCase() + '.';
    if (v.tooShort) return label + ' needs at least ' + el.minLength + ' characters.';
    if (v.patternMismatch) return el.dataset.patternMsg || ('Enter a valid ' + label.toLowerCase() + '.');
    if (v.rangeUnderflow) return label + ' must be at least ' + el.min + '.';
    if (v.rangeOverflow) return label + ' must be at most ' + el.max + '.';
    return el.validationMessage || 'Check this field.';
  }
  function checkOne(el, custom) {
    var msg = el.checkValidity() ? '' : fieldMsg(el);
    if (!msg && custom) msg = custom(el) || '';
    setErr(el, msg); return !msg;
  }
  function validateForm(form, custom) {
    var ok = true, first = null;
    $$('input,select,textarea', form).forEach(function (el) {
      if (el.type === 'submit' || el.type === 'button' || el.type === 'hidden' || el.closest('[hidden]') || el.disabled) return;
      if (!checkOne(el, custom)) { ok = false; first = first || el; }
    });
    if (first) first.focus();
    return ok;
  }
  function live(form, custom) {
    form.setAttribute('novalidate', '');
    $$('input,select,textarea', form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value || el.closest('.field').classList.contains('invalid')) checkOne(el, custom); });
      el.addEventListener('input', function () { if (el.closest('.field') && el.closest('.field').classList.contains('invalid')) checkOne(el, custom); });
    });
  }
  function showHide(root) {
    $$('.pw .toggle', root).forEach(function (b) {
      b.innerHTML = icon('eye');
      b.addEventListener('click', function () {
        var inp = b.parentNode.querySelector('input'), show = inp.type === 'password';
        inp.type = show ? 'text' : 'password'; b.innerHTML = icon(show ? 'eyeoff' : 'eye');
        b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    });
  }
  var isEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };

  /* ---------- product card ---------- */
  function stars(r) {
    var out = '<span class="stars" aria-label="' + r + ' out of 5">';
    for (var i = 1; i <= 5; i++) out += '<svg viewBox="0 0 24 24" class="' + (i <= Math.round(r) ? '' : 'off') + '">' + ICONS.star + '</svg>';
    return out + '</span>';
  }
  function productCard(p, i) {
    var off = p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    var out = p.stock < 1, low = !out && p.stock <= 10;
    var tag = out ? '<span class="tag out">Sold out</span>' : off ? '<span class="tag">-' + off + '%</span>' : p.badge ? '<span class="tag dark">' + esc(p.badge) + '</span>' : '';
    return '<article class="card pcard" style="--i:' + (i || 0) + '" data-id="' + p.id + '">' +
      '<a class="pimg" href="product.html?id=' + p.id + '" aria-label="View ' + esc(p.name) + '">' + img(p.imgs[0], p.name) + tag + '</a>' +
      '<button class="wish' + (TF.wish.has(p.id) ? ' on' : '') + '" data-wish="' + p.id + '" aria-label="Save ' + esc(p.name) + ' to wishlist" aria-pressed="' + TF.wish.has(p.id) + '">' + icon('heart', 18) + '</button>' +
      '<button class="btn sm ghost qv" style="background:var(--surface)" data-quick="' + p.id + '">Quick view</button>' +
      '<div class="pbody"><p class="pcat">' + esc(TF.catName(p.cat)) + ' for ' + esc(p.compat.join(', ')) + '</p>' +
      '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
      '<div class="rate">' + stars(p.rating) + '<span>' + p.rating.toFixed(1) + ' (' + p.reviews + ')</span></div>' +
      (low ? '<p class="stock-note">Only ' + p.stock + ' left</p>' : '') +
      '<div class="pfoot"><div class="price"><b>' + money(p.price) + '</b>' + (off ? '<s>' + money(p.old) + '</s>' : '') + '</div>' +
      '<button class="btn sm" data-add="' + p.id + '"' + (out ? ' disabled' : '') + '>' + icon('cart', 16) + (out ? 'Sold out' : 'Add') + '</button></div></div></article>';
  }

  /* ---------- cart actions & quick view ---------- */
  function addToCart(id, qty, btn) {
    var r = TF.cart.add(id, qty);
    if (!r.ok) { toast(r.error, 'error'); return false; }
    var p = TF.products.get(id);
    toast('<b>' + esc(p.name) + '</b> added to your cart. <a href="cart.html" style="color:var(--signal);font-weight:700">View cart</a>');
    refresh(true);
    if (btn) { btn.classList.add('bump'); setTimeout(function () { btn.classList.remove('bump'); }, 500); }
    return true;
  }
  function quickView(id) {
    var p = TF.products.get(id); if (!p) return;
    var off = p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    var d = dialog('<div class="qv-body"><div class="qimg">' + img(p.imgs[0], p.name, '', true) + '</div><div class="qinfo">' +
      '<p class="pcat">' + esc(TF.catName(p.cat)) + '</p><h2 style="font-size:1.7rem">' + esc(p.name) + '</h2>' +
      '<div class="rate" style="margin-bottom:12px">' + stars(p.rating) + '<span>' + p.rating.toFixed(1) + ' (' + p.reviews + ' reviews)</span></div>' +
      '<div class="price" style="margin-bottom:14px"><b style="font-size:1.8rem">' + money(p.price) + '</b>' + (off ? '<s>' + money(p.old) + '</s><span class="save">Save ' + off + '%</span>' : '') + '</div>' +
      '<p class="muted">' + esc(p.desc) + '</p>' +
      '<p class="' + (p.stock < 1 ? 'stock-note' : 'muted') + '" style="font-size:.9rem">' + (p.stock < 1 ? 'Sold out right now' : p.stock <= 10 ? 'Only ' + p.stock + ' left in stock' : 'In stock, ships within 24 hours') + '</p>' +
      '<div class="buy"><button class="btn" data-qadd="' + p.id + '"' + (p.stock < 1 ? ' disabled' : '') + '>' + icon('cart', 18) + 'Add to cart</button><a class="btn ghost" href="product.html?id=' + p.id + '">Full details</a></div></div></div>');
    d.querySelector('[data-qadd]').addEventListener('click', function () { if (addToCart(p.id, 1)) d.close(); });
  }

  /* ---------- header, user box, clock ---------- */
  function refresh(bump) {
    var c = TF.cart.count(), w = TF.wish.get().length;
    var cc = $('#cartCount'), wc = $('#wishCount');
    if (cc) { cc.textContent = c || ''; cc.setAttribute('data-n', c); if (bump) { cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump'); } }
    if (wc) { wc.textContent = w || ''; wc.setAttribute('data-n', w); }
    var ub = $('#userBox'); if (!ub) return;
    var u = TF.auth.current();
    var ma = $('.m-acct'); if (ma) { ma.textContent = u ? 'My account' : 'Log in or sign up'; ma.href = u ? 'account.html' : 'login.html'; }
    if (u) {
      ub.innerHTML = '<button class="avatar" id="avatarBtn" aria-haspopup="true" aria-expanded="false" aria-label="Account menu">' + esc(u.fullName.charAt(0).toUpperCase()) + '</button>' +
        '<div class="dropdown" id="ddMenu"><div class="who"><b>' + esc(u.fullName) + '</b><span>' + esc(u.email) + '</span></div>' +
        '<a href="account.html#profile">' + icon('user', 18) + 'My profile</a><a href="account.html#orders">' + icon('box', 18) + 'My orders</a><a href="account.html#wishlist">' + icon('heart', 18) + 'Wishlist</a>' +
        (u.role === 'admin' ? '<a href="admin/index.html">' + icon('layout', 18) + 'Admin dashboard</a>' : '') +
        '<button id="logoutBtn">' + icon('logout', 18) + 'Log out</button></div>';
      var b = $('#avatarBtn'), dd = $('#ddMenu');
      b.addEventListener('click', function (e) { e.stopPropagation(); var o = dd.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
      $('#logoutBtn').addEventListener('click', logout);
    } else {
      ub.innerHTML = '<a class="btn sm" href="login.html">Log in</a>';
    }
  }
  function logout() {
    if (!confirm('Log out of your TechFix account?')) return;
    TF.auth.logout(); try { sessionStorage.removeItem('tf_welcomed'); } catch (e) { }
    toast('You have been logged out.', 'info');
    setTimeout(function () { location.href = /\/admin\//.test(location.pathname) ? '../index.html' : 'index.html'; }, 700);
  }
  function tickClock() {
    var el = $('#clock'); if (!el) return;
    var d = new Date();
    el.textContent = d.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  }
  function countUp(el) {
    var to = parseFloat(el.dataset.count), dur = 1400, t0 = null, dec = el.dataset.dec ? +el.dataset.dec : 0, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + (to * e).toLocaleString('en-PH', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  function observeCounts(root) {
    var els = $$('[data-count]', root); if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(countUp); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { countUp(x.target); io.unobserve(x.target); } }); }, { threshold: .4 });
    els.forEach(function (e) { io.observe(e); });
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t; try { localStorage.setItem('tf_theme', t); } catch (e) { }
    var b = $('#themeBtn'); if (b) { b.innerHTML = icon(t === 'dark' ? 'sun' : 'moon'); b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); }
  }

  function init() {
    hydrateIcons(document);
    setTheme(document.documentElement.dataset.theme || 'light');
    var tb = $('#themeBtn'); if (tb) tb.addEventListener('click', function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });
    refresh(false);
    tickClock(); setInterval(tickClock, 1000);
    var nav = document.body.dataset.nav; if (nav) $$('.menu a').forEach(function (a) { if (a.dataset.nav === nav) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); } });
    var hdr = $('#siteHeader');
    var tt = document.createElement('button'); tt.className = 'totop'; tt.setAttribute('aria-label', 'Back to top'); tt.innerHTML = icon('up'); document.body.appendChild(tt);
    tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    window.addEventListener('scroll', function () { if (hdr) hdr.classList.toggle('scrolled', scrollY > 8); tt.classList.toggle('show', scrollY > 600); }, { passive: true });
    var m = $('#menu'), mt = $('#menuToggle'), mc = $('#menuClose');
    function menu(o) { if (!m) return; m.classList.toggle('open', o); mt.setAttribute('aria-expanded', o); }
    if (mt) { mt.addEventListener('click', function () { menu(true); }); mc.addEventListener('click', function () { menu(false); }); $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); }); }
    document.addEventListener('click', function (e) {
      var dd = $('#ddMenu'); if (dd && !e.target.closest('#userBox')) { dd.classList.remove('open'); var ab = $('#avatarBtn'); if (ab) ab.setAttribute('aria-expanded', 'false'); }
      var add = e.target.closest('[data-add]'); if (add) { e.preventDefault(); addToCart(add.dataset.add, 1, add); return; }
      var w = e.target.closest('[data-wish]');
      if (w) {
        e.preventDefault(); var on = TF.wish.toggle(w.dataset.wish);
        $$('[data-wish="' + w.dataset.wish + '"]').forEach(function (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop'); refresh(false);
        toast(on ? 'Saved to your wishlist.' : 'Removed from your wishlist.', 'info', 2000);
        document.dispatchEvent(new CustomEvent('wishchange')); return;
      }
      var q = e.target.closest('[data-quick]'); if (q) { e.preventDefault(); quickView(q.dataset.quick); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); var f = $('#filters'); if (f) f.classList.remove('open'); } });
    // footer
    var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
    var nl = $('#nlForm');
    if (nl) {
      nl.addEventListener('submit', function (e) {
        e.preventDefault(); var i = $('#nlEmail'), msg = $('#nlMsg'), v = i.value.trim();
        if (!isEmail(v)) { msg.textContent = 'Enter a valid email address, like name@email.com.'; msg.style.color = '#ff8a98'; i.focus(); return; }
        msg.textContent = 'You are in! Check ' + v + ' for your 10% code: TECHFIX10.'; msg.style.color = '#7be495'; i.value = '';
      });
    }
    observeCounts(document);
    // onload welcome message (once per browser session)
    var welcome = function () {
      if (!$('#siteHeader')) return;
      try { if (sessionStorage.getItem('tf_welcomed')) return; sessionStorage.setItem('tf_welcomed', '1'); } catch (e) { }
      var h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening', u = TF.auth.current();
      setTimeout(function () { toast(g + (u ? ', <b>' + esc(u.fullName.split(' ')[0]) + '</b>! Welcome back to TechFix.' : '! Welcome to TechFix. Use code <b>TECHFIX10</b> for 10% off.'), 'info', 4200); }, 600);
    };
    if (document.readyState === 'complete') welcome(); else window.addEventListener('load', welcome);
  }

  TF.ui = { icon: icon, hydrateIcons: hydrateIcons, toast: toast, dialog: dialog, setErr: setErr, checkOne: checkOne, validateForm: validateForm, live: live, showHide: showHide, isEmail: isEmail, stars: stars, productCard: productCard, addToCart: addToCart, quickView: quickView, refresh: refresh, logout: logout, img: img, countUp: countUp, observeCounts: observeCounts, setTheme: setTheme, init: init, $: $, $$: $$ };
  TF.imgFail = imgFail; TF.placeholder = placeholder;
  document.addEventListener('DOMContentLoaded', init);
})(window);
