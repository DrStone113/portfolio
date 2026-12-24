/* Client-side API shim for the real Fashivo Vue 3 SPA demo.
 * Intercepts both window.fetch and XMLHttpRequest (used by axios in cart.service.js)
 * for /api/v1/... endpoints and serves real local product images with localStorage cart & auth.
 */
(function () {
  'use strict';

  var API_RE = /\/api\/v1(\/|$)/i;
  var CART_KEY = 'fashivo_demo_cart_v1';

  var CATEGORIES = [
    { id: 1, name: 'Outerwear', description: 'Tailored jackets and light layers' },
    { id: 2, name: 'Knitwear', description: 'Soft everyday sweaters and cardigans' },
    { id: 3, name: 'Shirts & Tops', description: 'Clean silhouettes for work and weekend' },
    { id: 4, name: 'Bottoms', description: 'Relaxed trousers and structured skirts' },
    { id: 5, name: 'Dresses', description: 'Minimal capsule dresses' }
  ];

  var PRODUCTS = [
    { id: 1, name: 'Oversized Linen Blazer', type: 'Jacket', category_id: 1, category_name: 'Outerwear', price: 890000, stock: 14, available: true, description: 'Breathable linen-blend single-breasted blazer designed for warm-climate layering.', image_url: './images/products/product-1753340829655-848112801.jpg' },
    { id: 2, name: 'Structured Cotton Trench', type: 'Coat', category_id: 1, category_name: 'Outerwear', price: 1290000, stock: 8, available: true, description: 'Water-repellent cotton twill coat with storm flap and belted waist.', image_url: './images/products/product-1753341209660-24520386.jpg' },
    { id: 3, name: 'Ribbed Merino Cardigan', type: 'Sweater', category_id: 2, category_name: 'Knitwear', price: 650000, stock: 22, available: true, description: 'Lightweight fine-gauge knit cardigan with horn-effect buttons.', image_url: './images/products/product-1753341571201-307900522.jpg' },
    { id: 4, name: 'Poplin Relaxed Shirt', type: 'Shirt', category_id: 3, category_name: 'Shirts & Tops', price: 420000, stock: 31, available: true, description: 'Crisp organic cotton poplin button-down with dropped shoulders.', image_url: './images/products/product-1753359684899-441571910.jpg' },
    { id: 5, name: 'Pleated Wide Trousers', type: 'Trousers', category_id: 4, category_name: 'Bottoms', price: 590000, stock: 18, available: true, description: 'High-waist wide-leg trousers cut from fluid drape suiting fabric.', image_url: './images/products/product-1753360465514-814799291.jpg' },
    { id: 6, name: 'Satin Bias Midi Dress', type: 'Dress', category_id: 5, category_name: 'Dresses', price: 780000, stock: 11, available: true, description: 'Bias-cut matte satin midi dress that transitions from day to evening.', image_url: './images/products/product-1753360834088-595673430.jpg' },
    { id: 7, name: 'Cropped Denim Jacket', type: 'Jacket', category_id: 1, category_name: 'Outerwear', price: 740000, stock: 9, available: true, description: 'Washed mid-weight denim jacket with clean tonal stitching.', image_url: './images/products/product-1753361097381-557868294.jpg' },
    { id: 8, name: 'Heavyweight Boxy Tee', type: 'Top', category_id: 3, category_name: 'Shirts & Tops', price: 290000, stock: 45, available: true, description: '260gsm combed cotton tee with structured ribbed neckline.', image_url: './images/products/product-1753363039332-66743861.jpg' },
    { id: 9, name: 'Cable Knit Crewneck', type: 'Sweater', category_id: 2, category_name: 'Knitwear', price: 690000, stock: 16, available: true, description: 'Classic textured crewneck sweater in a warm neutral palette.', image_url: './images/products/product-1753363138127-989165108.jpg' },
    { id: 10, name: 'Tailored Wool Mini Skirt', type: 'Skirt', category_id: 4, category_name: 'Bottoms', price: 480000, stock: 12, available: true, description: 'A-line tailored skirt lined for structure and everyday comfort.', image_url: './images/products/product-1753411113104-642007550.jpg' },
    { id: 11, name: 'Belted Wrap Shirt Dress', type: 'Dress', category_id: 5, category_name: 'Dresses', price: 820000, stock: 7, available: true, description: 'Breathable cotton-tencel wrap dress with hidden side pockets.', image_url: './images/products/product-1753411375660-389042394.jpg' },
    { id: 12, name: 'Essential Silk Camisole', type: 'Top', category_id: 3, category_name: 'Shirts & Tops', price: 390000, stock: 0, available: false, description: 'Double-layered silk-blend camisole tailored for blazer styling.', image_url: './images/products/product-1753411873604-177218777.jpg' }
  ].map(function (p) {
    return Object.assign({}, p, {
      category: { id: p.category_id, name: p.category_name }
    });
  });

  var DEMO_USER = { id: 1, name: 'Demo Shopper', email: 'demo@fashivo.local', role: 'user', avatar: null };

  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }

  function hydrateCart() {
    var raw = loadCart();
    return raw.map(function (entry) {
      var prod = PRODUCTS.find(function (p) { return p.id === Number(entry.product_id); }) || PRODUCTS[0];
      return {
        id: entry.product_id,
        product_id: prod.id,
        quantity: Number(entry.quantity || 1),
        selected: true,
        product: prod
      };
    });
  }

  function ok(data) {
    return { status: 200, body: { status: 'success', data: data } };
  }

  function fail(status, message) {
    return { status: status, body: { status: 'fail', message: message } };
  }

  function parseBody(raw) {
    if (!raw) return {};
    if (typeof raw === 'string') {
      try { return JSON.parse(raw); } catch (_) { return {}; }
    }
    return raw;
  }

  function route(urlStr, method, rawBody) {
    var m = (method || 'GET').toUpperCase();
    var u = new URL(urlStr, window.location.origin);
    var path = u.pathname.replace(/^.*\/api\/v1/, '/api/v1');
    var body = parseBody(rawBody);

    // Categories
    if (path === '/api/v1/categories') {
      var nameQ = (u.searchParams.get('name') || '').toLowerCase();
      var list = CATEGORIES.filter(function (c) { return !nameQ || c.name.toLowerCase().indexOf(nameQ) >= 0; });
      return ok({ categories: list, metadata: { totalRecords: list.length, page: 1, limit: 20, totalPages: 1 } });
    }
    var catMatch = path.match(/^\/api\/v1\/categories\/(\d+)$/);
    if (catMatch) {
      var cat = CATEGORIES.find(function (c) { return c.id === Number(catMatch[1]); });
      return cat ? ok({ category: cat }) : fail(404, 'Category not found');
    }

    // Products list / search / filter
    if (path === '/api/v1/product' && m === 'GET') {
      var search = (u.searchParams.get('search') || '').trim().toLowerCase();
      var minPrice = Number(u.searchParams.get('minPrice') || 0);
      var maxPrice = Number(u.searchParams.get('maxPrice') || 99999999);
      var inStock = u.searchParams.get('inStock') === 'true';
      var catIds = u.searchParams.getAll('category_id').map(Number).filter(Boolean);
      var sort = u.searchParams.get('sort') || 'name';
      var order = (u.searchParams.get('order') || 'asc').toLowerCase() === 'desc' ? -1 : 1;
      var page = Math.max(1, Number(u.searchParams.get('page') || 1));
      var limit = Math.max(1, Number(u.searchParams.get('limit') || 12));

      var filtered = PRODUCTS.filter(function (p) {
        if (search && p.name.toLowerCase().indexOf(search) < 0 && p.category_name.toLowerCase().indexOf(search) < 0) return false;
        if (p.price < minPrice || p.price > maxPrice) return false;
        if (inStock && !(p.stock > 0 && p.available)) return false;
        if (catIds.length && catIds.indexOf(p.category_id) < 0) return false;
        return true;
      });
      filtered.sort(function (a, b) {
        if (sort === 'price') return (a.price - b.price) * order;
        return a.name.localeCompare(b.name) * order;
      });
      var totalRecords = filtered.length;
      var totalPages = Math.max(1, Math.ceil(totalRecords / limit));
      var slice = filtered.slice((page - 1) * limit, page * limit);
      return ok({ products: slice, metadata: { totalRecords: totalRecords, firstPage: 1, lastPage: totalPages, page: page, limit: limit, totalPages: totalPages } });
    }

    var prodMatch = path.match(/^\/api\/v1\/product\/(\d+)$/);
    if (prodMatch && m === 'GET') {
      var prod = PRODUCTS.find(function (p) { return p.id === Number(prodMatch[1]); });
      return prod ? ok({ product: prod }) : fail(404, 'Product not found');
    }

    // Cart
    if (path === '/api/v1/carts/myCart') {
      var items = loadCart();
      if (m === 'GET') {
        return ok({ cart: { id: 1, items: hydrateCart() } });
      }
      if (m === 'POST') {
        var pid = Number(body.product_id);
        var qty = Math.max(1, Number(body.quantity || 1));
        var existing = items.find(function (i) { return Number(i.product_id) === pid; });
        if (existing) existing.quantity += qty; else items.push({ product_id: pid, quantity: qty });
        saveCart(items);
        return ok({ cart: { id: 1, items: hydrateCart() } });
      }
      if (m === 'PATCH') {
        var upid = Number(body.product_id);
        var uqty = Math.max(1, Number(body.quantity || 1));
        var target = items.find(function (i) { return Number(i.product_id) === upid; });
        if (target) target.quantity = uqty;
        saveCart(items);
        var hydrated = hydrateCart().find(function (i) { return i.product_id === upid; });
        return ok({ item: hydrated || null });
      }
      if (m === 'DELETE') {
        saveCart([]);
        return ok({ cart: { id: 1, items: [] } });
      }
    }
    if (path === '/api/v1/carts/removeItem' && m === 'DELETE') {
      var rpid = Number(body.product_id);
      saveCart(loadCart().filter(function (i) { return Number(i.product_id) !== rpid; }));
      return ok({ cart: { id: 1, items: hydrateCart() } });
    }

    // Orders & Checkout (client demo persisted in localStorage)
    var ORDERS_KEY = 'fashivo_demo_orders_v1';
    function loadOrders() {
      try {
        var r = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
        return Array.isArray(r) ? r : [];
      } catch (_) { return []; }
    }
    if ((path === '/api/v1/orders' || path === '/api/v1/orders/myOrders') && m === 'GET') {
      return ok({ orders: loadOrders() });
    }
    if ((path === '/api/v1/orders' || path === '/api/v1/checkout') && m === 'POST') {
      var orders = loadOrders();
      var cartItems = hydrateCart();
      var totalAmount = cartItems.reduce(function (sum, it) {
        return sum + (it.product.price * it.quantity);
      }, 0);
      var newOrder = {
        id: Date.now(),
        status: 'confirmed',
        total_amount: totalAmount,
        shipping_address: body.shipping_address || 'Can Tho, Vietnam',
        payment_method: body.payment_method || 'COD',
        created_at: new Date().toISOString(),
        items: cartItems
      };
      orders.unshift(newOrder);
      try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (_) {}
      saveCart([]);
      return ok({ order: newOrder, message: 'Order placed in demo mode' });
    }

    // Auth (client demo)
    if (path === '/api/v1/auth/login' || path === '/api/v1/auth/signup') {
      var user = Object.assign({}, DEMO_USER, body.email ? { email: body.email } : {}, body.name ? { name: body.name } : {});
      return ok({ token: 'fashivo-demo-token', user: user });
    }
    if (path === '/api/v1/auth/me') {
      return ok({ user: DEMO_USER });
    }
    if (path === '/api/v1/auth/logout') {
      return ok({ message: 'Logged out' });
    }

    return ok({});
  }

  /* Patch fetch */
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (API_RE.test(url)) {
      var method = (init && init.method) || (input && input.method) || 'GET';
      var body = init && init.body;
      var resp = route(url, method, body);
      return Promise.resolve(new Response(JSON.stringify(resp.body), {
        status: resp.status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      }));
    }
    return origFetch(input, init);
  };

  /* Patch XMLHttpRequest (axios) */
  var OrigXHR = window.XMLHttpRequest;
  function PatchedXHR() {
    var xhr = new OrigXHR();
    var mockUrl = null;
    var mockMethod = 'GET';
    var origOpen = xhr.open;
    xhr.open = function (method, url) {
      mockMethod = method || 'GET';
      if (API_RE.test(String(url || ''))) {
        mockUrl = String(url);
        return;
      }
      mockUrl = null;
      return origOpen.apply(xhr, arguments);
    };
    var origSetHeader = xhr.setRequestHeader;
    xhr.setRequestHeader = function () {
      if (mockUrl) return;
      return origSetHeader.apply(xhr, arguments);
    };
    var origSend = xhr.send;
    xhr.send = function (body) {
      if (!mockUrl) return origSend.apply(xhr, arguments);
      var targetUrl = mockUrl;
      var resp = route(targetUrl, mockMethod, body);
      var text = JSON.stringify(resp.body);
      window.setTimeout(function () {
        Object.defineProperty(xhr, 'readyState', { configurable: true, get: function () { return 4; } });
        Object.defineProperty(xhr, 'status', { configurable: true, get: function () { return resp.status; } });
        Object.defineProperty(xhr, 'statusText', { configurable: true, get: function () { return 'OK'; } });
        Object.defineProperty(xhr, 'responseText', { configurable: true, get: function () { return text; } });
        Object.defineProperty(xhr, 'responseURL', { configurable: true, get: function () { return targetUrl; } });
        Object.defineProperty(xhr, 'response', { configurable: true, get: function () { return text; } });
        xhr.getResponseHeader = function (name) {
          return /^content-type$/i.test(String(name || '')) ? 'application/json; charset=utf-8' : null;
        };
        xhr.getAllResponseHeaders = function () {
          return 'content-type: application/json; charset=utf-8\r\n';
        };
        xhr.dispatchEvent(new Event('readystatechange'));
        xhr.dispatchEvent(new Event('load'));
        xhr.dispatchEvent(new Event('loadend'));
      }, 15);
    };
    return xhr;
  }
  PatchedXHR.UNSENT = 0; PatchedXHR.OPENED = 1; PatchedXHR.HEADERS_RECEIVED = 2; PatchedXHR.LOADING = 3; PatchedXHR.DONE = 4;
  window.XMLHttpRequest = PatchedXHR;
})();
