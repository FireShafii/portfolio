/* =========================================================
   Суши Sell — script.js
   Каталог, фильтры, поиск, корзина, промокод, localStorage
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Constants ---------- */
  const STORAGE_KEY = "sushiSell.cart.v1";
  const CITY_KEY = "sushiSell.city.v1";
  const FREE_DELIVERY_FROM = 1500;
  const DELIVERY_PRICE = 149;
  const PROMO_CODES = {
    SELL15: { discount: 0.15, label: "15%" },
    SELL10: { discount: 0.10, label: "10%" },
    ROLLFREE: { discount: 0.0, label: "подарок" }
  };

  const CURRENCY = (n) => new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " ₽";

  /* ---------- Catalog ---------- */
  const PRODUCTS = [
    { id: 1, cat: "sets", name: "Сет «Дерзкий Sell»", weight: 1100, price: 2190,
      badges: ["hit"], desc: "24 кусочка: Филадельфия, Дракон, Темпура с лососем, Калифорния, запечённый и маки.",
      img: "img/photo-1579871494447-9811cf80d66c.webp" },
    { id: 2, cat: "sets", name: "Сет «Филадельфия Party»", weight: 960, price: 1890,
      badges: ["hit"], desc: "20 кусочков классики: четыре вида Филадельфии с лососем, угрём и сыром cream cheese.",
      img: "img/photo-1617196034796-73dfa7b1fd56.webp" },
    { id: 3, cat: "sets", name: "Сет «Мини Бро»", weight: 520, price: 990,
      badges: ["new"], desc: "8 кусочков — на одного, чтобы не делиться. Филадельфия и Калифорния.",
      img: "img/photo-1583623025817-d180a2221d0a.webp" },
    { id: 4, cat: "baked", name: "Запечённый «Сырный огонь»", weight: 290, price: 399,
      badges: ["spicy"], desc: "Лосось, спайси-соус, сырная шапка и обжаренный лук. Острый и горячий.",
      img: "img/photo-1611143669185-af224c5e3252.webp" },
    { id: 5, cat: "baked", name: "Запечённый «Унаги Кранч»", weight: 300, price: 429,
      badges: ["hit"], desc: "Угорь, соус унаги, сыр и хрустящая темпура. Сладко-солёное сочетание.",
      img: "img/photo-1625938144755-652e08e359b7.webp" },
    { id: 6, cat: "baked", name: "Запечённый «Курица Терійяки»", weight: 280, price: 349,
      badges: [], desc: "Курица терияки, сыр моцарелла, соус спайси и кунжут.",
      img: "img/photo-1607301406259-dfb186e15de8.webp" },
    { id: 7, cat: "cold", name: "Филадельфия классик", weight: 250, price: 439,
      badges: ["hit"], desc: "Лосось, сыр cream cheese, огурец. Эталон, с которого всё начинается.",
      img: "img/photo-1617196035154-1e7e6e28b0db.webp" },
    { id: 8, cat: "cold", name: "Калифорния с крабом", weight: 260, price: 419,
      badges: [], desc: "Краб, авокадо, огурец, икра тобико. Закатываем в рис снаружи.",
      img: "img/photo-1553621042-f6e147245754.webp" },
    { id: 9, cat: "cold", name: "Дракон с угрём", weight: 280, price: 469,
      badges: ["new"], desc: "Угорь, авокадо, огурец, соус унаги. Глянцевый финиш и кунжут.",
      img: "img/photo-1615361200141-f45040f367be.webp" },
    { id: 10, cat: "tempura", name: "Темпура с лососем", weight: 270, price: 449,
      badges: ["spicy"], desc: "Лосось в хрустящей темпуре, спайси-соус, зелёный лук и кунжут.",
      img: "img/photo-1579584425555-c3ce17fd4351.webp" },
    { id: 11, cat: "tempura", name: "Темпура «Креветка XL»", weight: 290, price: 479,
      badges: ["hit"], desc: "Целые тигровые креветки в темпуре, сыр, авокадо и соус спайси.",
      img: "img/photo-1611143669185-af224c5e3252.webp" },
    { id: 12, cat: "tempura", name: "Темпура с курицей", weight: 260, price: 379,
      badges: [], desc: "Курица терияки, сыр, авокадо, спайси-соус. Сытно и по-домашнему.",
      img: "img/photo-1607301406259-dfb186e15de8.webp" },
    { id: 13, cat: "snacks", name: "Картофель по-азиатски", weight: 200, price: 199,
      badges: ["new"], desc: "Хрустящий картофель с соусом спайси и кунжутом.",
      img: "img/photo-1573080496219-bb080dd4f877.webp" },
    { id: 14, cat: "snacks", name: "Курица терияки", weight: 250, price: 349,
      badges: [], desc: "Куриные бёдра в соусе терияки, кунжут и зелёный лук.",
      img: "img/photo-1607301406259-dfb186e15de8.webp" },
    { id: 15, cat: "snacks", name: "Мисо-суп", weight: 300, price: 189,
      badges: [], desc: "Классический мисо-суп с тофу, водорослями и зелёным луком.",
      img: "img/photo-1547592166-23ac45744acd.webp" },
    { id: 16, cat: "snacks", name: "Соевый соус с васаби", weight: 60, price: 39,
      badges: [], desc: "Классическая пара к любому роллу.",
      img: "img/photo-1617196034796-73dfa7b1fd56.webp" }
  ];

  /* ---------- Upsell (допродажи) ---------- */
  const UPSELL = [
    { id: "u1", name: "Соевый соус", price: 39 },
    { id: "u2", name: "Имбирь", price: 39 },
    { id: "u3", name: "Васаби", price: 39 },
    { id: "u4", name: "Палочки", price: 0 }
  ];

  /* ---------- State ---------- */
  const state = {
    cart: [],
    filter: "all",
    query: "",
    city: "Москва",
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
    } catch (e) { /* quota / private mode — молча пропускаем */ }
  }

  function loadCity() {
    try {
      const c = localStorage.getItem(CITY_KEY);
      const allowed = ["Москва", "Красноярск", "Челябинск"];
      if (c && allowed.includes(c)) return c;
    } catch (e) { /* ignore */ }
    return "Москва";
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
    let items = 0;
    let count = 0;
    state.cart.forEach((c) => {
      const p = getProduct(c.id);
      if (!p) return;
      items += p.price * c.qty;
      count += c.qty;
    });
    const delivery = dom.fPickup.checked || items >= FREE_DELIVERY_FROM || count === 0 ? 0 : DELIVERY_PRICE;
    const discount = state.promo ? Math.round(items * state.promo.discount) : 0;
    const total = Math.max(0, items - discount) + delivery;
    return { items, count, delivery, discount, total };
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
    hit: { label: "Хит", cls: "badge-hit" },
    spicy: { label: "Острый", cls: "badge-spicy" },
    new: { label: "Новинка", cls: "badge-new" }
  };
  const CAT_SET_MAP = { sets: "Сет" };

  /* =========================================================
     RENDER PRODUCTS
     ========================================================= */
  function controlHTML(p) {
    const qty = cartQty(p.id);
    if (qty > 0) {
      return `<div class="stepper" data-stepper="${p.id}">
        <button class="stepper-btn" data-dec="${p.id}" aria-label="Убрать одну порцию ${escapeHtml(p.name)}">−</button>
        <span class="stepper-val">${qty}</span>
        <button class="stepper-btn" data-inc="${p.id}" aria-label="Добавить ещё ${escapeHtml(p.name)}">+</button>
      </div>`;
    }
    return `<button class="add-btn" data-inc="${p.id}" aria-label="Добавить ${escapeHtml(p.name)}">В корзину</button>`;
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

    /* Перерисовываем полностью только при смене набора.
       Простые случаи: фильтр/поиск меняют состав списка. */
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
            <span class="card-weight">${p.weight} г</span>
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

    /* счётчики в шапке/моб.баре */
    dom.cartCount.textContent = t.count;
    dom.cartTotal.textContent = CURRENCY(t.items);
    dom.drawerCount.textContent = t.count;
    dom.mobileBarCount.textContent = t.count;
    dom.mobileBarTotal.textContent = CURRENCY(t.items);

    /* пустая / заполненная корзина */
    const empty = state.cart.length === 0;
    dom.cartEmpty.hidden = !empty;
    dom.cartFilled.hidden = empty;
    dom.drawerFoot.hidden = empty;
    dom.orderBtn.disabled = empty;

    /* список позиций */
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
              <button class="cart-item-remove" data-remove="${p.id}" aria-label="Удалить ${escapeHtml(p.name)}">×</button>
            </div>
            <div class="cart-item-bottom">
              <div class="cart-stepper">
                <button data-dec="${p.id}" aria-label="Уменьшить">−</button>
                <span>${c.qty}</span>
                <button data-inc="${p.id}" aria-label="Увеличить">+</button>
              </div>
              <span class="cart-item-price">${CURRENCY(p.price * c.qty)}</span>
            </div>
          </div>
        </li>`;
      })
      .join("");

    /* шкала до бесплатной доставки */
    if (dom.fPickup.checked) {
      dom.freebar.classList.add("is-reached");
      dom.freebarText.innerHTML = "Самовывоз — без платы за доставку";
      dom.freebarFill.style.width = "100%";
    } else if (t.items >= FREE_DELIVERY_FROM) {
      dom.freebar.classList.add("is-reached");
      dom.freebarText.innerHTML = "Доставка бесплатно, уже в пути вкус 🎉";
      dom.freebarFill.style.width = "100%";
    } else {
      const left = FREE_DELIVERY_FROM - t.items;
      dom.freebar.classList.remove("is-reached");
      dom.freebarText.innerHTML = `До бесплатной доставки осталось <b>${CURRENCY(left)}</b>`;
      dom.freebarFill.style.width = Math.min(100, (t.items / FREE_DELIVERY_FROM) * 100).toFixed(1) + "%";
    }

    /* итоги */
    dom.sumItems.textContent = CURRENCY(t.items);
    dom.sumDelivery.textContent = t.delivery === 0 ? "Бесплатно" : CURRENCY(t.delivery);
    dom.discountRow.hidden = t.discount === 0;
    dom.sumDiscount.textContent = "−" + CURRENCY(t.discount);
    dom.sumTotal.textContent = CURRENCY(t.total);

    /* допродажи: подсветить добавленные */
    dom.upsellGrid.querySelectorAll("[data-upsell]").forEach((btn) => {
      const id = btn.getAttribute("data-upsell");
      btn.classList.toggle("is-added", cartQty(id) > 0);
      btn.textContent = cartQty(id) > 0 ? "✓" : "Добавить";
    });
  }

  function renderUpsell() {
    dom.upsellGrid.innerHTML = UPSELL.map(
      (u) => `<div class="upsell-item">
        <div class="upsell-info">
          <span class="upsell-name">${escapeHtml(u.name)}</span>
          <span class="upsell-price">${u.price === 0 ? "бесплатно" : CURRENCY(u.price)}</span>
        </div>
        <button class="upsell-add" data-upsell="${u.id}">Добавить</button>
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
      dom.promoMsg.textContent = "Введи промокод";
      dom.promoMsg.className = "promo-msg is-err";
      return;
    }
    const found = PROMO_CODES[code];
    if (!found) {
      state.promo = null;
      dom.promoMsg.textContent = "Промокод не найден. Попробуй SELL15";
      dom.promoMsg.className = "promo-msg is-err";
      renderCart();
      return;
    }
    state.promo = { code, discount: found.discount };
    dom.promoInput.value = code;
    dom.promoMsg.textContent = found.discount > 0
      ? `Промокод ${code} применён: скидка ${found.label}`
      : `Промокод ${code} применён: ролл в подарок`;
    dom.promoMsg.className = "promo-msg is-ok";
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
      if (digits.startsWith("8")) digits = "7" + digits.slice(1);
      if (!digits.startsWith("7")) digits = "7" + digits;
      digits = digits.slice(0, 11);

      let out = "+7";
      if (digits.length > 1) out += " (" + digits.slice(1, 4);
      if (digits.length >= 5) out += ") " + digits.slice(4, 7);
      if (digits.length >= 8) out += "-" + digits.slice(7, 9);
      if (digits.length >= 10) out += "-" + digits.slice(9, 11);

      input.value = digits.length === 1 ? "" : out;
    });

    input.addEventListener("keydown", function (e) {
      const allowed = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Home", "End"];
      if (allowed.includes(e.key)) return;
      if (!/^\d$/.test(e.key) && !(e.ctrlKey || e.metaKey)) e.preventDefault();
    });

    input.addEventListener("focus", function () {
      if (!input.value) input.value = "+7 (";
    });

    input.addEventListener("blur", function () {
      if (input.value === "+7 (") input.value = "";
    });
  }

  function phoneDigits() {
    return dom.fPhone.value.replace(/\D/g, "");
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
      setError(nameWrap, dom.errName, "Укажи имя");
      ok = false;
    } else {
      setError(nameWrap, dom.errName, "");
    }

    const phoneWrap = dom.fPhone.closest(".field");
    if (phoneDigits().length !== 11) {
      setError(phoneWrap, dom.errPhone, "Номер должен содержать 11 цифр");
      ok = false;
    } else {
      setError(phoneWrap, dom.errPhone, "");
    }

    const addrWrap = dom.fAddress.closest(".field");
    if (!dom.fPickup.checked && dom.fAddress.value.trim().length < 5) {
      setError(addrWrap, dom.errAddress, "Укажи адрес или выбери самовывоз");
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
      /* доскроллить до первого незаполненного поля */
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
      ? "Заказ принят! Ждём тебя в заведении примерно через 20–30 минут."
      : `Заказ принят! Уже готовим — курьер приедет примерно за 45 минут.${t.delivery === 0 ? " Доставка бесплатная." : ""}`;

    dom.successModal.classList.add("is-open");
    dom.successModal.setAttribute("aria-hidden", "false");

    /* после закрытия модалки корзина очищается */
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
      .map((_, i) => `<button class="hero-dot${i === 0 ? " is-active" : ""}" data-dot="${i}" role="tab" aria-label="Слайд ${i + 1}" aria-selected="${i === 0}"></button>`)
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

    /* свайп на мобильных */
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
    /* --- товары / корзина (делегирование) --- */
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

    /* --- открытие/закрытие корзины --- */
    dom.cartOpenBtn.addEventListener("click", openDrawer);
    dom.mobileBarCart.addEventListener("click", openDrawer);
    dom.cartCloseBtn.addEventListener("click", closeDrawer);
    dom.overlay.addEventListener("click", closeDrawer);

    dom.cartEmptyBtn.addEventListener("click", () => {
      closeDrawer();
      const menu = el("menu");
      if (menu) menu.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    /* --- категории --- */
    dom.catsInner.addEventListener("click", (e) => {
      const tab = e.target.closest(".cat-tab");
      if (!tab) return;
      setFilter(tab.getAttribute("data-cat"));
      tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });

    /* --- поиск --- */
    dom.searchInput.addEventListener("input", (e) => setQuery(e.target.value));
    dom.searchClear.addEventListener("click", () => {
      dom.searchInput.value = "";
      setQuery("");
      dom.searchInput.focus();
    });

    /* --- промокод --- */
    dom.promoApply.addEventListener("click", () => applyPromo(dom.promoInput.value));
    dom.promoInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyPromo(dom.promoInput.value);
      }
    });

    /* --- форма --- */
    dom.fPickup.addEventListener("change", () => {
      const addrField = dom.fAddress.closest(".field");
      addrField.style.display = dom.fPickup.checked ? "none" : "";
      renderCart();
    });

    dom.checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitOrder();
    });

    /* сброс ошибки при вводе */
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

    /* --- модалка успеха --- */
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

    /* --- ссылки «перейти в категорию» в футере --- */
    document.querySelectorAll("[data-goto]").forEach((a) => {
      a.addEventListener("click", () => {
        setFilter(a.getAttribute("data-goto"));
      });
    });

    /* --- sticky: тень у шапки при скролле --- */
    window.addEventListener("scroll", () => {
      dom.header.classList.toggle("is-scrolled", window.scrollY > 8);
    }, { passive: true });
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    /* восстановить корзину */
    state.cart = loadCart();

    /* Сброс поиска: браузерное автозаполнение / восстановление из bfcache
       может вставить текст в поле без события input. Явно очищаем состояние
       ДО первого рендера, чтобы каталог показался полностью. */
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

    /* год в футере */
    dom.year.textContent = new Date().getFullYear();

    /* допродажи + каталог */
    renderUpsell();
    renderProducts();

    /* маска телефона */
    applyPhoneMask(dom.fPhone);

    /* события, слайдер, город */
    bindEvents();
    initSlider();
    initCity();

    /* первичная отрисовка корзины */
    renderCart();

    /* При возврате на страницу из bfcache браузер восстанавливает форму
       в исходном состоянии — повторно синхронизируем поиск и перерисовываем. */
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
