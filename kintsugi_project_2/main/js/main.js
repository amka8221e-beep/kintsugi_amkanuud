(function () {
  "use strict";

  /* =========================
     DATA
  ========================= */
  var PRODUCTS = [
    { id: 1, name: "Performance Tee", price: 68, category: "Tops", image: "./p-performance-tee.jpg", featured: true, sizes: ["XS","S","M","L","XL","XXL"] },
    { id: 2, name: "Training Tank", price: 52, category: "Tops", image: "./p-training-tank.jpg", featured: true, sizes: ["XS","S","M","L","XL"] },
    { id: 3, name: "Elite Hoodie", price: 128, category: "Outerwear", image: "./p-elite-hoodie.jpg", featured: true, sizes: ["S","M","L","XL","XXL"] },
    { id: 4, name: "Training Shorts", price: 72, category: "Bottoms", image: "./p-training-shorts.jpg", featured: true, sizes: ["XS","S","M","L","XL"] },
    { id: 5, name: "Performance Leggings", price: 92, category: "Bottoms", image: "./p-performance-leggings.jpg", featured: true, sizes: ["XS","S","M","L","XL"] },
    { id: 6, name: "Training Joggers", price: 98, category: "Bottoms", image: "./p-training-joggers.jpg", featured: true, sizes: ["S","M","L","XL","XXL"] },
    { id: 7, name: "Technical Jacket", price: 168, category: "Outerwear", image: "./p-technical-jacket.jpg", featured: true, sizes: ["S","M","L","XL"] },
    { id: 8, name: "Training Cap", price: 38, category: "Accessories", image: "./p-training-cap.jpg", featured: true, sizes: ["All"] },
    { id: 9, name: "Compression Shirt", price: 78, category: "Tops", image: "./p-compression-shirt.jpg", featured: false, sizes: ["XS","S","M","L","XL"] },
    { id: 10, name: "Endurance Crew", price: 64, category: "Tops", image: "./p-endurance-crew.jpg", featured: false, sizes: ["S","M","L","XL"] },
    { id: 11, name: "Recovery Pants", price: 110, category: "Bottoms", image: "./p-recovery-pants.jpg", featured: false, sizes: ["S","M","L","XL","XXL"] },
    { id: 12, name: "Training Socks", price: 22, category: "Accessories", image: "./p-training-socks.jpg", featured: false, sizes: ["All"] }
  ];

  /* =========================
     HELPERS
  ========================= */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function money(n) { return "$" + Number(n).toFixed(0); }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getCart() {
    return readJSON("kintsugi_cart", []);
  }

  function setCart(items) {
    writeJSON("kintsugi_cart", items);
    renderCartCount();
  }

  function cartCount() {
    var cart = getCart();
    var total = 0;
    for (var i = 0; i < cart.length; i++) total += cart[i].qty;
    return total;
  }

  function renderCartCount() {
    var countEls = qsa("[data-cart-count]");
    var c = cartCount();
    for (var i = 0; i < countEls.length; i++) countEls[i].textContent = String(c);
  }

  function getQuery() {
    var out = {};
    var s = window.location.search;
    if (!s || s.length < 2) return out;
    var parts = s.substring(1).split("&");
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split("=");
      var k = decodeURIComponent(kv[0] || "");
      var v = decodeURIComponent(kv[1] || "");
      if (k) out[k] = v;
    }
    return out;
  }

  /* =========================
     LANGUAGE PILL STATE
  ========================= */
  function initLang() {
    var saved = localStorage.getItem("kintsugi_lang") || "EN";
    var btns = qsa(".lang-btn");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var on = (b.getAttribute("data-lang") === saved);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function (e) {
        var lang = e.currentTarget.getAttribute("data-lang");
        localStorage.setItem("kintsugi_lang", lang);
        initLang();
      });
    }
  }

  /* =========================
     HERO SLIDER
  ========================= */
  function initHeroSlider() {
    var slider = qs("[data-slider]");
    if (!slider) return;

    var slides = qsa("[data-slide]", slider);
    var dots = qsa("[data-dot]", slider);
    var idx = 0;
    var timer = null;

    function setActive(n) {
      idx = n;
      for (var i = 0; i < slides.length; i++) slides[i].classList.toggle("is-active", i === idx);
      for (var j = 0; j < dots.length; j++) dots[j].setAttribute("aria-current", (j === idx) ? "true" : "false");
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        setActive((idx + 1) % slides.length);
      }, 4500);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    for (var d = 0; d < dots.length; d++) {
      (function (n) {
        dots[n].addEventListener("click", function () {
          setActive(n);
          start();
        });
      })(d);
    }

    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);

    setActive(0);
    start();
  }

  /* =========================
     RENDER CARDS
  ========================= */
  function productCardHTML(p) {
    return (
      '<article class="card">' +
        '<a href="./product.html?id=' + encodeURIComponent(String(p.id)) + '">' +
          '<img class="card-img" src="' + p.image + '" alt="' + escapeHTML(p.name) + '" />' +
        '</a>' +
        '<div class="card-name">' + escapeHTML(p.name) + "</div>" +
        '<div class="card-price">' + money(p.price) + "</div>" +
        '<div class="card-actions">' +
          '<a class="btn btn-outline-dark" href="./product.html?id=' + encodeURIComponent(String(p.id)) + '">View</a>' +
          '<button class="btn btn-solid-dark" type="button" data-quick-add="' + p.id + '">Add</button>' +
        "</div>" +
      "</article>"
    );
  }

  function escapeHTML(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function initFeatured() {
    var grids = qsa("[data-featured-grid]");
    if (!grids.length) return;

    var featured = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 8);

    for (var g = 0; g < grids.length; g++) {
      grids[g].innerHTML = featured.map(productCardHTML).join("");
    }

    bindQuickAdd();
  }

  function bindQuickAdd() {
    var buttons = qsa("[data-quick-add]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (e) {
        var id = Number(e.currentTarget.getAttribute("data-quick-add"));
        var p = PRODUCTS.find(function (x) { return x.id === id; });
        if (!p) return;
        addToCart(p.id, "M", 1);
      });
    }
  }

  /* =========================
     PRODUCTS PAGE FILTERS
  ========================= */
  function initProductsPage() {
    if (document.body.getAttribute("data-page") !== "products") return;

    var grid = qs("[data-shop-grid]");
    var countEl = qs("[data-shop-count]");
    var query = getQuery();

    var state = {
      category: query.category || "All",
      size: "All",
      priceMax: 200
    };

    var catBtns = qsa("[data-category]");
    var sizeBtns = qsa("[data-size]");
    var range = qs("[data-price-range]");
    var priceMaxEl = qs("[data-price-max]");

    function syncUI() {
      for (var i = 0; i < catBtns.length; i++) {
        var c = catBtns[i].getAttribute("data-category");
        catBtns[i].classList.toggle("is-selected", c === state.category);
      }
      for (var j = 0; j < sizeBtns.length; j++) {
        var s = sizeBtns[j].getAttribute("data-size");
        sizeBtns[j].classList.toggle("is-selected", s === state.size);
      }
      if (range) range.value = String(state.priceMax);
      if (priceMaxEl) priceMaxEl.textContent = String(state.priceMax);
    }

    function filtered() {
      return PRODUCTS.filter(function (p) {
        var okCat = (state.category === "All") || (p.category === state.category);
        var okSize = (state.size === "All") || (p.sizes.indexOf(state.size) !== -1) || (p.sizes.indexOf("All") !== -1);
        var okPrice = p.price <= state.priceMax;
        return okCat && okSize && okPrice;
      });
    }

    function render() {
      var list = filtered();
      if (countEl) countEl.textContent = list.length + " products";
      if (grid) {
        grid.innerHTML = list.map(function (p) {
          return (
            '<article class="card shop-card">' +
              '<a href="./product.html?id=' + encodeURIComponent(String(p.id)) + '">' +
                '<img class="card-img" src="' + p.image + '" alt="' + escapeHTML(p.name) + '" />' +
              '</a>' +
              '<div class="card-name">' + escapeHTML(p.name) + '</div>' +
              '<div class="card-price">' + money(p.price) + '</div>' +
            '</article>'
          );
        }).join("");
      }
    }

    for (var c = 0; c < catBtns.length; c++) {
      catBtns[c].addEventListener("click", function (e) {
        state.category = e.currentTarget.getAttribute("data-category") || "All";
        syncUI();
        render();
      });
    }

    for (var s = 0; s < sizeBtns.length; s++) {
      sizeBtns[s].addEventListener("click", function (e) {
        state.size = e.currentTarget.getAttribute("data-size") || "All";
        syncUI();
        render();
      });
    }

    if (range) {
      range.addEventListener("input", function (e) {
        state.priceMax = Number(e.currentTarget.value || 200);
        syncUI();
        render();
      });
    }

    syncUI();
    render();
  }

  /* =========================
     PRODUCT PAGE
  ========================= */
  function initProductPage() {
    if (document.body.getAttribute("data-page") !== "product") return;

    var q = getQuery();
    var id = Number(q.id || 1);
    var p = PRODUCTS.find(function (x) { return x.id === id; }) || PRODUCTS[0];

    var imgEl = qs("[data-product-img]");
    var nameEl = qs("[data-product-name]");
    var priceEl = qs("[data-product-price]");
    var catEl = qs("[data-product-category]");

    if (imgEl) imgEl.src = p.image;
    if (nameEl) nameEl.textContent = p.name;
    if (priceEl) priceEl.textContent = money(p.price);
    if (catEl) catEl.textContent = p.category;

    // size selection
    var pickedSize = "M";
    var sizeBtns = qsa("[data-pick-size]");
    for (var i = 0; i < sizeBtns.length; i++) {
      sizeBtns[i].classList.toggle("is-selected", sizeBtns[i].getAttribute("data-pick-size") === pickedSize);
      sizeBtns[i].addEventListener("click", function (e) {
        pickedSize = e.currentTarget.getAttribute("data-pick-size") || "M";
        for (var j = 0; j < sizeBtns.length; j++) {
          sizeBtns[j].classList.toggle("is-selected", sizeBtns[j].getAttribute("data-pick-size") === pickedSize);
        }
      });
    }

    // qty controls
    var qty = 1;
    var qtyVal = qs("[data-qty-val]");
    function paintQty() { if (qtyVal) qtyVal.textContent = String(qty); }

    var dec = qs("[data-qty-dec]");
    var inc = qs("[data-qty-inc]");
    if (dec) dec.addEventListener("click", function () { qty = Math.max(1, qty - 1); paintQty(); });
    if (inc) inc.addEventListener("click", function () { qty = Math.min(99, qty + 1); paintQty(); });
    paintQty();

    var addBtn = qs("[data-add-to-cart]");
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        addToCart(p.id, pickedSize, qty);
      });
    }
  }

  /* =========================
     CART
  ========================= */
  function addToCart(productId, size, qty) {
    var cart = getCart();
    var key = String(productId) + "|" + String(size);
    var found = cart.find(function (i) { return i.key === key; });

    if (found) {
      found.qty += qty;
    } else {
      cart.push({ key: key, id: productId, size: size, qty: qty });
    }

    setCart(cart);
  }

  function initCartPage() {
    if (document.body.getAttribute("data-page") !== "cart") return;

    var listEl = qs("[data-cart-list]");
    var emptyEl = qs("[data-cart-empty]");
    var subEl = qs("[data-cart-subtotal]");
    var totalEl = qs("[data-cart-total]");
    var checkoutBtn = qs("[data-checkout]");

    function rowHTML(item) {
      var p = PRODUCTS.find(function (x) { return x.id === item.id; });
      if (!p) return "";
      var total = p.price * item.qty;

      return (
        '<div class="cart-row" data-row="' + escapeHTML(item.key) + '">' +
          '<div class="cart-item">' +
            '<img class="cart-thumb" src="' + p.image + '" alt="' + escapeHTML(p.name) + '" />' +
            '<div>' +
              '<div class="cart-item-name">' + escapeHTML(p.name) + '</div>' +
              '<div class="cart-item-meta">Size: ' + escapeHTML(item.size) + '</div>' +
              '<button class="cart-remove" type="button" data-remove="' + escapeHTML(item.key) + '">Remove</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-price">' + money(p.price) + '</div>' +
          '<div>' +
            '<div class="cart-qty" data-qty="' + escapeHTML(item.key) + '">' +
              '<button type="button" data-dec="' + escapeHTML(item.key) + '">−</button>' +
              '<div>' + String(item.qty) + '</div>' +
              '<button type="button" data-inc="' + escapeHTML(item.key) + '">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-total">' + money(total) + '</div>' +
        '</div>'
      );
    }

    function calc(cart) {
      var subtotal = 0;
      for (var i = 0; i < cart.length; i++) {
        var p = PRODUCTS.find(function (x) { return x.id === cart[i].id; });
        if (p) subtotal += p.price * cart[i].qty;
      }
      return subtotal;
    }

    function render() {
      var cart = getCart();

      if (!cart.length) {
        if (listEl) listEl.innerHTML = "";
        if (emptyEl) emptyEl.hidden = false;
      } else {
        if (emptyEl) emptyEl.hidden = true;
        if (listEl) listEl.innerHTML = cart.map(rowHTML).join("");
      }

      var subtotal = calc(cart);
      if (subEl) subEl.textContent = money(subtotal);
      if (totalEl) totalEl.textContent = money(subtotal);

      bindCartActions();
      renderCartCount();
    }

    function updateQty(key, delta) {
      var cart = getCart();
      var item = cart.find(function (x) { return x.key === key; });
      if (!item) return;
      item.qty = Math.max(1, item.qty + delta);
      setCart(cart);
      render();
    }

    function removeItem(key) {
      var cart = getCart().filter(function (x) { return x.key !== key; });
      setCart(cart);
      render();
    }

    function bindCartActions() {
      var decs = qsa("[data-dec]");
      var incs = qsa("[data-inc]");
      var rms = qsa("[data-remove]");

      for (var i = 0; i < decs.length; i++) {
        decs[i].onclick = function (e) { updateQty(e.currentTarget.getAttribute("data-dec"), -1); };
      }
      for (var j = 0; j < incs.length; j++) {
        incs[j].onclick = function (e) { updateQty(e.currentTarget.getAttribute("data-inc"), +1); };
      }
      for (var k = 0; k < rms.length; k++) {
        rms[k].onclick = function (e) { removeItem(e.currentTarget.getAttribute("data-remove")); };
      }
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", function () {
        // No navigation via JS (requirement). Keep as button action only.
        alert("Checkout is not implemented in this static demo.");
      });
    }

    render();
  }

  /* =========================
     BOOT
  ========================= */
  function boot() {
    initLang();
    renderCartCount();
    initHeroSlider();
    initFeatured();
    initProductsPage();
    initProductPage();
    initCartPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
