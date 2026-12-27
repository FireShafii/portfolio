/* =========================================================
   Sushi Sell — script.js
   Catalog, filters, search, cart, promo code, localStorage
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Constants ---------- */
  const STORAGE_KEY = "sushiSell.cart.v1";
  const CITY_KEY = "sushiSell.city.v1";
  const FREE_DELIVERY_FROM = 15;
  const DELIVERY_PRICE = 1.49;
  const PROMO_CODES = {
    SELL15: { discount: 0.15, label: "15%" },
    SELL10: { discount: 0.10, label: "10%" },
    ROLLFREE: { discount: 0.0, label: "Gratisrolle" }
  };

  const CURRENCY = (n) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
  const toCents = (n) => Math.round(n * 100);

  /* ---------- Catalog ---------- */
  const PRODUCTS = [
    { id: 1, cat: "sets", name: "Großes Verkaufsset", weight: 1100, price: 44.90,
      badges: ["hit"], desc: "24 Stück: Philadelphia, Dragon, Lachs-Tempura, California, Baked Roll und Maki.",
      img: "img/photo-1579871494447-9811cf80d66c.webp" },
    { id: 2, cat: "sets", name: "Philadelphia-Party-Set", weight: 960, price: 34.90,
      badges: ["hit"], desc: "20 Stück der Klassiker: vier Sorten Philadelphia mit Lachs, Aal und Frischkäse.",
      img: "img/photo-1617196034796-73dfa7b1fd56.webp" },
    { id: 3, cat: "sets", name: "Mini-Set für eine Person", weight: 520, price: 19.90,
      badges: ["new"], desc: "8 Stück – nur für Sie, damit Sie nicht teilen müssen. Philadelphia und Kalifornien.",
      img: "img/photo-1583623025817-d180a2221d0a.webp" },
    { id: 4, cat: "baked", name: "Gebackenes „Käsefeuer“", weight: 290, price: 11.90,
      badges: ["spicy"], desc: "Lachs, scharfe Soße, Käsekruste und Röstzwiebeln. Scharf und würzig.",
      img: "img/photo-1611143669185-af224c5e3252.webp" },
    { id: 5, cat: "baked", name: "Gebackener „Unagi Crunch“", weight: 300, price: 13.90,
      badges: ["hit"], desc: "Aal, Unagi-Sauce, Käse und knuspriges Tempura. Eine süß-herzhafte Kombination.",
      img: "img/photo-1625938144755-652e08e359b7.webp" },
    { id: 6, cat: "baked", name: "Gebackenes „Teriyaki-Huhn“", weight: 280, price: 12.90,
      badges: [], desc: "Teriyaki-Hähnchen, Mozzarella, scharfe Sauce und Sesam.",
      img: "img/photo-1607301406259-dfb186e15de8.webp" },
    { id: 7, cat: "cold", name: "Philadelphia-Klassiker", weight: 250, price: 11.90,
      badges: ["hit"], desc: "Lachs, Frischkäse, Gurke. Der Goldstandard, mit dem alles begann.",
      img: "img/photo-1617196035154-1e7e6e28b0db.webp" },
    { id: 8, cat: "cold", name: "Kalifornien mit Krabben", weight: 260, price: 12.90,
      badges: [], desc: "Krabben, Avocado, Gurke, Tobiko-Rogen. Außen mit Reis gerollt.",
      img: "img/photo-1553621042-f6e147245754.webp" },
    { id: 9, cat: "cold", name: "Drache mit Aal", weight: 280, price: 14.90,
      badges: ["new"], desc: "Aal, Avocado, Gurke, Unagi-Sauce. Ein glänzendes Finish mit Sesamkörnern.",
      img: "img/photo-1615361200141-f45040f367be.webp" },
    { id: 10, cat: "tempura", name: "Lachs-Tempura", weight: 270, price: 13.90,
      badges: ["spicy"], desc: "Lachs in knusprigem Tempura, würziger Sauce, Frühlingszwiebeln und Sesam.",
      img: "img/photo-1579584425555-c3ce17fd4351.webp" },
    { id: 11, cat: "tempura", name: "Tempura „XL Garnelen“", weight: 290, price: 15.90,
      badges: ["hit"], desc: "Ganze Tigergarnelen in Tempura, Käse, Avocado und scharfer Sauce.",
      img: "img/photo-1611143669185-af224c5e3252.webp" },
    { id: 12, cat: "tempura", name: "Hähnchen-Tempura", weight: 260, price: 12.90,
      badges: [], desc: "Teriyaki-Hähnchen, Käse, Avocado, scharfe Sauce. Herzhaft und gutbürgerlich.",
      img: "img/photo-1607301406259-dfb186e15de8.webp" },
    { id: 13, cat: "snacks", name: "Kartoffeln nach asiatischer Art", weight: 200, price: 5.90,
      badges: ["new"], desc: "Knusprige Kartoffeln mit scharfer Sauce und Sesamkörnern.",
      img: "img/photo-1573080496219-bb080dd4f877.webp" },
    { id: 14, cat: "snacks", name: "Teriyaki-Huhn", weight: 250, price: 8.90,
      badges: [], desc: "Hähnchenschenkel in Teriyaki-Sauce, Sesam und Frühlingszwiebeln.",
      img: "img/photo-1607301406259-dfb186e15de8.webp" },
    { id: 15, cat: "snacks", name: "Miso-Suppe", weight: 300, price: 4.90,
      badges: [], desc: "Klassische Miso-Suppe mit Tofu, Seetang und Frühlingszwiebeln.",
      img: "img/photo-1547592166-23ac45744acd.webp" },
    { id: 16, cat: "snacks", name: "Sojasauce mit Wasabi", weight: 60, price: 0.50,
      badges: [], desc: "Die klassische Kombination für jede Rolle.",
      img: "img/photo-1617196034796-73dfa7b1fd56.webp" }
  ];

  /* ---------- Upsell ---------- */
  const UPSELL = [
    { id: "u1", name: "Sojasauce", price: 0.50 },
    { id: "u2", name: "Ingwer", price: 0.50 },
    { id: "u3", name: "Wasabi", price: 0.50 },
    { id: "u4", name: "Essstäbchen", price: 0 }
  ];

  /* ---------- State ---------- */
  const state = {
    cart: [],
    filter: "all",
    query: "",
    city: "Hamburg",
    promo: null
  };

  /* ---------- DOM refs ---------- */
  const el = (id) => document.getElementById(id);

  const dom = {
    header: el("header"),
    productGrid: el("productGrid"),
    gridEmpty: el("gridEmpty"),
    searchInput: el("searchInput"),
    searchClear: el("searchClear"),
    catsInner: el("catsInner"),
    heroTrack: el("heroTrack"),
    heroDots: el("heroDots"),
    cityBtn: el("cityBtn"),
    cityList: el("cityList"),
    cityLabel: el("cityLabel"),
    cartOpenBtn: el("cartOpenBtn"),
    cartCloseBtn: el("cartCloseBtn"),
    overlay: el("overlay"),
    drawer: el("drawer"),
    drawerBody: el("drawerBody"),
    drawerFoot: el("drawerFoot"),
    cartCount: el("cartCount"),
    cartTotal: el("cartTotal"),
    drawerCount: el("drawerCount"),
    cartEmpty: el("cartEmpty"),
    cartFilled: el("cartFilled"),
    cartList: el("cartList"),
    cartEmptyBtn: el("cartEmptyBtn"),
    freebar: el("freebar"),
    freebarText: el("freebarText"),
    freebarFill: el("freebarFill"),
    upsellGrid: el("upsellGrid"),
    checkoutForm: el("checkoutForm"),
    orderBtn: el("orderBtn"),
    fName: el("fName"),
    fPhone: el("fPhone"),
    fAddress: el("fAddress"),
    errName: el("errName"),
    errPhone: el("errPhone"),
    errAddress: el("errAddress"),
    fPickup: el("fPickup"),
    promoInput: el("promoInput"),
    promoApply: el("promoApply"),
    promoMsg: el("promoMsg"),
    sumItems: el("sumItems"),
    sumDelivery: el("sumDelivery"),
    sumDiscount: el("sumDiscount"),
    discountRow: el("discountRow"),
    sumTotal: el("sumTotal"),
    successModal: el("successModal"),
    orderNumber: el("orderNumber"),
    successText: el("successText"),
    successOk: el("successOk"),
    mobileBar: el("mobileBar"),
    mobileBarCart: el("mobileBarCart"),
    mobileBarCount: el("mobileBarCount"),
    mobileBarTotal: el("mobileBarTotal"),
    year: el("year")
  };

  /* =========================================================
     STORAGE
     ========================================================= */
  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((it) => it && PRODUCTS.some((p) => p.id === Number(it.id)) && Number(it.qty) > 0)
        .map((it) => ({ id: Number(it.id), qty: Math.min(99, Math.floor(Number(it.qty))) }));
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch (e) { /* quota / private mode — silently skip */ }
  }

  function loadCity() {
    try {
      const c = localStorage.getItem(CITY_KEY);
      const allowed = ["Hamburg", "Berlin", "München", "Köln"];
      if (c && allowed.includes(c)) return c;
    } catch (e) { /* ignore */ }
    return "Hamburg";
  }

  function saveCity(city) {
    try { localStorage.setItem(CITY_KEY, city); } catch (e) { /* ignore */ }
  }

  /* =========================================================
     HELPERS
     ========================================================= */
  const getProduct = (id) => PRODUCTS.find((p) => p.id === Number(id)) || null;
  const cartQty = (id) => {
    const it = state.cart.find((c) => c.id === Number(id));
    return it ? it.qty : 0;
  };

  function computeTotals() {
    let itemCents = 0;
    let count = 0;
    state.cart.forEach((c) => {
      const p = getProduct(c.id);
      if (!p) return;
      itemCents += toCents(p.price) * c.qty;
      count += c.qty;
    });
    const freeFromCents = toCents(FREE_DELIVERY_FROM);
    const deliveryCents = dom.fPickup.checked || itemCents >= freeFromCents || count === 0 ? 0 : toCents(DELIVERY_PRICE);
    const discountCents = state.promo ? Math.round(itemCents * state.promo.discount) : 0;
    const totalCents = Math.max(0, itemCents - discountCents) + deliveryCents;
    return {
      items: itemCents / 100,
      count,
      delivery: deliveryCents / 100,
      discount: discountCents / 100,
      total: totalCents / 100
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const BADGE_MAP = {
    hit: { label: "Bestseller", cls: "badge-hit" },
    spicy: { label: "Scharf", cls: "badge-spicy" },
    new: { label: "Neu", cls: "badge-new" }
  };
  const CAT_SET_MAP = { sets: "Set" };

  /* =========================================================
     RENDER PRODUCTS
     ========================================================= */
  function controlHTML(p) {
    const qty = cartQty(p.id);
    if (qty > 0) {
      return `<div class="stepper" data-stepper="${p.id}">
        <button class="stepper-btn" data-dec="${p.id}" aria-label="Eine ${escapeHtml(p.name)} entfernen">−</button>
        <span class="stepper-val">${qty}</span>
        <button class="stepper-btn" data-inc="${p.id}" aria-label="Weitere ${escapeHtml(p.name)} hinzufügen">+</button>
      </div>`;
    }
    return `<button class="add-btn" data-inc="${p.id}" aria-label="${escapeHtml(p.name)} hinzufügen">In den Warenkorb</button>`;
  }

  function renderCardControl(id) {
    const p = getProduct(id);
    if (!p) return;
    const wrap = dom.productGrid.querySelector(`[data-control="${p.id}"]`);
    if (wrap) wrap.innerHTML = controlHTML(p);
  }

  function renderProducts() {
    const q = state.query.trim().toLowerCase();

    const visible = PRODUCTS.filter((p) => {
      const catOk = state.filter === "all" || p.cat === state.filter;
      const text = (p.name + " " + p.desc).toLowerCase();
      const qOk = !q || text.includes(q);
      return catOk && qOk;
    });

    dom.gridEmpty.hidden = visible.length > 0;

    /* Only re-render the whole grid when the item list changes.
       Simple cases: filter/search change which products are shown. */
    dom.productGrid.innerHTML = visible
      .map((p, i) => {
        const badges = (p.badges || [])
          .map((b) => BADGE_MAP[b])
          .filter(Boolean)
          .map((b) => `<span class="badge ${b.cls}">${b.label}</span>`)
          .join("");
        const setBadge = CAT_SET_MAP[p.cat]
          ? `<span class="badge badge-set">${CAT_SET_MAP[p.cat]}</span>`
          : "";
        const control = controlHTML(p);

        return `<article class="card" data-id="${p.id}" style="animation-delay:${Math.min(i * 40, 240)}ms">
          <div class="card-media">
            <div class="card-badges">${badges}${setBadge}</div>
            <img src="${p.img}" alt="${escapeHtml(p.name)}" loading="${i < 4 ? "eager" : "lazy"}" width="800" height="600"
                 onerror="this.onerror=null;this.src='img/set.jpg'">
          </div>
          <div class="card-body">
            <h3 class="card-title">${escapeHtml(p.name)}</h3>
            <span class="card-weight">${p.weight} g</span>
            <p class="card-desc">${escapeHtml(p.desc)}</p>
            <div class="card-foot">
              <span class="card-price">${CURRENCY(p.price)}</span>
              <div data-control="${p.id}">${control}</div>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  /* =========================================================
     CART RENDER
     ========================================================= */
  function renderCart() {
    const t = computeTotals();

    /* counters in the header / mobile bar */
    dom.cartCount.textContent = t.count;
    dom.cartTotal.textContent = CURRENCY(t.items);
    dom.drawerCount.textContent = t.count;
    dom.mobileBarCount.textContent = t.count;
    dom.mobileBarTotal.textContent = CURRENCY(t.items);

    /* empty / filled cart */
    const empty = state.cart.length === 0;
    dom.cartEmpty.hidden = !empty;
    dom.cartFilled.hidden = empty;
    dom.drawerFoot.hidden = empty;
    dom.orderBtn.disabled = empty;

    /* cart items */
    dom.cartList.innerHTML = state.cart
      .map((c) => {
        const p = getProduct(c.id);
        if (!p) return "";
        return `<li class="cart-item">
          <img class="cart-item-img" src="${p.img}" alt="" loading="lazy"
               onerror="this.onerror=null;this.src='img/set.jpg'">
          <div class="cart-item-main">
            <div class="cart-item-top">
              <span class="cart-item-name">${escapeHtml(p.name)}</span>
              <button class="cart-item-remove" data-remove="${p.id}" aria-label="${escapeHtml(p.name)} entfernen">×</button>
            </div>
            <div class="cart-item-bottom">
              <div class="cart-stepper">
                <button data-dec="${p.id}" aria-label="Menge verringern">−</button>
                <span>${c.qty}</span>
                <button data-inc="${p.id}" aria-label="Menge erhöhen">+</button>
              </div>
              <span class="cart-item-price">${CURRENCY(p.price * c.qty)}</span>
            </div>
          </div>
        </li>`;
      })
      .join("");

    /* free-delivery progress bar */
    if (dom.fPickup.checked) {
      dom.freebar.classList.add("is-reached");
      dom.freebarText.innerHTML = "Abholung – keine Liefergebühr";
      dom.freebarFill.style.width = "100%";
    } else if (t.items >= FREE_DELIVERY_FROM) {
      dom.freebar.classList.add("is-reached");
      dom.freebarText.innerHTML = "Kostenlose Lieferung – Ihre Bestellung ist unterwegs 🎉";
      dom.freebarFill.style.width = "100%";
    } else {
      const left = FREE_DELIVERY_FROM - t.items;
      dom.freebar.classList.remove("is-reached");
      dom.freebarText.innerHTML = `Noch <b>${CURRENCY(left)}</b> bis zur kostenlosen Lieferung`;
      dom.freebarFill.style.width = Math.min(100, (t.items / FREE_DELIVERY_FROM) * 100).toFixed(1) + "%";
    }

    /* totals */
    dom.sumItems.textContent = CURRENCY(t.items);
    dom.sumDelivery.textContent = t.delivery === 0 ? "Kostenlos" : CURRENCY(t.delivery);
    dom.discountRow.hidden = t.discount === 0;
    dom.sumDiscount.textContent = "−" + CURRENCY(t.discount);
    dom.sumTotal.textContent = CURRENCY(t.total);

    /* upsell: highlight added items */
    dom.upsellGrid.querySelectorAll("[data-upsell]").forEach((btn) => {
      const id = btn.getAttribute("data-upsell");
      btn.classList.toggle("is-added", cartQty(id) > 0);
      btn.textContent = cartQty(id) > 0 ? "✓" : "Add";
    });
  }

  function renderUpsell() {
    dom.upsellGrid.innerHTML = UPSELL.map(
      (u) => `<div class="upsell-item">
        <div class="upsell-info">
          <span class="upsell-name">${escapeHtml(u.name)}</span>
          <span class="upsell-price">${u.price === 0 ? "gratis" : CURRENCY(u.price)}</span>
        </div>
        <button class="upsell-add" data-upsell="${u.id}">Hinzufügen</button>
      </div>`
    ).join("");
  }

  /* =========================================================
     CART ACTIONS
     ========================================================= */
  function addToCart(id, count) {
    const pid = String(id);
    const product = getProduct(pid);
    const upsell = UPSELL.find((u) => u.id === pid);
    if (!product && !upsell) return;

    const existing = state.cart.find((c) => String(c.id) === pid);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + (count || 1));
    } else {
      state.cart.push({ id: product ? product.id : pid, qty: count || 1 });
    }
    saveCart();
    renderCardControl(pid);
    renderCart();
  }

  function decreaseQty(id) {
    const pid = String(id);
    const idx = state.cart.findIndex((c) => String(c.id) === pid);
    if (idx === -1) return;
    state.cart[idx].qty -= 1;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveCart();
    renderCardControl(pid);
    renderCart();
  }

  function removeItem(id) {
    const pid = String(id);
    state.cart = state.cart.filter((c) => String(c.id) !== pid);
    saveCart();
    renderCardControl(pid);
    renderCart();
  }

  /* =========================================================
     PROMO
     ========================================================= */
  function applyPromo(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) {
      dom.promoMsg.textContent = "Geben Sie einen Promo-Code ein";
      dom.promoMsg.className = "Promo-Nachricht ist Fehler";
      return;
    }
    const found = PROMO_CODES[code];
    if (!found) {
      state.promo = null;
      dom.promoMsg.textContent = "Aktionscode nicht gefunden. Versuchen Sie es mit SELL15";
      dom.promoMsg.className = "Promo-Nachricht ist Fehler";
      renderCart();
      return;
    }
    state.promo = { code, discount: found.discount };
    dom.promoInput.value = code;
    dom.promoMsg.textContent = found.discount > 0
      ? `Aktionscode ${code} angewendet: ${found.label} Rabatt`
      : `Aktionscode ${code} angewendet: Gratisrolle`;
    dom.promoMsg.className = "Promo-Nachricht ist in Ordnung";
    renderCart();
  }

  function clearPromo() {
    state.promo = null;
    dom.promoInput.value = "";
    dom.promoMsg.textContent = "";
    dom.promoMsg.className = "promo-msg";
  }

  /* =========================================================
     DRAWER
     ========================================================= */
  function openDrawer() {
    dom.drawer.classList.add("is-open");
    dom.drawer.setAttribute("aria-hidden", "false");
    dom.mobileBar.classList.add("is-hidden");
    dom.overlay.hidden = false;
    requestAnimationFrame(() => dom.overlay.classList.add("is-visible"));
    document.body.style.overflow = "hidden";
    dom.cartCloseBtn.focus();
  }

  function closeDrawer() {
    dom.drawer.classList.remove("is-open");
    dom.drawer.setAttribute("aria-hidden", "true");
    dom.mobileBar.classList.remove("is-hidden");
    dom.overlay.classList.remove("is-visible");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      if (!dom.overlay.classList.contains("is-visible")) dom.overlay.hidden = true;
    }, 300);
  }

  /* =========================================================
     PHONE MASK
     ========================================================= */
  function applyPhoneMask(input) {
    input.addEventListener("input", function () {
      let digits = input.value.replace(/\D/g, "");
      if (digits.startsWith("49")) digits = digits.slice(2);
      else if (digits.startsWith("0")) digits = digits.slice(1);
      digits = digits.slice(0, 11);

      let out = "+49";
      if (digits.length === 11) {
        out += " " + digits.slice(0, 3) + " " + digits.slice(3, 7) + " " + digits.slice(7, 11);
      } else if (digits.length > 0) {
        out += " " + digits.slice(0, 2);
        if (digits.length > 2) out += " " + digits.slice(2, 6);
        if (digits.length > 6) out += " " + digits.slice(6, 10);
      }

      input.value = digits.length === 0 ? "" : out;
    });

    input.addEventListener("keydown", function (e) {
      const allowed = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Home", "End"];
      if (allowed.includes(e.key)) return;
      if (!/^\d$/.test(e.key) && !(e.ctrlKey || e.metaKey)) e.preventDefault();
    });

    input.addEventListener("focus", function () {
      if (!input.value) input.value = "+49 ";
    });

    input.addEventListener("blur", function () {
      if (input.value === "+49 ") input.value = "";
    });
  }

  function phoneDigits() {
    return dom.fPhone.value.replace(/\D/g, "");
  }

  function nationalPhoneDigits() {
    let digits = phoneDigits();
    if (digits.startsWith("49")) digits = digits.slice(2);
    if (digits.startsWith("0")) digits = digits.slice(1);
    return digits;
  }

  /* =========================================================
     FORM VALIDATION
     ========================================================= */
  function setError(fieldWrap, errorEl, msg) {
    if (msg) {
      fieldWrap.classList.add("has-error");
      errorEl.textContent = msg;
    } else {
      fieldWrap.classList.remove("has-error");
      errorEl.textContent = "";
    }
  }

  function validateForm() {
    let ok = true;

    const nameWrap = dom.fName.closest(".field");
    if (dom.fName.value.trim().length < 2) {
      setError(nameWrap, dom.errName, "Geben Sie Ihren Namen ein");
      ok = false;
    } else {
      setError(nameWrap, dom.errName, "");
    }

    const phoneWrap = dom.fPhone.closest(".field");
    const nationalDigits = nationalPhoneDigits().length;
    if (nationalDigits < 10 || nationalDigits > 11) {
      setError(phoneWrap, dom.errPhone, "Bitte geben Sie eine gültige Telefonnummer mit 10 oder 11 Ziffern ein");
      ok = false;
    } else {
      setError(phoneWrap, dom.errPhone, "");
    }

    const addrWrap = dom.fAddress.closest(".field");
    if (!dom.fPickup.checked && dom.fAddress.value.trim().length < 5) {
      setError(addrWrap, dom.errAddress, "Geben Sie eine Adresse ein oder wählen Sie „Abholung“.");
      ok = false;
    } else {
      setError(addrWrap, dom.errAddress, "");
    }

    return ok;
  }

  /* =========================================================
     ORDER
     ========================================================= */
  function submitOrder() {
    if (state.cart.length === 0) return;

    if (!validateForm()) {
      /* scroll to the first empty field */
      const firstError = dom.drawerBody.querySelector(".has-error input");
      if (firstError) firstError.focus({ preventScroll: false });
      return;
    }

    const t = computeTotals();
    const orderNo = "#" + Math.floor(1000 + Math.random() * 9000);
    const pickup = dom.fPickup.checked;
    const pay = document.querySelector('input[name="pay"]:checked');

    dom.orderNumber.textContent = orderNo;
    dom.successText.textContent = pickup
      ? "Bestellung aufgegeben! Wir sehen uns in etwa 20–30 Minuten im Restaurant."
      : `Bestellung aufgegeben! Wir kochen schon – Ihr Kurier kommt in etwa 45 Minuten.${t.delivery === 0 ? " Die Lieferung ist kostenlos." : ""}`;

    dom.successModal.classList.add("is-open");
    dom.successModal.setAttribute("aria-hidden", "false");

    /* clear the cart after the modal closes */
    state.pendingReset = { orderNo, t, pay: pay ? pay.value : "card" };
  }

  function completeOrder() {
    state.cart = [];
    state.pendingReset = null;
    clearPromo();
    saveCart();
    renderProducts();
    renderCart();
    closeDrawer();
  }

  /* =========================================================
     SEARCH / FILTER
     ========================================================= */
  function setFilter(cat) {
    state.filter = cat;
    dom.catsInner.querySelectorAll(".cat-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-cat") === cat);
    });
    renderProducts();
  }

  function setQuery(q) {
    state.query = q;
    dom.searchClear.hidden = !q;
    renderProducts();
  }

  /* =========================================================
     HERO SLIDER
     ========================================================= */
  let slideIndex = 0;
  let slideCount = 0;
  let slideTimer = null;

  function initSlider() {
    if (!dom.heroTrack) return;
    const slides = Array.from(dom.heroTrack.querySelectorAll("[data-slide]"));
    slideCount = slides.length;
    if (slideCount <= 1) return;

    dom.heroDots.innerHTML = slides
      .map((_, i) => `<button class="hero-dot${i === 0 ? " is-active" : ""}" data-dot="${i}" role="tab" aria-label="Folie ${i + 1}" aria-selected="${i === 0}"></button>`)
      .join("");

    const go = (i) => {
      slideIndex = (i + slideCount) % slideCount;
      dom.heroTrack.style.transform = `translateX(-${slideIndex * 100}%)`;
      dom.heroDots.querySelectorAll("[data-dot]").forEach((d, di) => {
        d.classList.toggle("is-active", di === slideIndex);
        d.setAttribute("aria-selected", String(di === slideIndex));
      });
    };

    const startAuto = () => {
      stopAuto();
      slideTimer = window.setInterval(() => go(slideIndex + 1), 5200);
    };
    const stopAuto = () => {
      if (slideTimer) window.clearInterval(slideTimer);
      slideTimer = null;
    };

    dom.heroDots.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dot]");
      if (!btn) return;
      go(Number(btn.getAttribute("data-dot")));
      startAuto();
    });

    dom.heroTrack.addEventListener("pointerenter", stopAuto);
    dom.heroTrack.addEventListener("pointerleave", startAuto);

    /* swipe on mobile */
    let startX = 0;
    let dragging = false;
    dom.heroTrack.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
      dragging = true;
      stopAuto();
    }, { passive: true });
    dom.heroTrack.addEventListener("touchend", (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = (e.changedTouches[0] ? e.changedTouches[0].clientX : startX) - startX;
      if (Math.abs(dx) > 45) go(slideIndex + (dx < 0 ? 1 : -1));
      startAuto();
    }, { passive: true });

    startAuto();
  }

  /* =========================================================
     CITY
     ========================================================= */
  function setCity(city) {
    state.city = city;
    dom.cityLabel.textContent = city;
    saveCity(city);
    dom.cityList.querySelectorAll("li").forEach((li) => {
      li.setAttribute("aria-selected", String(li.getAttribute("data-city") === city));
    });
  }

  function closeCityList() {
    dom.cityList.classList.remove("is-open");
    dom.cityBtn.setAttribute("aria-expanded", "false");
  }

  function initCity() {
    setCity(loadCity());

    dom.cityBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = dom.cityList.classList.toggle("is-open");
      dom.cityBtn.setAttribute("aria-expanded", String(open));
    });

    dom.cityList.addEventListener("click", (e) => {
      const li = e.target.closest("li[data-city]");
      if (!li) return;
      setCity(li.getAttribute("data-city"));
      closeCityList();
    });

    document.addEventListener("click", closeCityList);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCityList();
    });
  }

  /* =========================================================
     EVENTS
     ========================================================= */
  function bindEvents() {
    /* --- products / cart (event delegation) --- */
    dom.productGrid.addEventListener("click", (e) => {
      const inc = e.target.closest("[data-inc]");
      if (inc) {
        addToCart(inc.getAttribute("data-inc"));
        return;
      }
      const dec = e.target.closest("[data-dec]");
      if (dec) {
        decreaseQty(dec.getAttribute("data-dec"));
      }
    });

    dom.cartList.addEventListener("click", (e) => {
      const inc = e.target.closest("[data-inc]");
      if (inc) { addToCart(inc.getAttribute("data-inc")); return; }
      const dec = e.target.closest("[data-dec]");
      if (dec) { decreaseQty(dec.getAttribute("data-dec")); return; }
      const rem = e.target.closest("[data-remove]");
      if (rem) { removeItem(rem.getAttribute("data-remove")); }
    });

    dom.upsellGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-upsell]");
      if (!btn) return;
      const id = btn.getAttribute("data-upsell");
      if (cartQty(id) > 0) {
        decreaseQty(id);
      } else {
        addToCart(id);
      }
    });

    /* --- open/close the cart --- */
    dom.cartOpenBtn.addEventListener("click", openDrawer);
    dom.mobileBarCart.addEventListener("click", openDrawer);
    dom.cartCloseBtn.addEventListener("click", closeDrawer);
    dom.overlay.addEventListener("click", closeDrawer);

    dom.cartEmptyBtn.addEventListener("click", () => {
      closeDrawer();
      const menu = el("menu");
      if (menu) menu.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    /* --- categories --- */
    dom.catsInner.addEventListener("click", (e) => {
      const tab = e.target.closest(".cat-tab");
      if (!tab) return;
      setFilter(tab.getAttribute("data-cat"));
      tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });

    /* --- search --- */
    dom.searchInput.addEventListener("input", (e) => setQuery(e.target.value));
    dom.searchClear.addEventListener("click", () => {
      dom.searchInput.value = "";
      setQuery("");
      dom.searchInput.focus();
    });

    /* --- promo code --- */
    dom.promoApply.addEventListener("click", () => applyPromo(dom.promoInput.value));
    dom.promoInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyPromo(dom.promoInput.value);
      }
    });

    /* --- form --- */
    dom.fPickup.addEventListener("change", () => {
      const addrField = dom.fAddress.closest(".field");
      addrField.style.display = dom.fPickup.checked ? "none" : "";
      renderCart();
    });

    dom.checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitOrder();
    });

    /* clear errors on input */
    [dom.fName, dom.fPhone, dom.fAddress].forEach((input) => {
      input.addEventListener("input", () => {
        const wrap = input.closest(".field");
        const err = wrap.querySelector(".field-error");
        if (wrap.classList.contains("has-error")) {
          wrap.classList.remove("has-error");
          if (err) err.textContent = "";
        }
      });
    });

    /* --- success modal --- */
    dom.successOk.addEventListener("click", () => {
      dom.successModal.classList.remove("is-open");
      dom.successModal.setAttribute("aria-hidden", "true");
      if (state.pendingReset) completeOrder();
    });

    dom.successModal.addEventListener("click", (e) => {
      if (e.target === dom.successModal) {
        dom.successModal.classList.remove("is-open");
        dom.successModal.setAttribute("aria-hidden", "true");
        if (state.pendingReset) completeOrder();
      }
    });

    /* --- ESC --- */
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (dom.successModal.classList.contains("is-open")) {
        dom.successModal.classList.remove("is-open");
        dom.successModal.setAttribute("aria-hidden", "true");
        if (state.pendingReset) completeOrder();
        return;
      }
      if (dom.drawer.classList.contains("is-open")) closeDrawer();
    });

    /* --- footer links that jump to a category --- */
    document.querySelectorAll("[data-goto]").forEach((a) => {
      a.addEventListener("click", () => {
        setFilter(a.getAttribute("data-goto"));
      });
    });

    /* --- sticky: header shadow on scroll --- */
    window.addEventListener("scroll", () => {
      dom.header.classList.toggle("is-scrolled", window.scrollY > 8);
    }, { passive: true });
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    /* restore the cart */
    state.cart = loadCart();

    /* Search reset: browser autofill / bfcache restore can insert text into
       the field without an input event. Explicitly clear the state BEFORE the
       first render so the full catalog is shown. */
    state.query = "";
    state.filter = "all";
    if (dom.searchInput) {
      dom.searchInput.value = "";
      dom.searchInput.setAttribute("autocomplete", "off");
      dom.searchInput.setAttribute("autocapitalize", "off");
      dom.searchInput.setAttribute("spellcheck", "false");
    }
    if (dom.searchClear) dom.searchClear.hidden = true;
    if (dom.catsInner) {
      dom.catsInner.querySelectorAll(".cat-tab").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-cat") === "all");
      });
    }

    /* year in the footer */
    dom.year.textContent = new Date().getFullYear();

    /* upsell + catalog */
    renderUpsell();
    renderProducts();

    /* phone mask */
    applyPhoneMask(dom.fPhone);

    /* events, slider, city */
    bindEvents();
    initSlider();
    initCity();

    /* initial cart render */
    renderCart();

    /* When returning to the page from bfcache the browser restores the form
       to its initial state — re-sync the search and render again. */
    window.addEventListener("pageshow", (ev) => {
      if (!ev.persisted) return;
      if (dom.searchInput && dom.searchInput.value !== state.query) {
        dom.searchInput.value = "";
        state.query = "";
        dom.searchClear.hidden = true;
      }
      renderProducts();
      renderCart();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
