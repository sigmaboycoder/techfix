/* ==========================================================
   TechFix storefront pages (home, shop, product, cart,
   checkout, account, contact)
   ========================================================== */
(function () {
  'use strict';
  var TF = window.TF, UI = TF.ui, esc = TF.esc, money = TF.money, $ = UI.$, $$ = UI.$$, icon = UI.icon;
  var params = new URLSearchParams(location.search);
  var pages = {};

  function needLogin() {
    var u = TF.auth.current();
    if (!u) { location.replace('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.hash) + '&msg=login'); return null; }
    return u;
  }

  /* ================= HOME ================= */
  pages.home = function () {
    // charging meter in hero (orchestrated page-load moment)
    var fill = $('#battFill'), pct = $('#battPct');
    if (fill) {
      setTimeout(function () { fill.style.width = '100%'; }, 500);
      var v = 12, iv = setInterval(function () { v += 2; if (v >= 100) { v = 100; clearInterval(iv); } pct.textContent = v + '%'; }, 50);
    }
    // phone finder
    var bs = $('#fBrand'), cs = $('#fCat');
    bs.innerHTML = '<option value="">Phone brand</option>' + TF.BRANDS.filter(function (b) { return b !== 'Universal'; }).map(function (b) { return '<option>' + b + '</option>'; }).join('');
    cs.innerHTML = '<option value="">Anything</option>' + TF.CATS.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('');
    $('#finder').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!bs.value) { UI.toast('Pick your phone brand first so we can match accessories.', 'warn'); bs.focus(); return; }
      location.href = 'products.html?compat=' + encodeURIComponent(bs.value) + (cs.value ? '&cat=' + cs.value : '');
    });
    // categories
    var all = TF.products.all({ activeOnly: true });
    $('#catGrid').innerHTML = TF.CATS.map(function (c) {
      var n = all.filter(function (p) { return p.cat === c.id; }).length;
      return '<a class="cat" href="products.html?cat=' + c.id + '"><span class="ic">' + icon(c.icon, 24) + '</span><span><b>' + c.name + '</b><span>' + n + ' products</span></span></a>';
    }).join('');
    // deals
    var deals = all.filter(function (p) { return p.old > p.price && p.stock > 0; }).sort(function (a, b) { return (b.old - b.price) / b.old - (a.old - a.price) / a.old; }).slice(0, 3);
    $('#dealGrid').innerHTML = deals.map(UI.productCard).join('');
    function cd() {
      var n = new Date(), end = new Date(n); end.setHours(23, 59, 59, 999);
      var s = Math.max(0, Math.floor((end - n) / 1000));
      $('#cdH').textContent = TF.pad(Math.floor(s / 3600)); $('#cdM').textContent = TF.pad(Math.floor(s % 3600 / 60)); $('#cdS').textContent = TF.pad(s % 60);
    }
    cd(); setInterval(cd, 1000);
    // best sellers
    $('#bestGrid').innerHTML = all.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 8).map(UI.productCard).join('');
    document.addEventListener('wishchange', function () { /* cards update in place */ });
  };

  /* ================= SHOP ================= */
  pages.products = function () {
    var state = { q: params.get('q') || '', cat: params.get('cat') || '', compat: params.get('compat') || '', max: +params.get('max') || 0, sort: params.get('sort') || 'featured', stock: params.get('stock') === '1', sale: params.get('sale') === '1' };
    var all = TF.products.all({ activeOnly: true });
    var top = Math.ceil(Math.max.apply(null, all.map(function (p) { return p.price; })) / 100) * 100;
    if (!state.max || state.max > top) state.max = top;
    var range = $('#price');
    range.max = top; range.min = 100; range.step = 50; range.value = state.max;
    $('#compat').innerHTML = '<option value="">All phone brands</option>' + TF.BRANDS.filter(function (b) { return b !== 'Universal'; }).map(function (b) { return '<option>' + b + '</option>'; }).join('');
    $('#compat').value = state.compat; $('#q').value = state.q; $('#sort').value = state.sort; $('#stockOnly').checked = state.stock; $('#saleOnly').checked = state.sale;
    function chips() {
      $('#catChips').innerHTML = '<button class="chip' + (!state.cat ? ' on' : '') + '" data-cat="">All</button>' + TF.CATS.map(function (c) { return '<button class="chip' + (state.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' + c.name + '</button>'; }).join('');
    }
    function apply() {
      var q = state.q.trim().toLowerCase();
      var list = all.filter(function (p) {
        if (state.cat && p.cat !== state.cat) return false;
        if (state.compat && p.compat.indexOf(state.compat) < 0 && p.compat.indexOf('Universal') < 0) return false;
        if (p.price > state.max) return false;
        if (state.stock && p.stock < 1) return false;
        if (state.sale && !(p.old > p.price)) return false;
        if (q && (p.name + ' ' + p.brand + ' ' + TF.catName(p.cat) + ' ' + p.desc + ' ' + p.compat.join(' ')).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      var s = state.sort;
      list.sort(function (a, b) {
        if (s === 'low') return a.price - b.price; if (s === 'high') return b.price - a.price;
        if (s === 'rating') return b.rating - a.rating; if (s === 'new') return new Date(b.created) - new Date(a.created);
        if (s === 'sold') return b.sold - a.sold; return b.sold * b.rating - a.sold * a.rating;
      });
      $('#count').innerHTML = '<b>' + list.length + '</b> product' + (list.length === 1 ? '' : 's') + (q ? ' for “' + esc(state.q) + '”' : '');
      $('#priceVal').textContent = money(state.max);
      $('#grid').innerHTML = list.length ? list.map(UI.productCard).join('') :
        '<div class="empty" style="grid-column:1/-1">' + icon('search') + '<h3>Nothing matches those filters</h3><p>Try a different phone brand, raise the price limit, or clear the filters.</p><button class="btn" id="emptyClear">Clear all filters</button></div>';
      var u = new URLSearchParams(); if (state.q) u.set('q', state.q); if (state.cat) u.set('cat', state.cat); if (state.compat) u.set('compat', state.compat);
      if (state.max < top) u.set('max', state.max); if (state.sort !== 'featured') u.set('sort', state.sort); if (state.stock) u.set('stock', 1); if (state.sale) u.set('sale', 1);
      try { history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); } catch (e) { }
      chips();
    }
    function reset() { state = { q: '', cat: '', compat: '', max: top, sort: 'featured', stock: false, sale: false }; $('#q').value = ''; $('#compat').value = ''; range.value = top; $('#sort').value = 'featured'; $('#stockOnly').checked = false; $('#saleOnly').checked = false; apply(); }
    var t; $('#q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { state.q = e.target.value; apply(); }, 180); });
    $('#compat').addEventListener('change', function (e) { state.compat = e.target.value; apply(); });
    range.addEventListener('input', function (e) { state.max = +e.target.value; apply(); });
    $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; apply(); });
    $('#stockOnly').addEventListener('change', function (e) { state.stock = e.target.checked; apply(); });
    $('#saleOnly').addEventListener('change', function (e) { state.sale = e.target.checked; apply(); });
    $('#catChips').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) { state.cat = b.dataset.cat; apply(); } });
    $('#clearAll').addEventListener('click', reset);
    document.addEventListener('click', function (e) { if (e.target.id === 'emptyClear') reset(); });
    $('#filterToggle').addEventListener('click', function () { $('#filters').classList.add('open'); });
    $('#filterClose').addEventListener('click', function () { $('#filters').classList.remove('open'); });
    $('#searchForm').addEventListener('submit', function (e) { e.preventDefault(); state.q = $('#q').value; apply(); });
    apply();
  };

  /* ================= PRODUCT DETAILS ================= */
  pages.product = function () {
    var root = $('#pdRoot'), p = TF.products.get(params.get('id'));
    if (!p || p.active === false) {
      root.innerHTML = '<div class="empty">' + icon('box') + '<h3>We could not find that product</h3><p>It may have been removed or the link is incorrect.</p><a class="btn" href="products.html">Browse all products</a></div>'; return;
    }
    document.title = p.name + ' | TechFix Mobile Accessories';
    var rv = TF.read('recent', []).filter(function (x) { return x !== p.id; }); rv.unshift(p.id); TF.write('recent', rv.slice(0, 8));
    var off = p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0, out = p.stock < 1;
    var eta1 = new Date(Date.now() + 3 * 864e5), eta2 = new Date(Date.now() + 5 * 864e5);
    var f = function (d) { return d.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' }); };
    $('#crumbName').textContent = p.name; $('#crumbCat').textContent = TF.catName(p.cat); $('#crumbCat').href = 'products.html?cat=' + p.cat;
    root.innerHTML =
      '<div class="gallery"><div class="g-main" id="gMain">' + UI.img(p.imgs[0], p.name, '', true) + (off ? '<span class="tag">-' + off + '%</span>' : '') + '</div>' +
      '<div class="g-thumbs" role="tablist" aria-label="Product photos">' + p.imgs.map(function (s, i) { return '<button class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="Photo ' + (i + 1) + '">' + UI.img(s, p.name + ' photo ' + (i + 1)) + '</button>'; }).join('') + '</div></div>' +
      '<div><p class="pcat">' + esc(TF.catName(p.cat)) + ' · ' + esc(p.brand) + ' · SKU ' + esc(p.sku || '') + '</p><h1>' + esc(p.name) + '</h1>' +
      '<div class="rate" style="margin-bottom:16px;font-size:.95rem">' + UI.stars(p.rating) + '<span>' + p.rating.toFixed(1) + ' from ' + p.reviews + ' reviews</span></div>' +
      '<div class="price" style="margin-bottom:14px"><b>' + money(p.price) + '</b>' + (off ? '<s>' + money(p.old) + '</s><span class="save">Save ' + money(p.old - p.price) + '</span>' : '') + '</div>' +
      '<p class="muted" style="max-width:56ch">' + esc(p.desc) + '</p>' +
      '<p class="label" style="margin-bottom:6px">Works with</p><div class="chips" style="margin-bottom:20px">' + p.compat.map(function (c) { return '<span class="chip on" style="cursor:default">' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<p id="stockLine" class="' + (out ? 'stock-note' : p.stock <= 10 ? 'stock-note' : 'muted') + '">' + (out ? 'Sold out right now' : p.stock <= 10 ? 'Hurry, only ' + p.stock + ' left' : p.stock + ' in stock') + '</p>' +
      '<div class="buy"><div class="qty" aria-label="Quantity"><button type="button" id="qMinus" aria-label="Decrease">−</button><input id="qty" type="number" min="1" max="' + Math.max(1, p.stock) + '" value="1" aria-label="Quantity"><button type="button" id="qPlus" aria-label="Increase">+</button></div>' +
      '<button class="btn" id="addBtn"' + (out ? ' disabled' : '') + '>' + icon('cart', 18) + 'Add to cart</button><button class="btn signal" id="buyBtn"' + (out ? ' disabled' : '') + '>Buy now</button>' +
      '<button class="btn ghost" data-wish="' + p.id + '" aria-pressed="' + TF.wish.has(p.id) + '">' + icon('heart', 18) + 'Wishlist</button></div>' +
      '<p class="muted" style="font-size:.9rem">Line total: <b id="lineTotal" style="color:var(--ink)">' + money(p.price) + '</b></p>' +
      '<ul class="perks"><li>' + icon('truck', 20) + 'Get it between <b>' + f(eta1) + '</b> and <b>' + f(eta2) + '</b>. Free over ' + money(TF.FREE_SHIP_MIN) + '.</li><li>' + icon('shield', 20) + (esc(p.specs.Warranty || '6 months')) + ' warranty, tested at our repair bench.</li><li>' + icon('refresh', 20) + '7-day easy returns on unused items.</li></ul></div>';
    var q = $('#qty'), lt = $('#lineTotal');
    function setQ(v) { v = Math.min(p.stock || 1, Math.max(1, Math.floor(v) || 1)); q.value = v; lt.textContent = money(v * p.price); return v; }
    $('#qMinus').addEventListener('click', function () { setQ(+q.value - 1); });
    $('#qPlus').addEventListener('click', function () { setQ(+q.value + 1); });
    q.addEventListener('change', function () { setQ(+q.value); });
    $('#addBtn').addEventListener('click', function (e) { UI.addToCart(p.id, setQ(+q.value), e.currentTarget); });
    $('#buyBtn').addEventListener('click', function () { if (UI.addToCart(p.id, setQ(+q.value))) setTimeout(function () { location.href = 'cart.html'; }, 400); });
    // gallery
    var gm = $('#gMain');
    $$('.g-thumbs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.g-thumbs button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
        var im = $('img', gm); im.style.opacity = 0; setTimeout(function () { im.src = p.imgs[b.dataset.i]; im.alt = p.name + ' photo ' + (+b.dataset.i + 1); im.style.opacity = 1; }, 160);
      });
    });
    gm.addEventListener('mousemove', function (e) { var r = gm.getBoundingClientRect(); gm.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); gm.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); });
    gm.addEventListener('click', function () { gm.classList.toggle('zoom'); });
    gm.addEventListener('mouseleave', function () { gm.classList.remove('zoom'); });
    // tabs
    $('#tabDesc').innerHTML = '<p style="max-width:68ch">' + esc(p.desc) + '</p><ul class="ticks">' + p.features.map(function (x) { return '<li>' + icon('check', 18) + esc(x) + '</li>'; }).join('') + '</ul>';
    $('#tabSpecs').innerHTML = '<table class="specs"><tbody>' + Object.keys(p.specs).map(function (k) { return '<tr><th>' + esc(k) + '</th><td>' + esc(p.specs[k]) + '</td></tr>'; }).join('') + '<tr><th>Works with</th><td>' + esc(p.compat.join(', ')) + '</td></tr><tr><th>Category</th><td>' + esc(TF.catName(p.cat)) + '</td></tr></tbody></table>';
    function reviews() {
      var l = TF.products.reviews(p.id);
      $('#reviewList').innerHTML = l.map(function (r) { return '<div class="review"><header><span class="avatar" style="width:34px;height:34px;font-size:.85rem;cursor:default">' + esc(r.name.charAt(0)) + '</span><b>' + esc(r.name) + '</b>' + UI.stars(r.rating) + '<span class="muted" style="font-size:.82rem">' + TF.fmtDate(r.date) + '</span></header><p>' + esc(r.text) + '</p></div>'; }).join('');
    }
    reviews();
    var rating = 0, sp = $('#starPick');
    sp.innerHTML = [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-r="' + n + '" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '"><svg viewBox="0 0 24 24">' + '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></button>'; }).join('');
    sp.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (!b) return; rating = +b.dataset.r; $$('button', sp).forEach(function (x) { x.classList.toggle('on', +x.dataset.r <= rating); }); $('#rateErr').textContent = ''; });
    var rf = $('#reviewForm'); UI.live(rf);
    rf.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = TF.auth.current();
      if (!u) { UI.toast('Log in to write a review.', 'warn'); setTimeout(function () { location.href = 'login.html?next=' + encodeURIComponent('product.html?id=' + p.id); }, 900); return; }
      var ok = UI.validateForm(rf); if (!rating) { $('#rateErr').textContent = 'Pick a star rating.'; ok = false; }
      if (!ok) return;
      TF.products.addReview(p.id, { name: u.fullName, rating: rating, text: $('#rText').value.trim(), date: new Date().toISOString() });
      rf.reset(); rating = 0; $$('button', sp).forEach(function (x) { x.classList.remove('on'); }); reviews(); UI.toast('Thanks for your review!');
    });
    $$('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.tabs button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
        $$('.tabpanel').forEach(function (pn) { pn.hidden = pn.id !== b.dataset.tab; });
      });
    });
    // related + recent
    var rel = TF.products.all({ activeOnly: true }).filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
    if (rel.length < 4) rel = rel.concat(TF.products.all({ activeOnly: true }).filter(function (x) { return x.cat !== p.cat && x.id !== p.id && x.compat.some(function (c) { return p.compat.indexOf(c) > -1; }); }));
    $('#related').innerHTML = rel.slice(0, 4).map(UI.productCard).join('');
    var recent = rv.slice(1, 5).map(function (id) { return TF.products.get(id); }).filter(Boolean);
    if (recent.length) { $('#recentWrap').hidden = false; $('#recent').innerHTML = recent.map(UI.productCard).join(''); }
  };

  /* ================= CART ================= */
  pages.cart = function () {
    var root = $('#cartRoot');
    function render() {
      var t = TF.cart.totals(), pf = TF.cart.prefs();
      if (!t.lines.length) {
        root.innerHTML = '<div class="empty">' + icon('cart') + '<h3>Your cart is empty</h3><p>Add a charger, case or cable and it will show up here.</p><a class="btn" href="products.html">Start shopping</a></div>'; UI.hydrateIcons(root); UI.refresh(); return;
      }
      var pctFree = Math.min(100, Math.round((t.subtotal - t.discount) / TF.FREE_SHIP_MIN * 100));
      root.innerHTML = '<div class="cart-layout"><div><div class="card">' + t.lines.map(function (l) {
        return '<div class="line" data-id="' + l.p.id + '">' + UI.img(l.p.imgs[0], l.p.name) +
          '<div><h3><a href="product.html?id=' + l.p.id + '">' + esc(l.p.name) + '</a></h3><div class="meta">' + esc(TF.catName(l.p.cat)) + ' · ' + money(l.p.price) + ' each' + (l.p.stock <= 10 ? ' · <span style="color:var(--warn)">' + l.p.stock + ' left</span>' : '') + '</div>' +
          '<div class="qty"><button data-dec aria-label="Decrease quantity">−</button><input type="number" min="1" max="' + l.p.stock + '" value="' + l.qty + '" aria-label="Quantity for ' + esc(l.p.name) + '"><button data-inc aria-label="Increase quantity">+</button></div></div>' +
          '<div class="right"><b>' + money(l.p.price * l.qty) + '</b><button class="rm" data-rm>' + icon('trash', 16) + 'Remove</button></div></div>';
      }).join('') + '</div><div style="display:flex;justify-content:space-between;margin-top:16px;flex-wrap:wrap;gap:10px"><a class="btn ghost" href="products.html">Continue shopping</a><button class="btn ghost" id="clearCart">' + icon('trash', 16) + 'Clear cart</button></div></div>' +
        '<aside class="card summary" aria-label="Order summary"><h3>Order summary</h3>' +
        '<div class="sum-row"><span>Subtotal (' + t.count + ' item' + (t.count > 1 ? 's' : '') + ')</span><span>' + money(t.subtotal) + '</span></div>' +
        (t.discount ? '<div class="sum-row"><span>Discount (' + esc(t.coupon) + ')</span><span class="neg">-' + money(t.discount) + '</span></div>' : '') +
        '<div class="sum-row"><span>Shipping</span><span>' + (t.shipping ? money(t.shipping) : 'Free') + '</span></div>' +
        (t.freeLeft > 0 && pf.ship === 'standard' ? '<div class="progress"><i style="width:' + pctFree + '%"></i></div><p class="muted" style="font-size:.82rem;margin:0">Add ' + money(t.freeLeft) + ' more for free standard shipping.</p>' : '<p class="muted" style="font-size:.82rem;margin:4px 0 0;color:var(--ok)">' + icon('check', 14) + ' You qualify for free shipping.</p>') +
        '<div class="coupon"><input id="coupon" placeholder="Promo code" value="' + esc(pf.coupon) + '" aria-label="Promo code" autocomplete="off"><button class="btn sm ghost" id="applyCoupon">Apply</button></div><div id="couponMsg" class="muted" style="font-size:.84rem;margin:-6px 0 12px">Try TECHFIX10, WELCOME50 or FREESHIP.</div>' +
        '<p class="label" style="margin-bottom:8px">Delivery</p>' +
        Object.keys(TF.SHIP).map(function (k) { var s = TF.SHIP[k]; return '<label class="opt" style="padding:10px 14px;margin-bottom:8px"><input type="radio" name="ship" value="' + k + '"' + (pf.ship === k ? ' checked' : '') + '><span><b>' + s.name + '</b><small>' + s.eta + '</small></span></label>'; }).join('') +
        '<div class="sum-row total"><span>Total</span><span>' + money(t.total) + '</span></div>' +
        '<a class="btn block lg mt" href="checkout.html">Proceed to checkout</a></aside></div>';
      UI.refresh();
    }
    root.addEventListener('click', function (e) {
      var line = e.target.closest('.line'), id = line && line.dataset.id;
      if (e.target.closest('[data-inc]')) { var inp = $('input', line); var n = TF.cart.setQty(id, +inp.value + 1); if (n === +inp.value) UI.toast('That is all we have in stock.', 'warn'); render(); }
      else if (e.target.closest('[data-dec]')) { var i2 = $('input', line); if (+i2.value <= 1) return; TF.cart.setQty(id, +i2.value - 1); render(); }
      else if (e.target.closest('[data-rm]')) {
        var p = TF.products.get(id);
        if (confirm('Remove "' + p.name + '" from your cart?')) { line.classList.add('removing'); setTimeout(function () { TF.cart.remove(id); render(); UI.toast('Item removed.', 'info', 2000); }, 330); }
      }
      else if (e.target.closest('#clearCart')) { if (confirm('Remove all items from your cart?')) { TF.cart.clear(); render(); } }
      else if (e.target.closest('#applyCoupon')) {
        var r = TF.cart.applyCoupon($('#coupon').value);
        if (r.ok) { render(); if (!r.cleared) { UI.toast('Promo applied: ' + r.label); } }
        else { var m = $('#couponMsg'); m.textContent = r.error; m.style.color = 'var(--bad)'; $('#coupon').focus(); }
      }
    });
    root.addEventListener('change', function (e) {
      if (e.target.matches('.line input[type=number]')) { TF.cart.setQty(e.target.closest('.line').dataset.id, +e.target.value); render(); }
      else if (e.target.name === 'ship') { TF.cart.setPrefs({ ship: e.target.value }); render(); }
    });
    root.addEventListener('keydown', function (e) { if (e.target.id === 'coupon' && e.key === 'Enter') { e.preventDefault(); $('#applyCoupon').click(); } });
    render();
  };

  /* ================= CHECKOUT ================= */
  function luhn(n) { var s = 0, alt = false; for (var i = n.length - 1; i >= 0; i--) { var d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; }
  pages.checkout = function () {
    var u = needLogin(); if (!u) return;
    var t = TF.cart.totals(), root = $('#coRoot');
    if (!t.lines.length) { root.innerHTML = '<div class="empty">' + icon('cart') + '<h3>Nothing to check out yet</h3><p>Your cart is empty.</p><a class="btn" href="products.html">Browse products</a></div>'; UI.hydrateIcons(root); return; }
    var pf = TF.cart.prefs();
    $('#coForm').hidden = false; $('#coEmpty').hidden = true;
    $('#cName').value = u.fullName; $('#cEmail').value = u.email; $('#cPhone').value = u.phone || ''; $('#cAddr').value = u.address || ''; $('#cCity').value = u.city || ''; $('#cProv').value = u.province || ''; $('#cZip').value = u.zip || '';
    $('#shipOpts').innerHTML = Object.keys(TF.SHIP).map(function (k) { var s = TF.SHIP[k]; return '<label class="opt"><input type="radio" name="ship" value="' + k + '"' + (pf.ship === k ? ' checked' : '') + '><span><b>' + s.name + '</b><small>Arrives in ' + s.eta + '</small></span><span class="amt" data-fee="' + k + '"></span></label>'; }).join('');
    var pays = [['cod', 'Cash on Delivery', 'Pay the rider when your parcel arrives'], ['gcash', 'GCash', 'Pay with your GCash wallet (simulated)'], ['maya', 'Maya', 'Pay with your Maya wallet (simulated)'], ['card', 'Credit / Debit Card', 'Visa or Mastercard (simulated)'], ['bank', 'Bank Transfer', 'Transfer and send us the receipt']];
    $('#payOpts').innerHTML = pays.map(function (p, i) { return '<label class="opt"><input type="radio" name="pay" value="' + p[0] + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span></label>'; }).join('');
    function summary() {
      var t = TF.cart.totals();
      $('#coItems').innerHTML = t.lines.map(function (l) { return '<div class="mini">' + UI.img(l.p.imgs[0], l.p.name) + '<span><b>' + esc(l.p.name) + '</b><small>Qty ' + l.qty + '</small></span><span>' + money(l.p.price * l.qty) + '</span></div>'; }).join('');
      $('#coSub').textContent = money(t.subtotal);
      $('#coDiscRow').hidden = !t.discount; $('#coDisc').textContent = '-' + money(t.discount); $('#coCode').textContent = t.coupon;
      $('#coShip').textContent = t.shipping ? money(t.shipping) : 'Free'; $('#coTotal').textContent = money(t.total);
      Object.keys(TF.SHIP).forEach(function (k) {
        var save = TF.cart.prefs().ship; TF.cart.setPrefs({ ship: k }); var tt = TF.cart.totals(); TF.cart.setPrefs({ ship: save });
        var el = $('[data-fee="' + k + '"]'); if (el) el.textContent = tt.shipping ? money(tt.shipping) : 'Free';
      });
    }
    summary();
    $('#coupon').value = pf.coupon;
    $('#applyCoupon').addEventListener('click', function () {
      var r = TF.cart.applyCoupon($('#coupon').value), m = $('#couponMsg');
      if (r.ok) { m.textContent = r.cleared ? 'Promo removed.' : 'Applied: ' + r.label; m.style.color = 'var(--ok)'; summary(); } else { m.textContent = r.error; m.style.color = 'var(--bad)'; }
    });
    $('#coForm').addEventListener('change', function (e) {
      if (e.target.name === 'ship') { TF.cart.setPrefs({ ship: e.target.value }); summary(); }
      if (e.target.name === 'pay') {
        var v = e.target.value; $('#cardFields').hidden = v !== 'card';
        var note = $('#payNote'); note.hidden = !(v === 'gcash' || v === 'maya' || v === 'bank');
        note.textContent = v === 'bank' ? 'Transfer details will be shown after you place the order. Your order ships once payment is confirmed.' : 'A simulated ' + (v === 'gcash' ? 'GCash' : 'Maya') + ' payment screen will open. No real money moves.';
      }
    });
    $('#cNum').addEventListener('input', function (e) { var v = e.target.value.replace(/\D/g, '').slice(0, 16); e.target.value = v.replace(/(.{4})/g, '$1 ').trim(); });
    $('#cExp').addEventListener('input', function (e) { var v = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; });
    var form = $('#coForm');
    function custom(el) {
      if (el.id === 'cPhone' && !/^(09|\+639)\d{9}$/.test(el.value.replace(/[\s-]/g, ''))) return 'Enter a Philippine mobile number, like 0917 123 4567.';
      if (el.id === 'cNum' && !luhn(el.value.replace(/\s/g, ''))) return 'That card number is not valid. Test card: 4242 4242 4242 4242.';
      if (el.id === 'cExp') {
        var m = /^(\d{2})\/(\d{2})$/.exec(el.value); if (!m || +m[1] < 1 || +m[1] > 12) return 'Use the format MM/YY.';
        var now = new Date(); if (+('20' + m[2]) < now.getFullYear() || (+('20' + m[2]) === now.getFullYear() && +m[1] < now.getMonth() + 1)) return 'This card has expired.';
      }
      if (el.id === 'cCvv' && !/^\d{3,4}$/.test(el.value)) return 'CVV is 3 or 4 digits.';
      return '';
    }
    UI.live(form, custom);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!UI.validateForm(form, custom)) { UI.toast('Please fix the highlighted fields.', 'error'); return; }
      var t = TF.cart.totals(), bad = t.lines.filter(function (l) { return l.qty > l.p.stock; });
      if (bad.length) { UI.toast(esc(bad[0].p.name) + ' no longer has enough stock. Update your cart.', 'error'); return; }
      var method = form.pay.value;
      var data = {
        userId: u.id, customer: { name: $('#cName').value.trim(), email: $('#cEmail').value.trim(), phone: $('#cPhone').value.trim() },
        ship: { address: $('#cAddr').value.trim(), city: $('#cCity').value.trim(), province: $('#cProv').value.trim(), zip: $('#cZip').value.trim() },
        notes: $('#cNotes').value.trim(),
        items: t.lines.map(function (l) { return { id: l.p.id, name: l.p.name, price: l.p.price, qty: l.qty, img: l.p.imgs[0], cat: l.p.cat }; }),
        subtotal: t.subtotal, discount: t.discount, coupon: t.coupon, shipping: t.shipping, shipMethod: t.ship, total: t.total,
        payment: { method: method, status: 'pending', ref: 'PAY-' + Math.floor(100000 + Math.random() * 899999), paidAt: null }
      };
      var online = method === 'gcash' || method === 'maya' || method === 'card';
      function finish() {
        if (online) { data.payment.status = 'paid'; data.payment.paidAt = new Date().toISOString(); }
        var o = TF.orders.create(data); TF.cart.clear(); TF.cart.setPrefs({ coupon: '' }); UI.refresh();
        var d = UI.dialog('<div style="padding:44px 34px;text-align:center"><div class="success-ring">' + icon('check') + '</div><h2>Order placed!</h2><p class="muted">Thanks, ' + esc(data.customer.name.split(' ')[0]) + '. Your order number is</p><p style="font-family:var(--display);font-size:1.6rem;font-weight:800;margin-bottom:6px">' + o.id + '</p><p class="muted">Total ' + money(o.total) + ' via ' + TF.PAY[method] + (method === 'bank' ? '.<br>Send the receipt to payments@techfix.ph with your order number.' : '.') + '</p><div class="buy" style="justify-content:center"><a class="btn" href="account.html#orders">Track my order</a><a class="btn ghost" href="products.html">Keep shopping</a></div></div>', 'narrow');
        d.addEventListener('close', function () { location.href = 'account.html#orders'; });
      }
      if (online) {
        var btn = $('#placeBtn'); btn.disabled = true;
        var d = UI.dialog('<div style="padding:44px 34px;text-align:center"><div class="loader"></div><h3>Waiting for ' + (method === 'card' ? 'your bank' : TF.PAY[method]) + '</h3><p class="muted">Authorizing ' + money(t.total) + '. Please do not close this window.</p></div>', 'narrow');
        d.querySelector('.dlg-x').hidden = true; d.addEventListener('cancel', function (ev) { ev.preventDefault(); });
        setTimeout(function () { d.remove(); finish(); }, 2200);
      } else finish();
    });
  };

  /* ================= ACCOUNT ================= */
  pages.account = function () {
    var u = needLogin(); if (!u) return;
    $('#meName').textContent = u.fullName; $('#meMail').textContent = u.email; $('#meAv').textContent = u.fullName.charAt(0).toUpperCase();
    if (u.role === 'admin') $('#adminLink').hidden = false;
    function show(tab) {
      tab = ['profile', 'orders', 'wishlist', 'security'].indexOf(tab) > -1 ? tab : 'profile';
      $$('.side [data-tab]').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === tab); });
      $$('.pane').forEach(function (p) { p.hidden = p.id !== 'pane-' + tab; });
      if (tab === 'orders') orders(); if (tab === 'wishlist') wishlist();
    }
    window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
    // profile
    var pf = $('#profileForm'); u = TF.auth.current();
    ['fullName', 'username', 'email', 'phone', 'address', 'city', 'province', 'zip'].forEach(function (k) { var el = $('#p_' + k); if (el) el.value = u[k] || ''; });
    function pcustom(el) {
      if (el.id === 'p_email') { var o = TF.users.byEmail(el.value); if (o && o.id !== u.id) return 'That email is already used by another account.'; }
      if (el.id === 'p_username') { var o2 = TF.users.byUsername(el.value); if (o2 && o2.id !== u.id) return 'That username is taken.'; }
      if (el.id === 'p_phone' && el.value && !/^(09|\+639)\d{9}$/.test(el.value.replace(/[\s-]/g, ''))) return 'Enter a Philippine mobile number, like 0917 123 4567.';
      return '';
    }
    UI.live(pf, pcustom);
    pf.addEventListener('submit', function (e) {
      e.preventDefault(); if (!UI.validateForm(pf, pcustom)) return;
      var patch = {}; ['fullName', 'username', 'email', 'phone', 'address', 'city', 'province', 'zip'].forEach(function (k) { patch[k] = $('#p_' + k).value.trim(); });
      TF.users.update(u.id, patch); UI.toast('Profile saved.'); UI.refresh(); $('#meName').textContent = patch.fullName; $('#meMail').textContent = patch.email; $('#meAv').textContent = patch.fullName.charAt(0).toUpperCase();
    });
    // security
    var sf = $('#pwForm'); UI.showHide(sf);
    function scustom(el) {
      if (el.id === 's_cur' && el.value !== TF.auth.current().password) return 'Current password is incorrect.';
      if (el.id === 's_new' && !/(?=.*[A-Za-z])(?=.*\d)/.test(el.value)) return 'Use at least one letter and one number.';
      if (el.id === 's_con' && el.value !== $('#s_new').value) return 'Passwords do not match.';
      return '';
    }
    UI.live(sf, scustom);
    sf.addEventListener('submit', function (e) { e.preventDefault(); if (!UI.validateForm(sf, scustom)) return; TF.users.update(u.id, { password: $('#s_new').value }); sf.reset(); $$('.field', sf).forEach(function (f) { f.classList.remove('valid'); }); UI.toast('Password updated.'); });
    // orders
    function orders() {
      var list = TF.orders.byUser(u.id), root = $('#orderList');
      if (!list.length) { root.innerHTML = '<div class="empty">' + icon('box') + '<h3>No orders yet</h3><p>When you place an order, you can track it here.</p><a class="btn" href="products.html">Start shopping</a></div>'; return; }
      var steps = ['pending', 'processing', 'shipped', 'delivered'];
      root.innerHTML = list.map(function (o) {
        var idx = steps.indexOf(o.status), canc = o.status === 'cancelled';
        return '<article class="card order" data-id="' + o.id + '"><div class="order-head"><div><b>' + o.id + '</b><div class="muted" style="font-size:.85rem">' + TF.fmtDate(o.created, true) + '</div></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill ' + o.payment.status + '">Payment ' + o.payment.status + '</span><span class="pill ' + o.status + '">' + o.status + '</span><b>' + money(o.total) + '</b></div></div>' +
          (canc ? '<p class="muted" style="margin:14px 0 0">This order was cancelled. Any payment made is marked ' + o.payment.status + '.</p>' :
            '<div class="track">' + steps.map(function (s, i) { return '<div class="st' + (i <= idx ? ' done' : '') + (i === idx ? ' now' : '') + '"><i></i>' + s.charAt(0).toUpperCase() + s.slice(1) + '</div>'; }).join('') + '</div>') +
          '<div class="order-items">' + o.items.map(function (it) { return '<div class="mini">' + UI.img(it.img, it.name) + '<span><b>' + esc(it.name) + '</b><small>Qty ' + it.qty + ' × ' + money(it.price) + '</small></span><span>' + money(it.price * it.qty) + '</span></div>'; }).join('') + '</div>' +
          '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px;font-size:.88rem" class="muted"><span>' + TF.PAY[o.payment.method] + ' · ' + esc(o.ship.address) + ', ' + esc(o.ship.city) + '</span><span>' + (o.discount ? 'Discount -' + money(o.discount) + ' · ' : '') + 'Shipping ' + (o.shipping ? money(o.shipping) : 'Free') + '</span></div>' +
          ((o.status === 'pending' || o.status === 'processing') ? '<div style="margin-top:14px"><button class="btn sm ghost" data-cancel="' + o.id + '">Cancel order</button></div>' : '') + '</article>';
      }).join('');
    }
    $('#orderList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cancel]'); if (!b) return;
      if (confirm('Cancel order ' + b.dataset.cancel + '? Items go back into stock and any payment is refunded.')) { TF.orders.setStatus(b.dataset.cancel, 'cancelled'); UI.toast('Order cancelled.', 'info'); orders(); }
    });
    function wishlist() {
      var l = TF.wish.get().map(function (id) { return TF.products.get(id); }).filter(Boolean), root = $('#wishGrid');
      root.innerHTML = l.length ? l.map(UI.productCard).join('') : '<div class="empty" style="grid-column:1/-1">' + icon('heart') + '<h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><a class="btn" href="products.html">Browse products</a></div>';
    }
    document.addEventListener('wishchange', function () { if (!$('#pane-wishlist').hidden) wishlist(); });
    $('#side-logout').addEventListener('click', UI.logout);
    show(location.hash.slice(1));
  };

  /* ================= CONTACT ================= */
  pages.contact = function () {
    // open / closed (conditional on current day and time)
    function openNow() {
      var d = new Date(), day = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
      var open = day === 0 ? h >= 10 && h < 18 : h >= 9 && h < 20;
      var el = $('#openNow'); el.className = 'open' + (open ? '' : ' closed'); el.innerHTML = '<i></i>' + (open ? 'Open now' : 'Closed right now, back ' + (day === 6 && h >= 20 ? 'tomorrow at 10 AM' : h < 9 ? 'at 9 AM' : 'tomorrow at ' + (day === 6 ? '10' : '9') + ' AM'));
    }
    openNow(); setInterval(openNow, 60000);
    var f = $('#contactForm'), msg = $('#cMsg'), cnt = $('#cCount'), u = TF.auth.current();
    if (u) { $('#cName').value = u.fullName; $('#cEmail').value = u.email; $('#cPhone').value = u.phone || ''; }
    function custom(el) {
      if (el.id === 'cPhone' && el.value && !/^(09|\+639)\d{9}$/.test(el.value.replace(/[\s-]/g, ''))) return 'Enter a Philippine mobile number, like 0917 123 4567.';
      if (el.id === 'cMsg' && el.value.trim().length < 15) return 'Tell us a bit more (at least 15 characters).';
      return '';
    }
    UI.live(f, custom);
    msg.addEventListener('input', function () { cnt.textContent = msg.value.length + ' / 500'; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!UI.validateForm(f, custom)) return;
      TF.messages.add({ name: $('#cName').value.trim(), email: $('#cEmail').value.trim(), phone: $('#cPhone').value.trim(), topic: $('#cTopic').value, message: msg.value.trim() });
      var ok = $('#cOk'); ok.hidden = false; ok.innerHTML = icon('check', 20) + '<span><b>Message sent.</b> Thanks, ' + esc($('#cName').value.split(' ')[0]) + '. We reply within one business day at ' + esc($('#cEmail').value) + '.</span>';
      f.reset(); cnt.textContent = '0 / 500'; $$('.field', f).forEach(function (x) { x.classList.remove('valid'); });
      ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  pages.about = function () { };

  var run = pages[document.body.dataset.page];
  function go() { if (run) run(); UI.hydrateIcons(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
