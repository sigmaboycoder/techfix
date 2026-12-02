/* ==========================================================
   TechFix data layer
   Demo only: everything lives in the browser (localStorage).
   Credentials here are visible to anyone — never use for real auth.
   To change product photos, edit the IMG table below (or use the
   Admin > Products form, which accepts any image URL).
   ========================================================== */
(function (global) {
  'use strict';
  var NS = 'tf_', mem = {};
  function read(k, d) {
    try { var v = localStorage.getItem(NS + k); return v === null ? d : JSON.parse(v); }
    catch (e) { return k in mem ? mem[k] : d; }
  }
  function write(k, v) {
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
  }

  /* ---------- image URLs (Unsplash) ---------- */
  function U(id, w) { return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + (w || 800) + '&q=75'; }
  var IMG = {
    hp1: '1505740420928-5e560c06d30e', hp2: '1583394838336-acd977736f90',
    bud: '1600294037681-c80b4cb5b434', bud2: '1572569511254-d8f925fe2cbb',
    w1: '1546868871-7041f2a55e12', w2: '1523275335684-37898b6baf30',
    ph1: '1511707171634-5f897ff02aa9', ph2: '1592750475338-74b7b21085ab',
    ph3: '1580910051074-3eb694886505', ph4: '1556656793-08538906a9f8',
    ph5: '1601784551446-20c9e07cdbdb', ph6: '1618366712010-f4ae9c647dcb',
    ph7: '1610945415295-d9bbf067e59c', ch1: '1609091839311-d5365f9ff1c5',
    ch2: '1583863788434-e58a36330cf0', ch3: '1585386959984-a4155224a1ad',
    store: '1531297484001-80022131f5a1', bench: '1581092918056-0c4c3acd3789'
  };
  var HERO_IMG = U(IMG.hp1, 1000);
  var ABOUT_IMG = U(IMG.bench, 1000);

  var CATS = [
    { id: 'cases', name: 'Phone Cases', icon: 'phone' },
    { id: 'chargers', name: 'Chargers', icon: 'zap' },
    { id: 'cables', name: 'Cables', icon: 'plug' },
    { id: 'powerbanks', name: 'Power Banks', icon: 'battery' },
    { id: 'audio', name: 'Audio', icon: 'headphones' },
    { id: 'protectors', name: 'Screen Protectors', icon: 'shield' },
    { id: 'wearables', name: 'Wearables', icon: 'watch' },
    { id: 'mounts', name: 'Stands & Mounts', icon: 'grid' }
  ];
  var BRANDS = ['Apple', 'Samsung', 'Xiaomi', 'Oppo', 'Vivo', 'Realme', 'Universal'];

  /* ---------- seed products ---------- */
  function P(n, b, c, p, o, s, r, rv, sd, cm, bd, im, d, f, sp) {
    return { name: n, brand: b, cat: c, price: p, old: o || 0, stock: s, rating: r, reviews: rv, sold: sd, compat: cm, badge: bd || '', imgs: im.map(function (k) { return U(IMG[k]); }), desc: d, features: f, specs: sp, active: true };
  }
  var SEED_PRODUCTS = [
    P('Aegis Armor Case', 'TechFix', 'cases', 599, 799, 48, 4.8, 214, 380, ['Apple'], 'Best seller', ['ph1', 'ph5', 'ph6'], 'Dual-layer shock-absorbing case with raised bezels. Drop-tested from 2.5 meters in our repair bench.', ['2.5 m drop protection', 'Raised camera and screen edges', 'Wireless charging friendly', 'Anti-yellowing back panel'], { Material: 'TPU + polycarbonate', Fit: 'iPhone 14 / 15 series', Weight: '38 g', Warranty: '6 months' }),
    P('ClearGuard Crystal Case', 'TechFix', 'cases', 349, 0, 72, 4.5, 156, 290, ['Samsung'], '', ['ph4', 'ph7', 'ph5'], 'Ultra-clear slim case that shows off your phone and keeps it scratch free.', ['Crystal clear back', 'Slim 1.2 mm profile', 'Soft grip sides', 'Dust-proof port cutouts'], { Material: 'Clear TPU', Fit: 'Galaxy S23 / S24 series', Weight: '24 g', Warranty: '3 months' }),
    P('MagLock Leather Case', 'TechFix', 'cases', 899, 1099, 22, 4.7, 98, 140, ['Apple'], 'New', ['ph3', 'ph1', 'ph6'], 'Vegan leather case with a built-in magnet ring for MagSafe chargers, wallets and mounts.', ['Strong magnet ring', 'Vegan leather finish', 'Microfiber lining', 'Tactile buttons'], { Material: 'PU leather + TPU', Fit: 'iPhone 13 / 14 / 15', Weight: '46 g', Warranty: '6 months' }),
    P('FlexGrip Silicone Case', 'TechFix', 'cases', 299, 0, 95, 4.4, 301, 520, ['Xiaomi', 'Oppo', 'Vivo', 'Realme'], '', ['ph6', 'ph7', 'ph4'], 'Soft-touch silicone case in bold colors. Easy on the hands, easy on the wallet.', ['Soft-touch coating', 'Microfiber lining', 'Slip-free grip', 'Available in 6 colors'], { Material: 'Liquid silicone', Fit: 'Choose your model at checkout notes', Weight: '30 g', Warranty: '3 months' }),
    P('VoltBrick 20W Fast Charger', 'VoltLab', 'chargers', 799, 999, 60, 4.8, 410, 760, ['Universal'], 'Hot', ['ch1', 'ch3', 'ch2'], 'Compact USB-C wall charger that takes a phone from 0 to 50% in about 30 minutes.', ['20W USB-C PD output', 'Over-heat and surge protection', 'Foldable plug', 'Works with iPhone and Android'], { Output: '20W (5V/3A, 9V/2.2A)', Port: '1 x USB-C', Size: '30 x 30 x 28 mm', Warranty: '12 months' }),
    P('DuoPort 45W GaN Charger', 'VoltLab', 'chargers', 1499, 1899, 18, 4.9, 187, 210, ['Universal'], 'Pro pick', ['ch3', 'ch1', 'ch2'], 'One small GaN charger for your phone and your laptop. Charges two devices at once.', ['45W total output', 'USB-C + USB-A ports', 'Smart power split', 'GaN cool-running tech'], { Output: '45W max', Ports: 'USB-C + USB-A', Size: '45 x 45 x 30 mm', Warranty: '18 months' }),
    P('MagCharge Wireless Pad', 'TechFix', 'chargers', 1199, 0, 34, 4.6, 120, 175, ['Apple', 'Samsung'], '', ['ch2', 'ch1', 'ph1'], 'A 15W wireless pad that works through most cases up to 5 mm thick.', ['15W fast wireless', 'LED charge indicator', 'Foreign object detection', 'Non-slip surface'], { Output: '15W / 10W / 7.5W', Input: 'USB-C 9V/2A', Size: '100 mm diameter', Warranty: '12 months' }),
    P('DriveCharge Car Charger', 'TechFix', 'chargers', 649, 0, 40, 4.5, 88, 130, ['Universal'], '', ['ch1', 'ch3', 'ch2'], 'Dual-port car charger so everyone in the car stays at 100%.', ['36W total output', 'Dual USB-C and USB-A', 'Metal body', 'Blue LED ring'], { Output: '36W', Ports: 'USB-C + USB-A', Size: '28 x 28 x 45 mm', Warranty: '12 months' }),
    P('BraidLink USB-C Cable 1.5m', 'TechFix', 'cables', 249, 0, 150, 4.7, 530, 940, ['Universal'], 'Best seller', ['ch2', 'ch1', 'ch3'], 'Nylon-braided USB-C to USB-C cable rated for 60W charging and fast data sync.', ['60W charging', '10,000+ bend lifespan', 'Tangle-free braid', 'USB 2.0 data'], { Length: '1.5 m', Connectors: 'USB-C to USB-C', Power: 'Up to 60W', Warranty: '12 months' }),
    P('LightSpeed Lightning Cable', 'TechFix', 'cables', 299, 0, 110, 4.6, 260, 480, ['Apple'], '', ['ch1', 'ch2', 'ch3'], 'Reliable Lightning cable built for daily use with iPhone and iPad.', ['Fast charge ready', 'Reinforced joints', 'Reflective braid', 'Stable data sync'], { Length: '1 m', Connectors: 'USB-C to Lightning', Power: 'Up to 27W', Warranty: '12 months' }),
    P('TriSync 3-in-1 Cable', 'TechFix', 'cables', 399, 0, 85, 4.4, 142, 250, ['Universal'], '', ['ch2', 'ch3', 'ch1'], 'Lightning, USB-C and Micro-USB on one cable. Great for the car or the bag.', ['3 connectors, 1 cable', 'Charges 3 devices', 'Braided nylon', 'Compact size'], { Length: '1.2 m', Connectors: 'Lightning / USB-C / Micro-USB', Power: 'Up to 18W', Warranty: '6 months' }),
    P('PocketPower 10,000mAh', 'TechFix', 'powerbanks', 1099, 1399, 45, 4.7, 233, 420, ['Universal'], 'Sale', ['ch3', 'ch1', 'ph2'], 'A slim power bank that fits in a jeans pocket and gives about two full phone charges.', ['10,000mAh capacity', '22.5W fast charging', 'LED battery display', 'Airplane safe'], { Capacity: '10,000 mAh', Output: '22.5W', Ports: 'USB-C + USB-A', Warranty: '12 months' }),
    P('MegaCell 20,000mAh 65W', 'VoltLab', 'powerbanks', 2199, 2699, 16, 4.9, 96, 110, ['Universal'], 'Pro pick', ['ch1', 'ch3', 'ph2'], 'Power bank with enough output to charge a laptop, tablet and phone in one trip.', ['65W USB-C PD', '3 ports at once', 'Digital power screen', 'Pass-through charging'], { Capacity: '20,000 mAh', Output: '65W max', Ports: '2 x USB-C + USB-A', Warranty: '18 months' }),
    P('SlimCell MagSafe 5,000mAh', 'TechFix', 'powerbanks', 1299, 0, 28, 4.5, 74, 95, ['Apple'], 'New', ['ph3', 'ch3', 'ph1'], 'A thin magnetic battery that snaps to the back of your iPhone and charges wirelessly.', ['Magnetic snap-on', '12W wireless output', 'Only 11 mm thick', 'USB-C recharge'], { Capacity: '5,000 mAh', Output: '12W wireless', Fit: 'iPhone 12 and newer', Warranty: '12 months' }),
    P('Pulse ANC Wireless Earbuds', 'TechFix', 'audio', 1899, 2499, 30, 4.7, 322, 410, ['Universal'], 'Hot', ['bud', 'bud2', 'hp1'], 'Active noise cancelling earbuds with 30 hours of total playtime and a clear call mic.', ['Active noise cancelling', '30 h with charging case', 'Bluetooth 5.3', 'IPX5 sweat resistant'], { Driver: '11 mm dynamic', Battery: '7 h + 23 h case', Bluetooth: '5.3', Warranty: '12 months' }),
    P('BassCore Over-Ear Headphones', 'TechFix', 'audio', 2399, 2999, 14, 4.6, 118, 130, ['Universal'], '', ['hp1', 'hp2', 'bud'], 'Comfortable foldable headphones with deep bass and up to 40 hours of battery life.', ['40 h playtime', 'Memory-foam ear cups', 'Wired and wireless', 'Foldable design'], { Driver: '40 mm', Battery: '40 h', Bluetooth: '5.2', Warranty: '12 months' }),
    P('Sprint Sport Earphones', 'TechFix', 'audio', 799, 0, 66, 4.3, 205, 310, ['Universal'], '', ['bud2', 'bud', 'hp2'], 'Secure-fit sport earphones that stay put during runs and gym sessions.', ['Ear-hook design', 'IPX6 waterproof', '10 h battery', 'Quick pair'], { Driver: '10 mm', Battery: '10 h', Bluetooth: '5.1', Warranty: '6 months' }),
    P('Orbit Mini Bluetooth Speaker', 'TechFix', 'audio', 1299, 1599, 25, 4.6, 164, 205, ['Universal'], '', ['hp2', 'bud', 'hp1'], 'Palm-sized speaker with room-filling sound and a rugged waterproof body.', ['12 h playtime', 'IPX7 waterproof', 'Pairs two for stereo', 'Built-in mic'], { Output: '10W', Battery: '12 h', Bluetooth: '5.3', Warranty: '12 months' }),
    P('TitanGlass Tempered Glass 2-Pack', 'TechFix', 'protectors', 249, 0, 130, 4.6, 380, 690, ['Apple'], 'Best seller', ['ph1', 'ph2', 'ph3'], 'Two 9H tempered glass protectors with an alignment frame for a bubble-free install.', ['9H hardness', 'Alignment frame included', 'Oleophobic coating', 'Case friendly edges'], { Pack: '2 pieces', Fit: 'iPhone 13 / 14 / 15', Thickness: '0.33 mm', Warranty: 'Free replacement 30 days' }),
    P('PrivacyShield Glass', 'TechFix', 'protectors', 349, 0, 58, 4.4, 91, 150, ['Samsung', 'Xiaomi'], '', ['ph4', 'ph2', 'ph1'], 'Privacy glass that blocks side viewing so only you can read your screen.', ['28-degree privacy filter', '9H hardness', 'Anti-fingerprint', 'Easy install kit'], { Pack: '1 piece', Fit: 'Selected Samsung / Xiaomi models', Thickness: '0.33 mm', Warranty: 'Free replacement 30 days' }),
    P('Pulse Fit Smartwatch', 'TechFix', 'wearables', 2599, 3299, 20, 4.5, 140, 160, ['Universal'], 'Sale', ['w1', 'w2', 'ph2'], 'AMOLED smartwatch with heart-rate tracking, sleep tracking and call notifications.', ['1.78 in AMOLED display', '7 day battery', 'Heart rate and SpO2', '100+ sport modes'], { Display: '1.78 in AMOLED', Battery: '7 days', Water: '5 ATM', Warranty: '12 months' }),
    P('BandX Fitness Tracker', 'TechFix', 'wearables', 1499, 0, 36, 4.3, 77, 120, ['Universal'], '', ['w2', 'w1', 'ph2'], 'Lightweight tracker for steps, sleep and workouts at a friendly price.', ['14 day battery', 'Step and sleep tracking', 'Message alerts', 'Swim ready'], { Display: '1.47 in color', Battery: '14 days', Water: '5 ATM', Warranty: '6 months' }),
    P('GripStand Desk Holder', 'TechFix', 'mounts', 399, 0, 80, 4.5, 133, 240, ['Universal'], '', ['ph2', 'ph5', 'ph1'], 'Adjustable aluminum desk stand for phones and small tablets.', ['Adjustable angle', 'Anti-slip silicone pads', 'Charging port access', 'Fits up to 10 in'], { Material: 'Aluminum alloy', Fit: '4 to 10 inch devices', Weight: '210 g', Warranty: '6 months' }),
    P('FlexNeck Car Phone Mount', 'TechFix', 'mounts', 549, 699, 52, 4.6, 172, 270, ['Universal'], '', ['ph5', 'ph2', 'ph7'], 'Dashboard and vent car mount with a flexible neck and one-hand release.', ['360 degree rotation', 'Dashboard + vent clip', 'One-hand release', 'Strong gel suction'], { Material: 'ABS + silicone', Fit: '4 to 7 inch phones', Weight: '120 g', Warranty: '6 months' })
  ];

  var SEED_USERS = [
    { id: 'u1', fullName: 'TechFix Admin', username: 'admin', email: 'admin@techfix.com', password: 'Admin@123', role: 'admin', status: 'active', phone: '0917 555 0100', address: '45 Rizal Avenue', city: 'Manila', province: 'Metro Manila', zip: '1000', created: '2024-01-10T08:00:00.000Z' },
    { id: 'u2', fullName: 'Demo Customer', username: 'demo', email: 'demo@techfix.com', password: 'Demo@123', role: 'customer', status: 'active', phone: '0918 555 0111', address: '12 Mabini Street', city: 'Quezon City', province: 'Metro Manila', zip: '1100', created: '2025-03-02T08:00:00.000Z' },
    { id: 'u3', fullName: 'Maria Santos', username: 'maria', email: 'maria@example.com', password: 'Demo@123', role: 'customer', status: 'active', phone: '0917 555 0122', address: '88 Katipunan Ave', city: 'Quezon City', province: 'Metro Manila', zip: '1108', created: '2025-05-18T08:00:00.000Z' },
    { id: 'u4', fullName: 'Juan Dela Cruz', username: 'juan', email: 'juan@example.com', password: 'Demo@123', role: 'customer', status: 'active', phone: '0920 555 0133', address: '5 Session Road', city: 'Baguio', province: 'Benguet', zip: '2600', created: '2025-07-04T08:00:00.000Z' },
    { id: 'u5', fullName: 'Angela Reyes', username: 'angela', email: 'angela@example.com', password: 'Demo@123', role: 'customer', status: 'active', phone: '0915 555 0144', address: '21 Colon Street', city: 'Cebu City', province: 'Cebu', zip: '6000', created: '2025-09-12T08:00:00.000Z' },
    { id: 'u6', fullName: 'Mark Villanueva', username: 'mark', email: 'mark@example.com', password: 'Demo@123', role: 'customer', status: 'active', phone: '0922 555 0155', address: '9 Lanang Road', city: 'Davao City', province: 'Davao del Sur', zip: '8000', created: '2025-10-01T08:00:00.000Z' },
    { id: 'u7', fullName: 'Kristine Lim', username: 'kristine', email: 'kristine@example.com', password: 'Demo@123', role: 'customer', status: 'suspended', phone: '0919 555 0166', address: '30 Jaro Plaza', city: 'Iloilo City', province: 'Iloilo', zip: '5000', created: '2025-11-05T08:00:00.000Z' }
  ];

  var COUPONS = {
    TECHFIX10: { type: 'percent', value: 10, min: 0, label: '10% off your order' },
    WELCOME50: { type: 'fixed', value: 50, min: 500, label: '₱50 off orders from ₱500' },
    FREESHIP: { type: 'ship', value: 0, min: 0, label: 'Free shipping' }
  };
  var SHIP = { standard: { name: 'Standard delivery', eta: '3 to 5 days', fee: 79 }, express: { name: 'Express delivery', eta: '1 to 2 days', fee: 149 } };
  var FREE_SHIP_MIN = 1500;
  var PAY = { cod: 'Cash on Delivery', gcash: 'GCash', maya: 'Maya', card: 'Credit / Debit Card', bank: 'Bank Transfer' };
  var STATUS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  var REVIEW_POOL = [
    ['Paolo R.', 5, 'Exactly as described and arrived the next day. Quality feels better than the price.'],
    ['Janine M.', 5, 'Bought one for myself and two more for my family. No complaints at all.'],
    ['Carlo D.', 4, 'Solid build. Packaging could be nicer but the product itself is great.'],
    ['Bea T.', 5, 'The TechFix team helped me pick the right model on chat. Fits perfectly.'],
    ['Nico S.', 4, 'Works well after a month of daily use. Would buy again.'],
    ['Lea G.', 5, 'Great value. Using it every day and it still looks new.']
  ];

  /* ---------- seeding ---------- */
  function pad(n, l) { return String(n).padStart(l || 2, '0'); }
  function seedOrders(products, users) {
    var seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var customers = users.filter(function (u) { return u.role === 'customer'; });
    var methods = ['cod', 'gcash', 'maya', 'card', 'bank', 'gcash', 'cod'];
    var list = [], now = Date.now();
    for (var i = 0; i < 36; i++) {
      var daysAgo = Math.floor(rnd() * 30);
      var created = new Date(now - daysAgo * 864e5 - Math.floor(rnd() * 36e6));
      var cust = customers[Math.floor(rnd() * customers.length)];
      var n = 1 + Math.floor(rnd() * 3), items = [], used = {};
      for (var j = 0; j < n; j++) {
        var p = products[Math.floor(rnd() * products.length)];
        if (used[p.id]) continue; used[p.id] = 1;
        items.push({ id: p.id, name: p.name, price: p.price, qty: 1 + Math.floor(rnd() * 2), img: p.imgs[0], cat: p.cat });
      }
      var subtotal = items.reduce(function (s, it) { return s + it.price * it.qty; }, 0);
      var method = methods[Math.floor(rnd() * methods.length)];
      var express = rnd() < 0.2;
      var shipping = (!express && subtotal >= FREE_SHIP_MIN) ? 0 : (express ? 149 : 79);
      var status;
      if (daysAgo > 8) status = rnd() < 0.9 ? 'delivered' : 'cancelled';
      else if (daysAgo > 4) status = rnd() < 0.6 ? 'delivered' : 'shipped';
      else if (daysAgo > 1) status = rnd() < 0.5 ? 'shipped' : 'processing';
      else status = rnd() < 0.5 ? 'pending' : 'processing';
      var pay;
      if (status === 'delivered') pay = 'paid';
      else if (status === 'cancelled') pay = method === 'cod' ? 'failed' : 'refunded';
      else if (method === 'cod') pay = 'pending';
      else pay = (status === 'pending' && rnd() < 0.5) ? 'pending' : 'paid';
      list.push({
        id: '', userId: cust.id, customer: { name: cust.fullName, email: cust.email, phone: cust.phone },
        ship: { address: cust.address, city: cust.city, province: cust.province, zip: cust.zip },
        items: items, subtotal: subtotal, discount: 0, coupon: '', shipping: shipping, shipMethod: express ? 'express' : 'standard',
        total: subtotal + shipping,
        payment: { method: method, status: pay, ref: 'PAY-' + Math.floor(100000 + rnd() * 899999), paidAt: pay === 'paid' || pay === 'refunded' ? created.toISOString() : null },
        status: status, created: created.toISOString(), history: [{ status: status, at: created.toISOString() }]
      });
    }
    list.sort(function (a, b) { return new Date(a.created) - new Date(b.created); });
    list.forEach(function (o, idx) {
      var d = new Date(o.created);
      o.id = 'TF-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + (1001 + idx);
    });
    return list;
  }
  function seedMessages() {
    var now = Date.now();
    return [
      { id: 'm1', name: 'Rhea Navarro', email: 'rhea@example.com', phone: '0917 555 0177', topic: 'Product question', message: 'Do you have the Aegis Armor Case for the iPhone 15 Pro Max? Planning to order 2 pieces.', created: new Date(now - 3 * 36e5).toISOString(), read: false },
      { id: 'm2', name: 'Leo Mendoza', email: 'leo@example.com', phone: '', topic: 'Order help', message: 'Can I change the delivery address of my pending order? I will be out of town this weekend.', created: new Date(now - 30 * 36e5).toISOString(), read: false },
      { id: 'm3', name: 'Tin Alcantara', email: 'tin@example.com', phone: '0918 555 0188', topic: 'Bulk order', message: 'Our office needs 40 USB-C cables and 20 chargers. Do you give a bulk discount?', created: new Date(now - 80 * 36e5).toISOString(), read: true }
    ];
  }
  var VERSION = 'v2';
  function seed(force) {
    if (!force && read('seeded') === VERSION) return;
    SEED_PRODUCTS.forEach(function (p, i) {
      p.id = i + 1; p.sku = 'TF-' + p.cat.slice(0, 3).toUpperCase() + '-' + pad(i + 1, 3);
      p.created = new Date(Date.now() - (60 - i) * 864e5).toISOString();
    });
    write('products', SEED_PRODUCTS);
    write('users', SEED_USERS);
    write('orders', seedOrders(SEED_PRODUCTS, SEED_USERS));
    write('messages', seedMessages());
    write('reviews', {});
    write('settings', { lowStock: 15, storeName: 'TechFix Mobile Accessories' });
    if (force) { write('cart', []); write('wish', []); write('checkout', {}); try { localStorage.removeItem(NS + 'session'); sessionStorage.removeItem(NS + 'session'); } catch (e) { } }
    write('seeded', VERSION);
  }
  seed(false);

  /* ---------- helpers ---------- */
  var money = function (n) { return '₱' + Math.round(n).toLocaleString('en-PH'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var uid = function (p) { return (p || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var fmtDate = function (iso, withTime) {
    var d = new Date(iso); if (isNaN(d)) return '';
    var o = { year: 'numeric', month: 'short', day: 'numeric' };
    if (withTime) { o.hour = 'numeric'; o.minute = '2-digit'; }
    return d.toLocaleString('en-PH', o);
  };
  var catName = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.name : id; };

  /* ---------- products ---------- */
  var products = {
    all: function (opts) { var l = read('products', []); return opts && opts.activeOnly ? l.filter(function (p) { return p.active !== false; }) : l; },
    get: function (id) { id = Number(id); return products.all().filter(function (p) { return p.id === id; })[0] || null; },
    save: function (p) {
      var l = products.all();
      if (!p.id) {
        p.id = l.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1;
        p.sku = p.sku || 'TF-' + p.cat.slice(0, 3).toUpperCase() + '-' + pad(p.id, 3);
        p.created = new Date().toISOString(); p.rating = p.rating || 0; p.reviews = p.reviews || 0; p.sold = p.sold || 0;
        l.push(p);
      } else { l = l.map(function (x) { return x.id === p.id ? Object.assign({}, x, p) : x; }); }
      write('products', l); return p;
    },
    remove: function (id) { write('products', products.all().filter(function (p) { return p.id !== Number(id); })); },
    adjust: function (id, delta) {
      var l = products.all().map(function (p) { if (p.id === Number(id)) p.stock = Math.max(0, p.stock + delta); return p; });
      write('products', l);
    },
    setStock: function (id, v) { write('products', products.all().map(function (p) { if (p.id === Number(id)) p.stock = Math.max(0, Math.floor(v)); return p; })); },
    setPrice: function (id, v) { write('products', products.all().map(function (p) { if (p.id === Number(id)) p.price = v; return p; })); },
    reviews: function (id) {
      var base = [0, 1, 2].map(function (k) { var r = REVIEW_POOL[(Number(id) + k * 2) % REVIEW_POOL.length]; return { name: r[0], rating: r[1], text: r[2], date: new Date(Date.now() - (k + 1) * 11 * 864e5).toISOString() }; });
      var mine = (read('reviews', {})[id] || []);
      return mine.concat(base);
    },
    addReview: function (id, r) { var all = read('reviews', {}); (all[id] = all[id] || []).unshift(r); write('reviews', all); }
  };

  /* ---------- users & auth ---------- */
  var users = {
    all: function () { return read('users', []); },
    get: function (id) { return users.all().filter(function (u) { return u.id === id; })[0] || null; },
    find: function (v) { v = String(v || '').trim().toLowerCase(); return users.all().filter(function (u) { return u.email.toLowerCase() === v || u.username.toLowerCase() === v; })[0] || null; },
    byEmail: function (v) { v = String(v || '').trim().toLowerCase(); return users.all().filter(function (u) { return u.email.toLowerCase() === v; })[0] || null; },
    byUsername: function (v) { v = String(v || '').trim().toLowerCase(); return users.all().filter(function (u) { return u.username.toLowerCase() === v; })[0] || null; },
    create: function (u) {
      var l = users.all(); u.id = uid('u'); u.created = new Date().toISOString();
      u.role = u.role || 'customer'; u.status = u.status || 'active'; l.push(u); write('users', l); return u;
    },
    update: function (id, patch) { write('users', users.all().map(function (u) { return u.id === id ? Object.assign({}, u, patch) : u; })); },
    remove: function (id) { write('users', users.all().filter(function (u) { return u.id !== id; })); }
  };
  var auth = {
    current: function () {
      var id = null;
      try { id = sessionStorage.getItem(NS + 'session') || localStorage.getItem(NS + 'session'); } catch (e) { id = mem.session || null; }
      if (!id) return null;
      var u = users.get(JSON.parse(id)); return u && u.status === 'active' ? u : null;
    },
    login: function (idOrEmail, pw, remember) {
      var u = users.find(idOrEmail);
      if (!u) return { ok: false, field: 'id', error: 'No account found with that email or username.' };
      if (u.password !== pw) return { ok: false, field: 'pw', error: 'Incorrect password. Try again or reset it.' };
      if (u.status !== 'active') return { ok: false, field: 'id', error: 'This account is suspended. Contact support@techfix.ph.' };
      try { (remember ? localStorage : sessionStorage).setItem(NS + 'session', JSON.stringify(u.id)); } catch (e) { mem.session = JSON.stringify(u.id); }
      return { ok: true, user: u };
    },
    logout: function () { try { localStorage.removeItem(NS + 'session'); sessionStorage.removeItem(NS + 'session'); } catch (e) { delete mem.session; } },
    safeNext: function (n) { return n && /^[\w\-./?=&#%]+$/.test(n) && n.indexOf('//') < 0 && !/^[a-z]+:/i.test(n) ? n : ''; }
  };

  /* ---------- cart / wishlist / checkout prefs ---------- */
  var cart = {
    get: function () { return read('cart', []); },
    count: function () { return cart.get().reduce(function (s, l) { return s + l.qty; }, 0); },
    add: function (id, qty) {
      id = Number(id); qty = qty || 1;
      var p = products.get(id); if (!p || p.stock < 1) return { ok: false, error: 'Out of stock' };
      var l = cart.get(), line = l.filter(function (x) { return x.id === id; })[0];
      var have = line ? line.qty : 0;
      if (have + qty > p.stock) { return { ok: false, error: 'Only ' + p.stock + ' in stock' + (have ? ' (you already have ' + have + ')' : '') }; }
      if (line) line.qty += qty; else l.push({ id: id, qty: qty });
      write('cart', l); return { ok: true };
    },
    setQty: function (id, qty) {
      id = Number(id); var p = products.get(id); qty = Math.max(1, Math.floor(qty) || 1);
      if (p && qty > p.stock) qty = p.stock;
      write('cart', cart.get().map(function (x) { if (x.id === id) x.qty = qty; return x; })); return qty;
    },
    remove: function (id) { write('cart', cart.get().filter(function (x) { return x.id !== Number(id); })); },
    clear: function () { write('cart', []); },
    lines: function () {
      return cart.get().map(function (l) { var p = products.get(l.id); return p ? { p: p, qty: l.qty } : null; }).filter(Boolean);
    },
    prefs: function () { return Object.assign({ coupon: '', ship: 'standard' }, read('checkout', {})); },
    setPrefs: function (patch) { write('checkout', Object.assign(cart.prefs(), patch)); },
    totals: function () {
      var lines = cart.lines(), prefs = cart.prefs();
      var subtotal = lines.reduce(function (s, l) { return s + l.p.price * l.qty; }, 0);
      var c = COUPONS[prefs.coupon], discount = 0, freeShipCoupon = false;
      if (c && subtotal >= c.min && subtotal > 0) {
        if (c.type === 'percent') discount = Math.round(subtotal * c.value / 100);
        else if (c.type === 'fixed') discount = Math.min(c.value, subtotal);
        else freeShipCoupon = true;
      }
      var after = subtotal - discount, ship = SHIP[prefs.ship] || SHIP.standard, shipping = ship.fee;
      if (!lines.length) shipping = 0;
      else if (freeShipCoupon || (prefs.ship === 'standard' && after >= FREE_SHIP_MIN)) shipping = 0;
      return { lines: lines, subtotal: subtotal, discount: discount, coupon: c && discount + (freeShipCoupon ? 1 : 0) > 0 ? prefs.coupon : '', shipping: shipping, total: after + shipping, ship: prefs.ship, freeLeft: Math.max(0, FREE_SHIP_MIN - after), count: lines.reduce(function (s, l) { return s + l.qty; }, 0) };
    },
    applyCoupon: function (code) {
      code = String(code || '').trim().toUpperCase();
      if (!code) { cart.setPrefs({ coupon: '' }); return { ok: true, cleared: true }; }
      var c = COUPONS[code]; if (!c) return { ok: false, error: 'That code is not valid.' };
      var sub = cart.totals().subtotal;
      if (sub < c.min) return { ok: false, error: 'This code needs a subtotal of at least ' + money(c.min) + '.' };
      cart.setPrefs({ coupon: code }); return { ok: true, label: c.label };
    }
  };
  var wish = {
    get: function () { return read('wish', []); },
    has: function (id) { return wish.get().indexOf(Number(id)) > -1; },
    toggle: function (id) {
      id = Number(id); var l = wish.get(), i = l.indexOf(id);
      if (i > -1) l.splice(i, 1); else l.push(id);
      write('wish', l); return i === -1;
    }
  };

  /* ---------- orders ---------- */
  function restock(order, dir) {
    order.items.forEach(function (it) { products.adjust(it.id, dir * it.qty); });
  }
  var orders = {
    all: function () { return read('orders', []).slice().sort(function (a, b) { return new Date(b.created) - new Date(a.created); }); },
    get: function (id) { return read('orders', []).filter(function (o) { return o.id === id; })[0] || null; },
    byUser: function (uid) { return orders.all().filter(function (o) { return o.userId === uid; }); },
    save: function (o) { write('orders', read('orders', []).map(function (x) { return x.id === o.id ? o : x; })); },
    create: function (data) {
      var all = read('orders', []), d = new Date();
      var n = 1001 + all.length;
      var id = 'TF-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + n;
      var order = Object.assign({ id: id, created: d.toISOString(), status: 'pending', history: [{ status: 'pending', at: d.toISOString() }] }, data);
      order.items.forEach(function (it) { var p = products.get(it.id); if (p) write('products', products.all().map(function (x) { if (x.id === p.id) { x.stock = Math.max(0, x.stock - it.qty); x.sold = (x.sold || 0) + it.qty; } return x; })); });
      all.push(order); write('orders', all); return order;
    },
    setStatus: function (id, status) {
      var o = orders.get(id); if (!o || o.status === status) return o;
      var was = o.status;
      if (status === 'cancelled' && was !== 'cancelled') {
        restock(o, +1);
        if (o.payment.status === 'paid') o.payment.status = 'refunded'; else if (o.payment.status === 'pending') o.payment.status = 'failed';
      }
      if (was === 'cancelled' && status !== 'cancelled') {
        restock(o, -1);
        if (o.payment.status === 'refunded') o.payment.status = 'paid'; else if (o.payment.status === 'failed') o.payment.status = 'pending';
      }
      if (status === 'delivered' && o.payment.status === 'pending') { o.payment.status = 'paid'; o.payment.paidAt = new Date().toISOString(); }
      o.status = status; o.history = (o.history || []).concat([{ status: status, at: new Date().toISOString() }]);
      orders.save(o); return o;
    },
    setPayment: function (id, status) {
      var o = orders.get(id); if (!o) return null;
      o.payment.status = status; if (status === 'paid') o.payment.paidAt = new Date().toISOString();
      orders.save(o); return o;
    },
    sales: function (list) { return (list || orders.all()).filter(function (o) { return o.status !== 'cancelled'; }); }
  };

  /* ---------- messages & settings ---------- */
  var messages = {
    all: function () { return read('messages', []).slice().sort(function (a, b) { return new Date(b.created) - new Date(a.created); }); },
    add: function (m) { var l = read('messages', []); m.id = uid('m'); m.created = new Date().toISOString(); m.read = false; l.push(m); write('messages', l); return m; },
    update: function (id, patch) { write('messages', read('messages', []).map(function (m) { return m.id === id ? Object.assign({}, m, patch) : m; })); },
    remove: function (id) { write('messages', read('messages', []).filter(function (m) { return m.id !== id; })); }
  };
  var settings = {
    get: function () { return Object.assign({ lowStock: 15, storeName: 'TechFix Mobile Accessories' }, read('settings', {})); },
    set: function (patch) { write('settings', Object.assign(settings.get(), patch)); }
  };

  global.TF = Object.assign(global.TF || {}, {
    read: read, write: write, seed: seed, IMG: IMG, U: U, HERO_IMG: HERO_IMG, ABOUT_IMG: ABOUT_IMG,
    CATS: CATS, BRANDS: BRANDS, COUPONS: COUPONS, SHIP: SHIP, FREE_SHIP_MIN: FREE_SHIP_MIN, PAY: PAY, STATUS: STATUS,
    money: money, esc: esc, uid: uid, fmtDate: fmtDate, catName: catName, pad: pad,
    products: products, users: users, auth: auth, cart: cart, wish: wish, orders: orders, messages: messages, settings: settings
  });
})(window);
