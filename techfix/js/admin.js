/* ==========================================================
   TechFix Admin Dashboard
   Products, inventory, orders, accounts, payments, reports
   (demo only — all data lives in this browser's localStorage)
   ========================================================== */
(function () {
  'use strict';
  var TF = window.TF, UI = TF.ui, esc = TF.esc, money = TF.money, $ = UI.$, $$ = UI.$$, icon = UI.icon;
  var me = TF.auth.current();

  document.addEventListener('DOMContentLoaded', function () {
    if (!me) { location.replace('../login.html?next=' + encodeURIComponent('admin/index.html') + '&msg=login'); return; }
    if (me.role !== 'admin') {
      document.body.innerHTML = '<div class="denied"><div class="card"><h1 style="font-size:1.8rem">Admins only</h1><p class="muted">Your account (' + esc(me.email) + ') does not have access to the dashboard.</p><a class="btn" href="../index.html">Back to the shop</a> <a class="btn ghost" href="../login.html">Switch account</a></div></div>';
      return;
    }
    start();
  });

  /* ---------- helpers ---------- */
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var pill = function (c, t) { return '<span class="pill ' + c + '">' + esc(t || cap(c)) + '</span>'; };
  var low = function () { return TF.settings.get().lowStock; };
  function stockState(p) { return p.stock < 1 ? 'out' : p.stock <= low() ? 'low' : 'instock'; }
  var STOCK_LABEL = { out: 'Out of stock', low: 'Low stock', instock: 'In stock' };
  var dayKey = function (d) { return new Date(d).toLocaleDateString('en-CA'); };
  var short = function (v) { return v >= 1000 ? '₱' + (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k' : '₱' + Math.round(v); };
  var sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
  function csv(name, rows) {
    var s = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + s], { type: 'text/csv' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 800);
    UI.toast('Exported ' + name, 'info');
  }
  function search(ph, val) {
    return '<div class="grow"><label class="sr-only" for="q">Search</label><input id="q" type="search" placeholder="' + ph + '" value="' + esc(val) + '"><span>' + icon('search') + '</span></div>';
  }
  function seg(items, cur) {
    return '<div class="seg" role="group">' + items.map(function (i) { return '<button data-f="' + i[0] + '" class="' + (cur === i[0] ? 'on' : '') + '">' + i[1] + (i[2] != null ? '<em>' + i[2] + '</em>' : '') + '</button>'; }).join('') + '</div>';
  }

  /* ---------- charts ---------- */
  function lineChart(vals, labels) {
    var W = 680, H = 240, L = 48, R = 14, T = 14, B = 30, iw = W - L - R, ih = H - T - B;
    var max = Math.max.apply(null, vals.concat([1])), step = Math.pow(10, Math.floor(Math.log10(max))); max = Math.ceil(max / step) * step;
    var x = function (i) { return L + (vals.length > 1 ? iw * i / (vals.length - 1) : iw / 2); }, y = function (v) { return T + ih - ih * v / max; };
    var g = '', i, k;
    for (k = 0; k <= 4; k++) { var yy = T + ih * k / 4; g += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (L - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + short(max * (4 - k) / 4) + '</text>'; }
    var pts = vals.map(function (v, i) { return x(i) + ',' + y(v); });
    var area = 'M' + x(0) + ',' + (T + ih) + ' L' + pts.join(' L') + ' L' + x(vals.length - 1) + ',' + (T + ih) + 'Z';
    var every = Math.ceil(vals.length / 8), xl = '', dots = '';
    for (i = 0; i < vals.length; i++) {
      if (i % every === 0 || i === vals.length - 1) xl += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + labels[i] + '</text>';
      dots += '<circle class="dot" cx="' + x(i) + '" cy="' + y(vals[i]) + '" r="4.5"><title>' + labels[i] + ': ' + money(vals[i]) + '</title></circle>';
    }
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Revenue chart">' + g + '<path class="area" d="' + area + '"/><polyline class="line" points="' + pts.join(' ') + '"/>' + dots + xl + '</svg>';
  }
  var COLORS = { pending: '#d97706', processing: '#5468ff', shipped: '#7c4dff', delivered: '#0f9d58', cancelled: '#d7263d' };
  function donut(data) {
    var total = sum(data, function (d) { return d.v; }) || 1, C = 2 * Math.PI * 54, off = 0;
    var arcs = data.map(function (d) { var len = C * d.v / total, s = '<circle cx="75" cy="75" r="54" stroke="' + d.c + '" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '"/>'; off += len; return s; }).join('');
    return '<div class="donut-wrap"><svg class="donut" viewBox="0 0 150 150" role="img" aria-label="Orders by status"><circle cx="75" cy="75" r="54" stroke="var(--surface-2)"/>' + arcs + '</svg><div class="legend">' + data.map(function (d) { return '<div><i style="background:' + d.c + '"></i>' + d.l + '<b>' + d.v + '</b></div>'; }).join('') + '</div></div>';
  }
  function hbars(rows, fmt) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
    return '<div class="hbar">' + rows.map(function (r) { return '<div class="r"><span title="' + esc(r.l) + '">' + esc(r.l) + '</span><div class="t"><i data-w="' + Math.round(r.v / max * 100) + '"></i></div><b>' + (fmt ? fmt(r.v) : r.v) + '</b></div>'; }).join('') + '</div>';
  }
  function animateBars(root) { requestAnimationFrame(function () { setTimeout(function () { $$('[data-w]', root).forEach(function (b) { b.style.width = b.dataset.w + '%'; }); }, 60); }); }
  function daily(days, orders) {
    var map = {}, labels = [], keys = [], i;
    for (i = days - 1; i >= 0; i--) { var d = new Date(Date.now() - i * 864e5), k = dayKey(d); keys.push(k); labels.push(d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })); map[k] = 0; }
    TF.orders.sales(orders).forEach(function (o) { var k = dayKey(o.created); if (k in map) map[k] += o.total; });
    return { labels: labels, vals: keys.map(function (k) { return map[k]; }) };
  }
  function topProducts(orders, n) {
    var m = {};
    TF.orders.sales(orders).forEach(function (o) { o.items.forEach(function (it) { var r = m[it.name] = m[it.name] || { l: it.name, v: 0, rev: 0 }; r.v += it.qty; r.rev += it.qty * it.price; }); });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.v - a.v; }).slice(0, n);
  }

  /* ---------- badges & router ---------- */
  function badges() {
    var p = TF.products.all(), n = p.filter(function (x) { return x.stock <= low(); }).length;
    var pend = TF.orders.all().filter(function (o) { return o.status === 'pending'; }).length, un = TF.messages.all().filter(function (m) { return !m.read; }).length;
    $('#nStock').textContent = n || ''; $('#nOrders').textContent = pend || ''; $('#nMsgs').textContent = un || '';
  }
  var VIEWS = {}, cur = 'dashboard';
  function route() {
    var v = location.hash.slice(1); if (!VIEWS[v]) v = 'dashboard'; cur = v;
    $('#viewTitle').textContent = VIEWS[v].title; document.title = VIEWS[v].title + ' | TechFix Admin';
    $$('#admNav a').forEach(function (a) { var on = a.dataset.view === v; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var view = $('#view'); view.innerHTML = VIEWS[v].render(); UI.hydrateIcons(view);
    if (VIEWS[v].bind) VIEWS[v].bind(view);
    if (VIEWS[v].draw) VIEWS[v].draw();
    animateBars(view); badges(); closeSide();
  }
  function refresh() { if (VIEWS[cur].draw) { VIEWS[cur].draw(); badges(); } else { var y = scrollY; route(); scrollTo(0, y); } }
  function closeSide() { $('#admSide').classList.remove('open'); $('#scrim').classList.remove('show'); }

  /* ================= DASHBOARD ================= */
  VIEWS.dashboard = {
    title: 'Dashboard',
    render: function () {
      var all = TF.orders.all(), sales = TF.orders.sales(all), products = TF.products.all();
      var rev = sum(sales, function (o) { return o.total; }), today = dayKey(new Date());
      var todayRev = sum(sales.filter(function (o) { return dayKey(o.created) === today; }), function (o) { return o.total; });
      var pend = all.filter(function (o) { return o.status === 'pending'; }).length;
      var custs = TF.users.all().filter(function (u) { return u.role === 'customer'; });
      var lows = products.filter(function (p) { return p.stock <= low(); }), outs = products.filter(function (p) { return p.stock < 1; });
      var d = daily(14, all), st = TF.STATUS.map(function (s) { return { l: cap(s), v: all.filter(function (o) { return o.status === s; }).length, c: COLORS[s] }; });
      var tp = topProducts(all, 5);
      var recent = all.slice(0, 6);
      return '<div class="kpis">' +
        '<div class="card kpi"><span class="ic">' + icon('card', 20) + '</span><span>Total revenue</span><b data-count="' + rev + '" data-pre="₱">₱0</b><small>' + money(todayRev) + ' today</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('cart', 20) + '</span><span>Orders</span><b data-count="' + all.length + '">0</b><small>' + pend + ' waiting to be processed</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('users', 20) + '</span><span>Customers</span><b data-count="' + custs.length + '">0</b><small>' + custs.filter(function (u) { return u.status === 'active'; }).length + ' active accounts</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('alert', 20) + '</span><span>Stock alerts</span><b data-count="' + lows.length + '">0</b><small>' + outs.length + ' sold out, ' + (lows.length - outs.length) + ' running low</small></div></div>' +
        '<div class="dgrid"><div class="card pnl"><div class="pnl-head"><div><h2>Revenue, last 14 days</h2><p class="sub">Cancelled orders are excluded.</p></div><a class="btn sm ghost" href="#reports">Full report</a></div>' + lineChart(d.vals, d.labels) + '</div>' +
        '<div class="card pnl"><h2>Orders by status</h2><p class="sub">All time</p>' + donut(st) + '</div></div>' +
        '<div class="dgrid even"><div class="card pnl"><h2>Best sellers</h2><p class="sub">Units sold</p>' + (tp.length ? hbars(tp, function (v) { return v + ' units'; }) : '<p class="muted">No sales yet.</p>') + '</div>' +
        '<div class="card pnl"><div class="pnl-head"><div><h2>Needs restocking</h2><p class="sub">At or below ' + low() + ' units</p></div><a class="btn sm ghost" href="#inventory">Inventory</a></div>' +
        (lows.length ? '<div class="hbar">' + lows.sort(function (a, b) { return a.stock - b.stock; }).slice(0, 5).map(function (p) { return '<div class="r" style="grid-template-columns:1fr auto auto"><span>' + esc(p.name) + '</span>' + pill(stockState(p), p.stock + ' left') + '<button class="btn sm" data-restock="' + p.id + '">+25</button></div>'; }).join('') + '</div>' : '<p class="muted">Everything is well stocked.</p>') + '</div></div>' +
        '<div class="card pnl"><div class="pnl-head"><div><h2>Recent orders</h2></div><a class="btn sm ghost" href="#orders">All orders</a></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th class="num">Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>' +
        recent.map(function (o) { return '<tr><td><a class="link" href="#orders" data-open="' + o.id + '">' + o.id + '</a></td><td>' + esc(o.customer.name) + '</td><td>' + TF.fmtDate(o.created) + '</td><td class="num">' + money(o.total) + '</td><td>' + pill(o.payment.status) + '</td><td>' + pill(o.status) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    },
    bind: function (v) {
      UI.observeCounts(v);
      v.addEventListener('click', function (e) {
        var r = e.target.closest('[data-restock]'); if (r) { TF.products.adjust(r.dataset.restock, 25); UI.toast('Added 25 units to stock.'); route(); }
        var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); orderDialog(o.dataset.open); }
      });
    }
  };

  /* ================= PRODUCTS ================= */
  var SP = { q: '', cat: '', vis: '' };
  VIEWS.products = {
    title: 'Products',
    render: function () {
      return '<div class="tbar">' + search('Search products or SKU', SP.q) +
        '<select id="fcat" aria-label="Category"><option value="">All categories</option>' + TF.CATS.map(function (c) { return '<option value="' + c.id + '"' + (SP.cat === c.id ? ' selected' : '') + '>' + c.name + '</option>'; }).join('') + '</select>' +
        '<select id="fvis" aria-label="Visibility"><option value="">All visibility</option><option value="1"' + (SP.vis === '1' ? ' selected' : '') + '>Visible in store</option><option value="0"' + (SP.vis === '0' ? ' selected' : '') + '>Hidden</option></select>' +
        '<div class="sp"><button class="btn ghost sm" id="exp">' + icon('download', 16) + 'Export CSV</button><button class="btn sm" id="add">' + icon('plus', 16) + 'Add product</button></div></div>' +
        '<div class="card"><div class="tbl-wrap" id="host"></div></div><p class="muted" style="font-size:.85rem;margin-top:12px">Tip: edit a price right in the table and press Enter or click away to save it.</p>';
    },
    list: function () {
      var q = SP.q.trim().toLowerCase();
      return TF.products.all().filter(function (p) {
        return (!SP.cat || p.cat === SP.cat) && (!SP.vis || (SP.vis === '1') === (p.active !== false)) && (!q || (p.name + ' ' + p.sku + ' ' + p.brand).toLowerCase().indexOf(q) > -1);
      });
    },
    draw: function () {
      var l = VIEWS.products.list();
      $('#host').innerHTML = '<table class="tbl"><thead><tr><th>Product</th><th>Category</th><th>Price (₱)</th><th>Stock</th><th>Visible</th><th></th></tr></thead><tbody>' +
        (l.length ? l.map(function (p) {
          var s = stockState(p);
          return '<tr data-id="' + p.id + '"><td><div class="prod">' + UI.img(p.imgs[0], p.name) + '<span><b>' + esc(p.name) + '</b><small>' + esc(p.sku) + ' · ' + esc(p.brand) + '</small></span></div></td><td>' + esc(TF.catName(p.cat)) + '</td>' +
            '<td><input class="mini-in" type="number" min="1" step="1" value="' + p.price + '" data-price aria-label="Price for ' + esc(p.name) + '">' + (p.old > p.price ? '<small class="muted" style="display:block">was ' + money(p.old) + '</small>' : '') + '</td>' +
            '<td>' + pill(s, STOCK_LABEL[s]) + ' <small class="muted">' + p.stock + '</small></td>' +
            '<td><label class="switch"><input type="checkbox" data-vis ' + (p.active !== false ? 'checked' : '') + ' aria-label="Visible in store: ' + esc(p.name) + '"><span></span></label></td>' +
            '<td><div class="acts"><button class="ib" data-edit aria-label="Edit ' + esc(p.name) + '">' + icon('edit', 18) + '</button><button class="ib del" data-del aria-label="Delete ' + esc(p.name) + '">' + icon('trash', 18) + '</button></div></td></tr>';
        }).join('') : '<tr class="empty-row"><td colspan="6">No products match. Clear the filters or add a new product.</td></tr>') + '</tbody></table>';
    },
    bind: function (v) {
      var t; $('#q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { SP.q = e.target.value; VIEWS.products.draw(); }, 150); });
      $('#fcat').addEventListener('change', function (e) { SP.cat = e.target.value; VIEWS.products.draw(); });
      $('#fvis').addEventListener('change', function (e) { SP.vis = e.target.value; VIEWS.products.draw(); });
      $('#add').addEventListener('click', function () { productForm(); });
      $('#exp').addEventListener('click', function () {
        csv('techfix-products.csv', [['ID', 'SKU', 'Name', 'Brand', 'Category', 'Price', 'Old price', 'Stock', 'Visible', 'Units sold']].concat(VIEWS.products.list().map(function (p) { return [p.id, p.sku, p.name, p.brand, TF.catName(p.cat), p.price, p.old, p.stock, p.active !== false ? 'Yes' : 'No', p.sold]; })));
      });
      var host = $('#host');
      host.addEventListener('click', function (e) {
        var tr = e.target.closest('tr[data-id]'); if (!tr) return; var id = +tr.dataset.id, p = TF.products.get(id);
        if (e.target.closest('[data-edit]')) productForm(id);
        if (e.target.closest('[data-del]') && confirm('Delete "' + p.name + '" permanently? Past orders keep their own copy of the item.')) { TF.products.remove(id); UI.toast('Product deleted.', 'info'); refresh(); }
      });
      host.addEventListener('change', function (e) {
        var tr = e.target.closest('tr[data-id]'); if (!tr) return; var id = +tr.dataset.id, p = TF.products.get(id);
        if (e.target.matches('[data-price]')) {
          var v = Math.round(+e.target.value);
          if (!(v >= 1)) { UI.toast('Price must be at least ₱1.', 'error'); e.target.value = p.price; return; }
          TF.products.setPrice(id, v); UI.toast('<b>' + esc(p.name) + '</b> is now ' + money(v) + '.'); VIEWS.products.draw();
        }
        if (e.target.matches('[data-vis]')) { TF.products.save({ id: id, active: e.target.checked }); UI.toast(esc(p.name) + (e.target.checked ? ' is visible in the store.' : ' is hidden from the store.'), 'info'); }
      });
    }
  };
  function productForm(id) {
    var p = id ? TF.products.get(id) : null, isNew = !p;
    p = p || { name: '', brand: 'TechFix', cat: 'cases', price: '', old: '', stock: 20, badge: '', imgs: [], compat: ['Universal'], desc: '', features: [], specs: { Warranty: '6 months' }, active: true };
    var d = UI.dialog('<div class="dlg-head"><h2>' + (isNew ? 'Add product' : 'Edit product') + '</h2><p class="muted">' + (isNew ? 'It appears in the shop as soon as you save.' : esc(p.sku)) + '</p></div>' +
      '<form class="form-pad" id="pf" novalidate>' +
      '<div class="row2"><div class="field"><label for="pName">Product name</label><input id="pName" required minlength="3" maxlength="70" data-label="Product name" value="' + esc(p.name) + '"></div><div class="field"><label for="pBrand">Brand</label><input id="pBrand" required data-label="Brand" value="' + esc(p.brand) + '"></div></div>' +
      '<div class="row3"><div class="field"><label for="pCat">Category</label><select id="pCat">' + TF.CATS.map(function (c) { return '<option value="' + c.id + '"' + (p.cat === c.id ? ' selected' : '') + '>' + c.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="pPrice">Price (₱)</label><input id="pPrice" type="number" min="1" step="1" required data-label="Price" value="' + p.price + '"></div>' +
      '<div class="field"><label for="pOld">Old price (₱)</label><input id="pOld" type="number" min="0" step="1" data-label="Old price" value="' + (p.old || '') + '" placeholder="Optional, shows a discount"></div></div>' +
      '<div class="row3"><div class="field"><label for="pStock">Stock</label><input id="pStock" type="number" min="0" step="1" required data-label="Stock" value="' + p.stock + '"></div>' +
      '<div class="field"><label for="pBadge">Badge</label><input id="pBadge" maxlength="14" data-label="Badge" value="' + esc(p.badge) + '" placeholder="New, Hot, Sale"></div>' +
      '<div class="field"><label for="pWar">Warranty</label><input id="pWar" data-label="Warranty" value="' + esc((p.specs && p.specs.Warranty) || '6 months') + '"></div></div>' +
      '<div class="field"><label for="pImgs">Image URLs (one per line)</label><div class="flex" style="align-items:start;flex-wrap:nowrap"><textarea id="pImgs" required data-label="Image URL" style="min-height:92px" placeholder="https://images.unsplash.com/photo-...">' + esc(p.imgs.join('\n')) + '</textarea><img class="thumbprev" id="pPrev" alt="Preview" src="' + esc(p.imgs[0] || '') + '" onerror="TF.imgFail(this)"></div><span class="hint">Use direct image links that start with https://. The first one is the main photo.</span></div>' +
      '<div class="field"><span class="label">Works with</span><div class="checks" id="pCompat">' + TF.BRANDS.map(function (b) { return '<label class="check"><input type="checkbox" value="' + b + '"' + (p.compat.indexOf(b) > -1 ? ' checked' : '') + '>' + b + '</label>'; }).join('') + '</div><div class="err" id="compatErr" style="display:block"></div></div>' +
      '<div class="field"><label for="pDesc">Description</label><textarea id="pDesc" required minlength="10" maxlength="400" data-label="Description" style="min-height:90px">' + esc(p.desc) + '</textarea></div>' +
      '<div class="field"><label for="pFeat">Key features (one per line)</label><textarea id="pFeat" style="min-height:90px">' + esc(p.features.join('\n')) + '</textarea></div>' +
      '<label class="check" style="margin-bottom:20px"><input type="checkbox" id="pActive"' + (p.active !== false ? ' checked' : '') + '>Visible in the store</label>' +
      '<div class="flex" style="justify-content:flex-end"><button type="button" class="btn ghost" data-close>Cancel</button><button class="btn" type="submit">' + (isNew ? 'Add product' : 'Save changes') + '</button></div></form>');
    var f = $('#pf', d);
    function urls() { return $('#pImgs', d).value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }
    function custom(el) {
      if (el.id === 'pOld' && el.value && +el.value <= +$('#pPrice', d).value) return 'Old price must be higher than the current price, or leave it empty.';
      if (el.id === 'pImgs') { var bad = urls().filter(function (u) { return !/^https?:\/\/\S+$/i.test(u); }); if (!urls().length) return 'Add at least one image URL.'; if (bad.length) return 'Every line must be a full link starting with http:// or https://.'; }
      return '';
    }
    UI.live(f, custom);
    $('#pImgs', d).addEventListener('input', function () { var u = urls()[0]; if (u) $('#pPrev', d).src = u; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = UI.validateForm(f, custom), compat = $$('#pCompat input:checked', d).map(function (c) { return c.value; });
      $('#compatErr', d).textContent = compat.length ? '' : 'Pick at least one phone brand, or choose Universal.'; if (!compat.length) ok = false;
      if (!ok) return;
      var specs = Object.assign({}, p.specs, { Warranty: $('#pWar', d).value.trim() || '6 months' });
      var data = { name: $('#pName', d).value.trim(), brand: $('#pBrand', d).value.trim(), cat: $('#pCat', d).value, price: Math.round(+$('#pPrice', d).value), old: Math.round(+$('#pOld', d).value) || 0, stock: Math.floor(+$('#pStock', d).value), badge: $('#pBadge', d).value.trim(), imgs: urls(), compat: compat, desc: $('#pDesc', d).value.trim(), features: $('#pFeat', d).value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean), specs: specs, active: $('#pActive', d).checked };
      if (!isNew) data.id = p.id;
      TF.products.save(data); d.close(); UI.toast(isNew ? '<b>' + esc(data.name) + '</b> added to the store.' : 'Product saved.'); refresh();
    });
    $('#pName', d).focus();
  }

  /* ================= INVENTORY ================= */
  var SI = { q: '', f: 'all' };
  VIEWS.inventory = {
    title: 'Inventory',
    render: function () { return '<div class="kpis" id="invSum"></div><div class="tbar">' + search('Search by name or SKU', SI.q) + '<span id="invSeg"></span><div class="sp"><button class="btn ghost sm" id="exp">' + icon('download', 16) + 'Export CSV</button></div></div><div class="card"><div class="tbl-wrap" id="host"></div></div>'; },
    list: function () {
      var q = SI.q.trim().toLowerCase();
      return TF.products.all().filter(function (p) { return (SI.f === 'all' || stockState(p) === SI.f) && (!q || (p.name + ' ' + p.sku).toLowerCase().indexOf(q) > -1); });
    },
    draw: function () {
      var all = TF.products.all(), cnt = function (s) { return all.filter(function (p) { return stockState(p) === s; }).length; };
      $('#invSum').innerHTML = '<div class="card kpi"><span class="ic">' + icon('box', 20) + '</span><span>Units in stock</span><b>' + sum(all, function (p) { return p.stock; }).toLocaleString('en-PH') + '</b><small>' + all.length + ' products</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('card', 20) + '</span><span>Stock value</span><b>' + money(sum(all, function (p) { return p.stock * p.price; })) + '</b><small>At current selling prices</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('alert', 20) + '</span><span>Low stock</span><b>' + cnt('low') + '</b><small>' + low() + ' units or fewer</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('x', 20) + '</span><span>Sold out</span><b>' + cnt('out') + '</b><small>Hidden from add to cart</small></div>';
      $('#invSeg').innerHTML = seg([['all', 'All', all.length], ['instock', 'In stock', cnt('instock')], ['low', 'Low', cnt('low')], ['out', 'Sold out', cnt('out')]], SI.f);
      var l = VIEWS.inventory.list();
      $('#host').innerHTML = '<table class="tbl"><thead><tr><th>Product</th><th>Level</th><th>Status</th><th>Adjust stock</th><th></th></tr></thead><tbody>' +
        (l.length ? l.map(function (p) {
          var s = stockState(p), pct = Math.min(100, Math.round(p.stock / (low() * 4) * 100)), col = s === 'out' ? 'var(--bad)' : s === 'low' ? 'var(--warn)' : 'var(--ok)';
          return '<tr data-id="' + p.id + '"><td><div class="prod">' + UI.img(p.imgs[0], p.name) + '<span><b>' + esc(p.name) + '</b><small>' + esc(p.sku) + '</small></span></div></td>' +
            '<td><div class="sbar"><i style="width:' + pct + '%;background:' + col + '"></i></div><b>' + p.stock + '</b> <small class="muted">units</small></td><td>' + pill(s, STOCK_LABEL[s]) + '</td>' +
            '<td><div class="stepper"><button data-adj="-10" aria-label="Remove 10">-10</button><button data-adj="-1" aria-label="Remove 1">-1</button><input type="number" min="0" step="1" value="' + p.stock + '" data-set aria-label="Stock for ' + esc(p.name) + '"><button data-adj="1" aria-label="Add 1">+1</button><button data-adj="10" aria-label="Add 10">+10</button></div></td>' +
            '<td class="num"><button class="btn sm' + (s === 'instock' ? ' ghost' : '') + '" data-adj="25">Restock +25</button></td></tr>';
        }).join('') : '<tr class="empty-row"><td colspan="5">Nothing in this view.</td></tr>') + '</tbody></table>';
    },
    bind: function () {
      var t; $('#q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { SI.q = e.target.value; VIEWS.inventory.draw(); }, 150); });
      $('#invSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { SI.f = b.dataset.f; VIEWS.inventory.draw(); } });
      $('#exp').addEventListener('click', function () { csv('techfix-inventory.csv', [['SKU', 'Name', 'Category', 'Stock', 'Status', 'Price', 'Stock value']].concat(VIEWS.inventory.list().map(function (p) { return [p.sku, p.name, TF.catName(p.cat), p.stock, STOCK_LABEL[stockState(p)], p.price, p.stock * p.price]; }))); });
      var host = $('#host');
      host.addEventListener('click', function (e) {
        var b = e.target.closest('[data-adj]'); if (!b) return; var id = +b.closest('tr').dataset.id;
        TF.products.adjust(id, +b.dataset.adj); refresh();
      });
      host.addEventListener('change', function (e) {
        if (!e.target.matches('[data-set]')) return; var v = +e.target.value, id = +e.target.closest('tr').dataset.id;
        if (!(v >= 0) || v !== Math.floor(v)) { UI.toast('Stock must be a whole number, 0 or more.', 'error'); refresh(); return; }
        TF.products.setStock(id, v); UI.toast('Stock updated to ' + v + '.'); refresh();
      });
    }
  };

  /* ================= ORDERS ================= */
  var SO = { q: '', f: 'all' };
  VIEWS.orders = {
    title: 'Orders',
    render: function () { return '<div class="tbar">' + search('Search order no. or customer', SO.q) + '<span id="ordSeg"></span><div class="sp"><button class="btn ghost sm" id="exp">' + icon('download', 16) + 'Export CSV</button></div></div><div class="card"><div class="tbl-wrap" id="host"></div></div>'; },
    list: function () { var q = SO.q.trim().toLowerCase(); return TF.orders.all().filter(function (o) { return (SO.f === 'all' || o.status === SO.f) && (!q || (o.id + ' ' + o.customer.name + ' ' + o.customer.email).toLowerCase().indexOf(q) > -1); }); },
    draw: function () {
      var all = TF.orders.all();
      $('#ordSeg').innerHTML = seg([['all', 'All', all.length]].concat(TF.STATUS.map(function (s) { return [s, cap(s), all.filter(function (o) { return o.status === s; }).length]; })), SO.f);
      var l = VIEWS.orders.list();
      $('#host').innerHTML = '<table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th class="num">Total</th><th>Payment</th><th>Status</th><th></th></tr></thead><tbody>' +
        (l.length ? l.map(function (o) {
          return '<tr data-id="' + o.id + '"><td><b>' + o.id + '</b><br><small class="muted">' + TF.fmtDate(o.created, true) + '</small></td><td>' + esc(o.customer.name) + '<br><small class="muted">' + esc(o.ship.city) + '</small></td><td>' + sum(o.items, function (i) { return i.qty; }) + '</td><td class="num"><b>' + money(o.total) + '</b></td>' +
            '<td>' + pill(o.payment.status) + '<br><small class="muted">' + TF.PAY[o.payment.method] + '</small></td>' +
            '<td><select class="mini-in" data-status aria-label="Status for ' + o.id + '">' + TF.STATUS.map(function (s) { return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + cap(s) + '</option>'; }).join('') + '</select></td>' +
            '<td class="num"><button class="btn sm ghost" data-view>View</button></td></tr>';
        }).join('') : '<tr class="empty-row"><td colspan="7">No orders match.</td></tr>') + '</tbody></table>';
    },
    bind: function () {
      var t; $('#q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { SO.q = e.target.value; VIEWS.orders.draw(); }, 150); });
      $('#ordSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { SO.f = b.dataset.f; VIEWS.orders.draw(); } });
      $('#exp').addEventListener('click', function () { csv('techfix-orders.csv', [['Order', 'Date', 'Customer', 'Email', 'City', 'Items', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Payment method', 'Payment status', 'Status']].concat(VIEWS.orders.list().map(function (o) { return [o.id, o.created, o.customer.name, o.customer.email, o.ship.city, sum(o.items, function (i) { return i.qty; }), o.subtotal, o.discount, o.shipping, o.total, TF.PAY[o.payment.method], o.payment.status, o.status]; }))); });
      var host = $('#host');
      host.addEventListener('click', function (e) { if (e.target.closest('[data-view]')) orderDialog(e.target.closest('tr').dataset.id); });
      host.addEventListener('change', function (e) {
        if (!e.target.matches('[data-status]')) return; var id = e.target.closest('tr').dataset.id;
        if (e.target.value === 'cancelled' && !confirm('Cancel order ' + id + '? Stock is returned and any payment is marked refunded.')) { refresh(); return; }
        TF.orders.setStatus(id, e.target.value); UI.toast(id + ' is now ' + e.target.value + '.'); refresh();
      });
    }
  };
  function orderDialog(id) {
    var d = UI.dialog('', '');
    function paint() {
      var o = TF.orders.get(id); if (!o) { d.close(); return; }
      d.innerHTML = '<button class="icon-btn dlg-x" aria-label="Close" data-close>' + icon('x') + '</button>' +
        '<div class="dlg-head"><h2>' + o.id + '</h2><p class="muted">Placed ' + TF.fmtDate(o.created, true) + '</p></div>' +
        '<div class="drawer-sec"><h3>Items</h3>' + o.items.map(function (it) { return '<div class="mini">' + UI.img(it.img, it.name) + '<span><b>' + esc(it.name) + '</b><small>' + it.qty + ' × ' + money(it.price) + '</small></span><span>' + money(it.qty * it.price) + '</span></div>'; }).join('') +
        '<dl class="kv" style="margin-top:12px;border-top:1px dashed var(--line);padding-top:12px"><dt>Subtotal</dt><dd>' + money(o.subtotal) + '</dd>' + (o.discount ? '<dt>Discount (' + esc(o.coupon) + ')</dt><dd>-' + money(o.discount) + '</dd>' : '') + '<dt>Shipping</dt><dd>' + (o.shipping ? money(o.shipping) : 'Free') + ' (' + esc((TF.SHIP[o.shipMethod] || TF.SHIP.standard).name) + ')</dd><dt><b>Total</b></dt><dd><b>' + money(o.total) + '</b></dd></dl></div>' +
        '<div class="drawer-sec"><div class="row2"><div><h3>Customer</h3><dl class="kv"><dt>Name</dt><dd>' + esc(o.customer.name) + '</dd><dt>Email</dt><dd>' + esc(o.customer.email) + '</dd><dt>Phone</dt><dd>' + esc(o.customer.phone) + '</dd></dl></div><div><h3>Ship to</h3><p style="margin:0">' + esc(o.ship.address) + '<br>' + esc(o.ship.city) + ', ' + esc(o.ship.province) + ' ' + esc(o.ship.zip) + '</p>' + (o.notes ? '<p class="muted" style="margin:8px 0 0">Note: ' + esc(o.notes) + '</p>' : '') + '</div></div></div>' +
        '<div class="drawer-sec"><div class="row2"><div class="field" style="margin:0"><label for="dStatus">Order status</label><select id="dStatus">' + TF.STATUS.map(function (s) { return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + cap(s) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field" style="margin:0"><label for="dPay">Payment (' + TF.PAY[o.payment.method] + ', ' + esc(o.payment.ref) + ')</label><select id="dPay">' + ['pending', 'paid', 'refunded', 'failed'].map(function (s) { return '<option value="' + s + '"' + (o.payment.status === s ? ' selected' : '') + '>' + cap(s) + '</option>'; }).join('') + '</select></div></div></div>' +
        '<div class="drawer-sec"><h3>History</h3><ul class="hist">' + (o.history || []).slice().reverse().map(function (h) { return '<li>' + pill(h.status) + '<span>' + TF.fmtDate(h.at, true) + '</span></li>'; }).join('') + '</ul></div>' +
        '<div class="drawer-sec flex" style="justify-content:flex-end"><button class="btn ghost" id="inv">' + icon('printer', 16) + 'Print invoice</button><button class="btn" data-close>Done</button></div>';
      $('#dStatus', d).addEventListener('change', function (e) {
        if (e.target.value === 'cancelled' && !confirm('Cancel this order? Stock is returned and any payment is marked refunded.')) { paint(); return; }
        TF.orders.setStatus(id, e.target.value); UI.toast('Order marked ' + e.target.value + '.'); paint(); refresh();
      });
      $('#dPay', d).addEventListener('change', function (e) { TF.orders.setPayment(id, e.target.value); UI.toast('Payment marked ' + e.target.value + '.'); paint(); refresh(); });
      $('#inv', d).addEventListener('click', function () { invoice(TF.orders.get(id)); });
      d.scrollTop = 0;
    }
    paint();
  }
  function invoice(o) {
    var w = window.open('', '_blank'); if (!w) { UI.toast('Allow pop-ups to print the invoice.', 'warn'); return; }
    w.document.write('<!doctype html><title>Invoice ' + o.id + '</title><style>body{font:14px/1.5 Arial,sans-serif;max-width:720px;margin:30px auto;color:#111}h1{margin:0}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{padding:8px;border-bottom:1px solid #ddd;text-align:left}td:last-child,th:last-child{text-align:right}.r{text-align:right}</style>' +
      '<h1>TechFix Mobile Accessories</h1><p>45 Rizal Avenue, Sta. Cruz, Manila<br>support@techfix.ph</p><h2>Invoice ' + o.id + '</h2><p>Date: ' + TF.fmtDate(o.created, true) + '<br>Bill to: ' + esc(o.customer.name) + '<br>' + esc(o.ship.address) + ', ' + esc(o.ship.city) + ', ' + esc(o.ship.province) + ' ' + esc(o.ship.zip) + '</p>' +
      '<table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>' + o.items.map(function (i) { return '<tr><td>' + esc(i.name) + '</td><td>' + i.qty + '</td><td>' + money(i.price) + '</td><td>' + money(i.qty * i.price) + '</td></tr>'; }).join('') + '</table>' +
      '<p class="r">Subtotal: ' + money(o.subtotal) + '<br>' + (o.discount ? 'Discount: -' + money(o.discount) + '<br>' : '') + 'Shipping: ' + (o.shipping ? money(o.shipping) : 'Free') + '<br><b>Total: ' + money(o.total) + '</b></p><p>Payment: ' + TF.PAY[o.payment.method] + ' (' + o.payment.status + ')</p><p>Thank you for shopping at TechFix!</p><script>onload=function(){print()}<\/script>');
    w.document.close();
  }

  /* ================= CUSTOMERS / ACCOUNTS ================= */
  var SC = { q: '' };
  VIEWS.customers = {
    title: 'Accounts',
    render: function () { return '<div class="tbar">' + search('Search name, username or email', SC.q) + '<div class="sp"><button class="btn sm" id="add">' + icon('plus', 16) + 'Add account</button></div></div><div class="card"><div class="tbl-wrap" id="host"></div></div>'; },
    draw: function () {
      var q = SC.q.trim().toLowerCase(), orders = TF.orders.all();
      var l = TF.users.all().filter(function (u) { return !q || (u.fullName + ' ' + u.username + ' ' + u.email).toLowerCase().indexOf(q) > -1; });
      $('#host').innerHTML = '<table class="tbl"><thead><tr><th>Account</th><th>Username</th><th>Role</th><th>Status</th><th class="num">Orders</th><th class="num">Spent</th><th>Joined</th><th></th></tr></thead><tbody>' +
        (l.length ? l.map(function (u) {
          var mine = TF.orders.sales(orders.filter(function (o) { return o.userId === u.id; })), self = u.id === me.id;
          return '<tr data-id="' + u.id + '"><td><div class="prod"><span class="avatar" style="width:38px;height:38px;cursor:default;flex:none">' + esc(u.fullName.charAt(0).toUpperCase()) + '</span><span><b>' + esc(u.fullName) + (self ? ' (you)' : '') + '</b><small>' + esc(u.email) + '</small></span></div></td><td>' + esc(u.username) + '</td><td>' + pill(u.role === 'admin' ? 'admin' : 'active', cap(u.role)) + '</td><td>' + pill(u.status) + '</td>' +
            '<td class="num">' + mine.length + '</td><td class="num">' + money(sum(mine, function (o) { return o.total; })) + '</td><td>' + TF.fmtDate(u.created) + '</td>' +
            '<td><div class="acts"><button class="btn sm ghost" data-reset title="Reset password to Demo@123">Reset password</button>' + (self ? '' : '<button class="btn sm ghost" data-role>' + (u.role === 'admin' ? 'Make customer' : 'Make admin') + '</button><button class="btn sm ghost" data-toggle>' + (u.status === 'active' ? 'Suspend' : 'Activate') + '</button><button class="ib del" data-del aria-label="Delete ' + esc(u.fullName) + '">' + icon('trash', 18) + '</button>') + '</div></td></tr>';
        }).join('') : '<tr class="empty-row"><td colspan="8">No accounts match.</td></tr>') + '</tbody></table>';
    },
    bind: function () {
      var t; $('#q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { SC.q = e.target.value; VIEWS.customers.draw(); }, 150); });
      $('#add').addEventListener('click', accountForm);
      $('#host').addEventListener('click', function (e) {
        var tr = e.target.closest('tr[data-id]'); if (!tr) return; var u = TF.users.get(tr.dataset.id);
        if (e.target.closest('[data-reset]') && confirm('Reset the password for ' + u.fullName + ' to "Demo@123"?')) { TF.users.update(u.id, { password: 'Demo@123' }); UI.toast('Password reset to Demo@123.'); }
        if (e.target.closest('[data-toggle]')) { var next = u.status === 'active' ? 'suspended' : 'active'; if (confirm((next === 'suspended' ? 'Suspend ' : 'Reactivate ') + u.fullName + '?')) { TF.users.update(u.id, { status: next }); UI.toast(u.fullName + ' is now ' + next + '.', next === 'active' ? 'success' : 'warn'); refresh(); } }
        if (e.target.closest('[data-role]')) { var r = u.role === 'admin' ? 'customer' : 'admin'; if (confirm('Change ' + u.fullName + ' to ' + r + '?')) { TF.users.update(u.id, { role: r }); UI.toast('Role changed to ' + r + '.'); refresh(); } }
        if (e.target.closest('[data-del]') && confirm('Delete the account for ' + u.fullName + '? This cannot be undone.')) { TF.users.remove(u.id); UI.toast('Account deleted.', 'info'); refresh(); }
      });
    }
  };
  function accountForm() {
    var d = UI.dialog('<div class="dlg-head"><h2>Add account</h2><p class="muted">Create a customer or another admin.</p></div><form class="form-pad" id="af" novalidate>' +
      '<div class="field"><label for="aName">Full name</label><input id="aName" required minlength="3" data-label="Full name"></div>' +
      '<div class="row2"><div class="field"><label for="aUser">Username</label><input id="aUser" required pattern="[A-Za-z0-9_]{4,20}" data-label="Username" data-pattern-msg="Use 4 to 20 letters, numbers or underscores."></div><div class="field"><label for="aMail">Email</label><input id="aMail" type="email" required data-label="Email"></div></div>' +
      '<div class="row2"><div class="field"><label for="aPw">Temporary password</label><input id="aPw" type="text" required minlength="8" data-label="Password" value="Welcome@123"></div><div class="field"><label for="aRole">Role</label><select id="aRole"><option value="customer">Customer</option><option value="admin">Admin</option></select></div></div>' +
      '<div class="flex" style="justify-content:flex-end"><button type="button" class="btn ghost" data-close>Cancel</button><button class="btn" type="submit">Create account</button></div></form>', 'narrow');
    var f = $('#af', d);
    function custom(el) {
      if (el.id === 'aMail' && TF.users.byEmail(el.value)) return 'That email already has an account.';
      if (el.id === 'aUser' && TF.users.byUsername(el.value)) return 'That username is taken.';
      if (el.id === 'aPw' && !(/[A-Za-z]/.test(el.value) && /\d/.test(el.value))) return 'Needs at least one letter and one number.';
      return '';
    }
    UI.live(f, custom);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!UI.validateForm(f, custom)) return;
      TF.users.create({ fullName: $('#aName', d).value.trim(), username: $('#aUser', d).value.trim(), email: $('#aMail', d).value.trim(), password: $('#aPw', d).value, role: $('#aRole', d).value, phone: '', address: '', city: '', province: '', zip: '' });
      d.close(); UI.toast('Account created.'); refresh();
    });
  }

  /* ================= PAYMENTS ================= */
  var SPay = { q: '', f: 'all' };
  VIEWS.payments = {
    title: 'Payments',
    render: function () {
      var os = TF.orders.all(), by = function (s) { return sum(os.filter(function (o) { return o.payment.status === s; }), function (o) { return o.total; }); };
      var paid = os.filter(function (o) { return o.payment.status === 'paid'; });
      var rows = Object.keys(TF.PAY).map(function (k) { return { l: TF.PAY[k], v: sum(paid.filter(function (o) { return o.payment.method === k; }), function (o) { return o.total; }) }; }).sort(function (a, b) { return b.v - a.v; });
      var pendingLive = sum(os.filter(function (o) { return o.payment.status === 'pending' && o.status !== 'cancelled'; }), function (o) { return o.total; });
      return '<div class="kpis"><div class="card kpi"><span class="ic">' + icon('check', 20) + '</span><span>Collected</span><b>' + money(by('paid')) + '</b><small>' + paid.length + ' paid orders</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('clock', 20) + '</span><span>Awaiting payment</span><b>' + money(pendingLive) + '</b><small>Mostly Cash on Delivery</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('refresh', 20) + '</span><span>Refunded</span><b>' + money(by('refunded')) + '</b><small>From cancelled orders</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('x', 20) + '</span><span>Failed</span><b>' + money(by('failed')) + '</b><small>Unpaid cancellations</small></div></div>' +
        '<div class="card pnl" style="margin-bottom:18px"><h2>Collected by payment method</h2><p class="sub">Paid orders only</p>' + hbars(rows, money) + '</div>' +
        '<div class="tbar">' + search('Search reference, order or customer', SPay.q) + '<span id="paySeg"></span><div class="sp"><button class="btn ghost sm" id="exp">' + icon('download', 16) + 'Export CSV</button></div></div><div class="card"><div class="tbl-wrap" id="host"></div></div>';
    },
    list: function () { var q = SPay.q.trim().toLowerCase(); return TF.orders.all().filter(function (o) { return (SPay.f === 'all' || o.payment.status === SPay.f) && (!q || (o.payment.ref + ' ' + o.id + ' ' + o.customer.name).toLowerCase().indexOf(q) > -1); }); },
    draw: function () {
      var all = TF.orders.all();
      $('#paySeg').innerHTML = seg([['all', 'All', all.length]].concat(['paid', 'pending', 'refunded', 'failed'].map(function (s) { return [s, cap(s), all.filter(function (o) { return o.payment.status === s; }).length]; })), SPay.f);
      var l = VIEWS.payments.list();
      $('#host').innerHTML = '<table class="tbl"><thead><tr><th>Reference</th><th>Order</th><th>Customer</th><th>Method</th><th class="num">Amount</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>' +
        (l.length ? l.map(function (o) {
          var s = o.payment.status, cancelled = o.status === 'cancelled';
          return '<tr data-id="' + o.id + '"><td><b>' + esc(o.payment.ref) + '</b></td><td><a class="link" href="#payments" data-open>' + o.id + '</a></td><td>' + esc(o.customer.name) + '</td><td>' + TF.PAY[o.payment.method] + '</td><td class="num"><b>' + money(o.total) + '</b></td><td>' + pill(s) + '</td><td>' + TF.fmtDate(o.payment.paidAt || o.created) + '</td>' +
            '<td class="num">' + ((s === 'pending' || s === 'failed') && !cancelled ? '<button class="btn sm" data-paid>Mark paid</button>' : s === 'paid' ? '<button class="btn sm ghost" data-refund>Refund</button>' : '') + '</td></tr>';
        }).join('') : '<tr class="empty-row"><td colspan="8">No payments match.</td></tr>') + '</tbody></table>';
    },
    bind: function (v) {
      var t; $('#q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { SPay.q = e.target.value; VIEWS.payments.draw(); }, 150); });
      $('#paySeg').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { SPay.f = b.dataset.f; VIEWS.payments.draw(); } });
      $('#exp').addEventListener('click', function () { csv('techfix-payments.csv', [['Reference', 'Order', 'Customer', 'Method', 'Amount', 'Status', 'Date']].concat(VIEWS.payments.list().map(function (o) { return [o.payment.ref, o.id, o.customer.name, TF.PAY[o.payment.method], o.total, o.payment.status, o.payment.paidAt || o.created]; }))); });
      $('#host').addEventListener('click', function (e) {
        var tr = e.target.closest('tr[data-id]'); if (!tr) return; var id = tr.dataset.id;
        if (e.target.closest('[data-open]')) { e.preventDefault(); orderDialog(id); }
        if (e.target.closest('[data-paid]')) { TF.orders.setPayment(id, 'paid'); UI.toast('Payment for ' + id + ' marked paid.'); route(); }
        if (e.target.closest('[data-refund]') && confirm('Refund payment for ' + id + '?')) { TF.orders.setPayment(id, 'refunded'); UI.toast('Payment refunded.', 'info'); route(); }
      });
    }
  };

  /* ================= REPORTS ================= */
  var SR = { days: 30 };
  function reportData() {
    var all = TF.orders.all(), cut = SR.days ? Date.now() - SR.days * 864e5 : 0;
    var inR = all.filter(function (o) { return new Date(o.created).getTime() >= cut; }), sales = TF.orders.sales(inR);
    var rev = sum(sales, function (o) { return o.total; }), units = sum(sales, function (o) { return sum(o.items, function (i) { return i.qty; }); });
    var cat = {}, pay = {};
    sales.forEach(function (o) { o.items.forEach(function (i) { var n = TF.catName(i.cat); cat[n] = (cat[n] || 0) + i.price * i.qty; }); var m = TF.PAY[o.payment.method]; pay[m] = (pay[m] || 0) + o.total; });
    var toRows = function (m) { return Object.keys(m).map(function (k) { return { l: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; }); };
    return { all: inR, sales: sales, rev: rev, units: units, aov: sales.length ? rev / sales.length : 0, cancelled: inR.length - sales.length, cat: toRows(cat), pay: toRows(pay), top: topProducts(inR, 8), days: SR.days || 30 };
  }
  VIEWS.reports = {
    title: 'Sales reports',
    render: function () {
      var r = reportData(), d = daily(r.days, r.all), label = SR.days ? 'Last ' + SR.days + ' days' : 'All time (30 days of data)';
      return '<div class="rep-head"><h2>TechFix sales report</h2><p>' + label + ', generated ' + TF.fmtDate(new Date().toISOString(), true) + '</p></div>' +
        '<div class="tbar no-print"><div class="seg" role="group" id="rangeSeg">' + [[7, 'Last 7 days'], [14, 'Last 14 days'], [30, 'Last 30 days'], [0, 'All time']].map(function (x) { return '<button data-days="' + x[0] + '" class="' + (SR.days === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="sp"><button class="btn ghost sm" id="exp">' + icon('download', 16) + 'Export CSV</button><button class="btn sm" id="print">' + icon('printer', 16) + 'Print report</button></div></div>' +
        '<div class="kpis"><div class="card kpi"><span class="ic">' + icon('card', 20) + '</span><span>Net sales</span><b>' + money(r.rev) + '</b><small>' + label + '</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('cart', 20) + '</span><span>Orders</span><b>' + r.sales.length + '</b><small>' + r.cancelled + ' cancelled</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('box', 20) + '</span><span>Units sold</span><b>' + r.units + '</b><small>Across all categories</small></div>' +
        '<div class="card kpi"><span class="ic">' + icon('chart', 20) + '</span><span>Average order</span><b>' + money(r.aov) + '</b><small>Per completed order</small></div></div>' +
        '<div class="card pnl" style="margin-bottom:18px"><h2>Daily sales</h2><p class="sub">Net of cancelled orders</p>' + lineChart(d.vals, d.labels) + '</div>' +
        '<div class="dgrid even"><div class="card pnl"><h2>Sales by category</h2><p class="sub">Revenue from items sold</p>' + (r.cat.length ? hbars(r.cat, money) : '<p class="muted">No sales in this period.</p>') + '</div>' +
        '<div class="card pnl"><h2>Sales by payment method</h2><p class="sub">Order totals</p>' + (r.pay.length ? hbars(r.pay, money) : '<p class="muted">No sales in this period.</p>') + '</div></div>' +
        '<div class="card pnl"><h2>Top products</h2><p class="sub">Ranked by units sold</p><div class="tbl-wrap"><table class="tbl" style="min-width:420px"><thead><tr><th>#</th><th>Product</th><th class="num">Units</th><th class="num">Revenue</th></tr></thead><tbody>' +
        (r.top.length ? r.top.map(function (t, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(t.l) + '</td><td class="num">' + t.v + '</td><td class="num">' + money(t.rev) + '</td></tr>'; }).join('') : '<tr class="empty-row"><td colspan="4">No sales in this period.</td></tr>') + '</tbody></table></div></div>';
    },
    bind: function () {
      $('#rangeSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-days]'); if (b) { SR.days = +b.dataset.days; route(); } });
      $('#print').addEventListener('click', function () { window.print(); });
      $('#exp').addEventListener('click', function () {
        var r = reportData();
        csv('techfix-sales-report.csv', [['Order', 'Date', 'Customer', 'Payment', 'Status', 'Subtotal', 'Discount', 'Shipping', 'Total']].concat(r.all.map(function (o) { return [o.id, o.created, o.customer.name, TF.PAY[o.payment.method], o.status, o.subtotal, o.discount, o.shipping, o.total]; })).concat([[], ['Net sales', r.rev], ['Orders', r.sales.length], ['Units sold', r.units], ['Average order', Math.round(r.aov)]]));
      });
    }
  };

  /* ================= MESSAGES ================= */
  VIEWS.messages = {
    title: 'Messages',
    render: function () { return '<div class="msgs" id="host"></div>'; },
    draw: function () {
      var l = TF.messages.all();
      $('#host').innerHTML = l.length ? l.map(function (m) {
        return '<article class="card msg' + (m.read ? '' : ' unread') + '" data-id="' + m.id + '"><header>' + (m.read ? '' : '<span class="dot-unread" title="Unread"></span>') + '<b>' + esc(m.name) + '</b><span class="pill">' + esc(m.topic) + '</span><span class="muted" style="margin-left:auto;font-size:.85rem">' + TF.fmtDate(m.created, true) + '</span></header>' +
          '<p>' + esc(m.message) + '</p><small class="muted">' + esc(m.email) + (m.phone ? ' · ' + esc(m.phone) : '') + '</small><div class="acts"><a class="btn sm" href="mailto:' + esc(m.email) + '?subject=' + encodeURIComponent('Re: ' + m.topic + ' (TechFix)') + '" data-read>' + icon('mail', 16) + 'Reply by email</a><button class="btn sm ghost" data-mark>' + (m.read ? 'Mark unread' : 'Mark read') + '</button><button class="btn sm ghost" data-del>' + icon('trash', 16) + 'Delete</button></div></article>';
      }).join('') : '<div class="empty">' + icon('mail') + '<h3>No messages yet</h3><p>Questions sent from the Contact page appear here.</p></div>';
      UI.hydrateIcons($('#host'));
    },
    bind: function () {
      $('#host').addEventListener('click', function (e) {
        var c = e.target.closest('.msg'); if (!c) return; var id = c.dataset.id, m = TF.messages.all().filter(function (x) { return x.id === id; })[0];
        if (e.target.closest('[data-mark]')) { TF.messages.update(id, { read: !m.read }); refresh(); }
        if (e.target.closest('[data-read]')) { TF.messages.update(id, { read: true }); badges(); }
        if (e.target.closest('[data-del]') && confirm('Delete this message from ' + m.name + '?')) { TF.messages.remove(id); UI.toast('Message deleted.', 'info'); refresh(); }
      });
    }
  };

  /* ================= SETTINGS ================= */
  VIEWS.settings = {
    title: 'Settings',
    render: function () {
      var s = TF.settings.get();
      return '<div class="settings"><form class="card pnl" id="sf" novalidate><h2>Store settings</h2><p class="sub">Used across the dashboard.</p>' +
        '<div class="field"><label for="sName">Store name</label><input id="sName" required minlength="3" data-label="Store name" value="' + esc(s.storeName) + '"></div>' +
        '<div class="field"><label for="sLow">Low-stock threshold (units)</label><input id="sLow" type="number" min="1" max="100" step="1" required data-label="Threshold" value="' + s.lowStock + '"><span class="hint">Products at or below this number are flagged as low stock.</span></div>' +
        '<div><button class="btn" type="submit">Save settings</button></div></form>' +
        '<div class="card pnl"><h2>Data tools</h2><p class="sub">Everything is stored in this browser only.</p>' +
        '<div class="row-act"><div><b>Export all data</b><p>Download products, orders, accounts and messages as one JSON file.</p></div><button class="btn ghost" id="bk">' + icon('download', 16) + 'Download JSON</button></div>' +
        '<div class="row-act"><div><b>Reset demo data</b><p>Restore the sample products, orders and accounts. This logs you out and clears carts.</p></div><button class="btn danger" id="rs">' + icon('refresh', 16) + 'Reset everything</button></div></div></div>';
    },
    bind: function () {
      var f = $('#sf'); UI.live(f);
      f.addEventListener('submit', function (e) { e.preventDefault(); if (!UI.validateForm(f)) return; TF.settings.set({ storeName: $('#sName').value.trim(), lowStock: Math.floor(+$('#sLow').value) }); badges(); UI.toast('Settings saved.'); });
      $('#bk').addEventListener('click', function () {
        var data = { exported: new Date().toISOString(), products: TF.products.all(), orders: TF.orders.all(), users: TF.users.all().map(function (u) { var c = Object.assign({}, u); delete c.password; return c; }), messages: TF.messages.all() };
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = 'techfix-data.json'; document.body.appendChild(a); a.click(); a.remove();
      });
      $('#rs').addEventListener('click', function () {
        if (!confirm('Reset all demo data? You will be logged out.')) return;
        TF.seed(true); location.href = '../login.html';
      });
    }
  };

  /* ---------- start ---------- */
  function start() {
    $('#admRole').textContent = 'Signed in as ' + me.fullName;
    $('#admAvatar').textContent = me.fullName.charAt(0).toUpperCase();
    $('#admLogout').addEventListener('click', UI.logout);
    $('#admBurger').addEventListener('click', function () { $('#admSide').classList.add('open'); $('#scrim').classList.add('show'); });
    $('#scrim').addEventListener('click', closeSide);
    window.addEventListener('hashchange', route);
    window.addEventListener('storage', function () { badges(); });
    route();
  }
})();
