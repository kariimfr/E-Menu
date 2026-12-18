/* ============================================================
   E-Menu — Katalog Kuliner (Food Blog)
   Ambil 50 resep DummyJSON, filter + cari, modal detail,
   keranjang bersama (keranjang.js), dan pesan via WhatsApp.
   ============================================================ */
(function () {
  "use strict";

  var API_URL =
    "https://dummyjson.com/recipes?limit=50&select=name,image,cuisine,mealType,rating,reviewCount,prepTimeMinutes,cookTimeMinutes,servings,caloriesPerServing,difficulty,ingredients";

  var cart = window.FoodBlogCart;
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var MEAL_ID = {
    Breakfast: "Sarapan",
    Lunch: "Makan Siang",
    Dinner: "Makan Malam",
    Snack: "Camilan",
    Snacks: "Camilan",
    Dessert: "Penutup",
    Beverage: "Minuman",
    Appetizer: "Pembuka",
    "Side Dish": "Lauk Pendamping",
  };

  var DIFFICULTY_ID = {
    Easy: "Mudah",
    Medium: "Sedang",
    Hard: "Sulit",
  };

  /* Kategori waktu makan (sama dengan section Kategori Kuliner di beranda) */
  var MEAL_FILTERS = [
    { slug: "sarapan", label: "Sarapan", types: ["Breakfast"] },
    { slug: "makan-siang", label: "Makan Siang", types: ["Lunch"] },
    { slug: "makan-malam", label: "Makan Malam", types: ["Dinner"] },
    { slug: "camilan", label: "Camilan", types: ["Snack", "Snacks"] },
    { slug: "minuman", label: "Minuman", types: ["Beverage"] },
    { slug: "penutup", label: "Penutup", types: ["Dessert"] },
  ];

  /* Alias pencarian jenis masakan (Indonesia) */
  var CUISINE_ALIAS = {
    Italian: ["Italia"],
    Pakistani: ["Pakistan"],
    Japanese: ["Jepang"],
    Mexican: ["Meksiko"],
    Asian: ["Asia"],
    Mediterranean: ["Mediterania"],
    Brazilian: ["Brasil"],
    Greek: ["Yunani"],
    Indian: ["India"],
    Moroccan: ["Maroko"],
    Thai: ["Thailand"],
    American: ["Amerika"],
    Cocktail: ["Koktail"],
    Hawaiian: ["Hawaii"],
    Korean: ["Korea"],
    Lebanese: ["Lebanon"],
    Russian: ["Rusia"],
    Spanish: ["Spanyol"],
    Turkish: ["Turki"],
    Vietnamese: ["Vietnam"],
  };

  /* Alias pencarian waktu makan (Indonesia + Inggris) */
  var MEAL_ALIAS = {
    Breakfast: ["sarapan", "breakfast", "pagi"],
    Lunch: ["makan siang", "siang", "lunch"],
    Dinner: ["makan malam", "malam", "dinner"],
    Snack: ["camilan", "snack", "snacks", "kudapan"],
    Snacks: ["camilan", "snack", "snacks", "kudapan"],
    Dessert: ["penutup", "dessert", "manis"],
    Beverage: ["minuman", "beverage", "minum"],
    Appetizer: ["pembuka", "appetizer"],
    "Side Dish": ["lauk", "lauk pendamping", "side dish"],
  };

  var ICON_STAR =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z"/></svg>';
  var ICON_WA =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.44.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>';

  /* ---------- State ---------- */
  var state = {
    recipes: [],
    filtered: [],
    loading: true,
    error: false,
    query: "",
    cuisine: "Semua",
    meal: "semua",
    detail: null,
    qty: 1,
  };

  var els = {};
  var lastFocus = null;

  /* ---------- Utilitas ---------- */
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function formatPrice(value) {
    if (cart && cart.formatRupiah) return cart.formatRupiah(value);
    return "Rp " + Math.round(Number(value) || 0).toLocaleString("id-ID");
  }

  function mealLabels(recipe) {
    return (recipe.mealType || []).map(function (m) {
      return MEAL_ID[m] || m;
    });
  }

  function waGeneral() {
    return cart && cart.waGeneralLink
      ? cart.waGeneralLink()
      : "https://wa.me/62895340248608";
  }

  function waOrder(recipe, qty) {
    if (cart && cart.waOrderLink) {
      return cart.waOrderLink({
        name: recipe.name,
        price: recipe.price,
        qty: qty,
      });
    }
    return waGeneral();
  }

  /* Teks pencarian: nama + jenis masakan + waktu makan, plus alias Indonesianya */
  function buildSearchText(recipe) {
    var parts = [recipe.name, recipe.cuisine];
    (CUISINE_ALIAS[recipe.cuisine] || []).forEach(function (alias) {
      parts.push(alias);
    });
    (recipe.mealType || []).forEach(function (m) {
      parts.push(m);
      (MEAL_ALIAS[m] || []).forEach(function (alias) {
        parts.push(alias);
      });
    });
    return parts.join(" ").toLowerCase();
  }

  function mealFilterBySlug(slug) {
    return (
      MEAL_FILTERS.find(function (f) {
        return f.slug === slug;
      }) || null
    );
  }

  /* Terima slug ("makan-siang"), label ("Makan Siang"), atau variasi kapital/spasi */
  function normalizeMealSlug(raw) {
    if (raw == null) return "semua";
    var norm = String(raw)
      .trim()
      .toLowerCase()
      .replace(/[\s_]+/g, "-");
    if (norm === "" || norm === "semua" || norm === "all") return "semua";
    var found = mealFilterBySlug(norm);
    if (!found) {
      var byLabel = MEAL_FILTERS.find(function (f) {
        return f.label.toLowerCase().replace(/[\s_]+/g, "-") === norm;
      });
      found = byLabel || null;
    }
    return found ? found.slug : "semua";
  }

  function mealLabel(slug) {
    var found = mealFilterBySlug(slug);
    return found ? found.label : "";
  }

  function mealMatches(recipe, slug) {
    var filter = mealFilterBySlug(slug);
    if (!filter) return true;
    return (recipe.mealType || []).some(function (m) {
      return filter.types.indexOf(m) !== -1;
    });
  }

  function normalizeRecipe(raw) {
    var price =
      cart && cart.estimasiHarga
        ? cart.estimasiHarga(raw)
        : 12000 +
          ((Number(raw.prepTimeMinutes) || 0) +
            (Number(raw.cookTimeMinutes) || 0)) *
            500 +
          (Number(raw.caloriesPerServing) || 0) * 15;
    if (!(cart && cart.estimasiHarga)) price = Math.round(price / 500) * 500;
    var recipe = {
      id: raw.id,
      name: String(raw.name || "Hidangan"),
      image: String(raw.image || ""),
      cuisine: String(raw.cuisine || "Lainnya"),
      mealType: Array.isArray(raw.mealType) ? raw.mealType : [],
      rating: Number(raw.rating) || 0,
      reviewCount: Number(raw.reviewCount) || 0,
      prepTimeMinutes: Number(raw.prepTimeMinutes) || 0,
      cookTimeMinutes: Number(raw.cookTimeMinutes) || 0,
      servings: Number(raw.servings) || 0,
      caloriesPerServing: Number(raw.caloriesPerServing) || 0,
      difficulty: String(raw.difficulty || "Medium"),
      ingredients: Array.isArray(raw.ingredients) ? raw.ingredients : [],
      price: price,
    };
    recipe.searchText = buildSearchText(recipe);
    return recipe;
  }

  function attachImageFallback(img, wrapper) {
    img.addEventListener("error", function () {
      if (img.parentNode) img.parentNode.removeChild(img);
      wrapper.classList.add("media-fallback");
    });
    if (img.complete && img.naturalWidth === 0) {
      img.dispatchEvent(new Event("error"));
    }
  }

  /* ---------- Render: skeleton ---------- */
  function renderSkeleton() {
    els.grid.innerHTML = "";
    els.grid.setAttribute("aria-busy", "true");
    var markup =
      '<div class="skeleton-body">' +
      '<div class="sk-line w30"></div>' +
      '<div class="sk-line w80"></div>' +
      '<div class="sk-line w60"></div>' +
      '<div class="sk-line sk-lg"></div>' +
      '<div class="sk-line sk-btn"></div>' +
      "</div>";
    for (var i = 0; i < 8; i++) {
      var card = document.createElement("div");
      card.className = "catalog-skeleton";
      card.setAttribute("aria-hidden", "true");
      card.innerHTML = '<div class="skeleton-media"></div>' + markup;
      els.grid.appendChild(card);
    }
  }

  /* ---------- Render: chips kategori ---------- */
  function buildChips() {
    if (!els.chips) return;
    var counts = {};
    state.recipes.forEach(function (r) {
      counts[r.cuisine] = (counts[r.cuisine] || 0) + 1;
    });
    var cuisines = Object.keys(counts).sort(function (a, b) {
      if (counts[b] !== counts[a]) return counts[b] - counts[a];
      return a.localeCompare(b);
    });

    els.chips.innerHTML = "";
    ["Semua"].concat(cuisines).forEach(function (name) {
      var chip = el("button", "chip", name);
      chip.type = "button";
      chip.setAttribute("data-cuisine", name);
      var active = name === state.cuisine;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
      els.chips.appendChild(chip);
    });
  }

  function syncChips() {
    if (!els.chips) return;
    Array.prototype.forEach.call(els.chips.children, function (chip) {
      var active = chip.getAttribute("data-cuisine") === state.cuisine;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ---------- Render: chip waktu makan (kategori) ---------- */
  function buildMealChips() {
    if (!els.mealChips) return;
    els.mealChips.innerHTML = "";
    [{ slug: "semua", label: "Semua" }]
      .concat(MEAL_FILTERS)
      .forEach(function (item) {
        var chip = el("button", "chip", item.label);
        chip.type = "button";
        chip.setAttribute("data-meal", item.slug);
        var active = item.slug === state.meal;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", active ? "true" : "false");
        els.mealChips.appendChild(chip);
      });
  }

  function syncMealChips() {
    if (!els.mealChips) return;
    Array.prototype.forEach.call(els.mealChips.children, function (chip) {
      var active = chip.getAttribute("data-meal") === state.meal;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ---------- Render: kartu ---------- */
  function buildCard(recipe) {
    var card = el("article", "card card-dish catalog-card");
    card.setAttribute("data-id", String(recipe.id));

    var media = el("div", "card-media");
    var mediaBtn = el("button", "card-media-btn");
    mediaBtn.type = "button";
    mediaBtn.setAttribute("data-open-detail", "");
    mediaBtn.setAttribute("aria-label", "Lihat detail " + recipe.name);
    var img = document.createElement("img");
    img.src = recipe.image;
    img.alt = recipe.name;
    img.width = 600;
    img.height = 450;
    img.loading = "lazy";
    img.decoding = "async";
    attachImageFallback(img, media);
    mediaBtn.appendChild(img);
    media.appendChild(mediaBtn);

    var body = el("div", "card-body");
    var primaryMeal = mealLabels(recipe)[0] || "Hidangan";
    body.appendChild(
      el("p", "card-meta", recipe.cuisine + " · " + primaryMeal)
    );
    body.appendChild(el("h3", "card-title", recipe.name));

    var rating = el("p", "card-rating");
    var ratingIcon = el("span", "card-rating-icon");
    ratingIcon.innerHTML = ICON_STAR;
    rating.appendChild(ratingIcon);
    rating.appendChild(el("strong", "", recipe.rating.toFixed(1)));
    rating.appendChild(el("span", "", "(" + recipe.reviewCount + " ulasan)"));
    body.appendChild(rating);

    var price = el("div", "card-price");
    price.appendChild(el("span", "", "Harga perkiraan"));
    price.appendChild(el("strong", "", formatPrice(recipe.price)));
    body.appendChild(price);

    var actions = el("div", "card-actions");
    var addBtn = el("button", "btn btn-primary btn-sm", "Tambah ke Keranjang");
    addBtn.type = "button";
    addBtn.setAttribute("data-add", "");
    addBtn.setAttribute("data-id", String(recipe.id));
    addBtn.setAttribute(
      "aria-label",
      "Tambah " + recipe.name + " ke keranjang"
    );
    actions.appendChild(addBtn);

    var waBtn = el("a", "btn btn-outline-dark btn-sm card-wa");
    waBtn.href = waOrder(recipe, 1);
    waBtn.target = "_blank";
    waBtn.rel = "noopener noreferrer";
    waBtn.setAttribute("aria-label", "Pesan " + recipe.name + " via WhatsApp");
    waBtn.innerHTML = ICON_WA + "<span>Pesan via WhatsApp</span>";
    actions.appendChild(waBtn);

    body.appendChild(actions);
    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function animateCards() {
    if (!window.anime || reduceMotion) return;
    var cards = els.grid.querySelectorAll(".catalog-card");
    if (!cards.length) return;
    window.anime({
      targets: cards,
      opacity: [0, 1],
      translateY: [16, 0],
      duration: 480,
      delay: window.anime.stagger(28),
      easing: "easeOutCubic",
      complete: function (anim) {
        anim.animatables.forEach(function (a) {
          a.target.style.opacity = "";
          a.target.style.transform = "";
        });
      },
    });
  }

  function renderGrid() {
    els.grid.innerHTML = "";

    if (state.error) return;

    if (!state.filtered.length) {
      els.empty.hidden = false;
      els.grid.setAttribute("aria-busy", "false");
      var parts = [];
      if (state.query) parts.push('kata kunci "' + state.query + '"');
      if (state.cuisine !== "Semua") parts.push("jenis masakan " + state.cuisine);
      if (state.meal !== "semua") parts.push("kategori " + mealLabel(state.meal));
      var joined =
        parts.length > 1
          ? parts.slice(0, -1).join(", ") + " dan " + parts[parts.length - 1]
          : parts[0] || "";
      els.emptyText.textContent = parts.length
        ? "Tidak ada hidangan yang cocok dengan " + joined + ". Coba kata kunci lain atau lihat semua menu."
        : "Coba kata kunci lain atau pilih jenis masakan yang berbeda.";
      return;
    }

    els.empty.hidden = true;
    var frag = document.createDocumentFragment();
    state.filtered.forEach(function (recipe) {
      frag.appendChild(buildCard(recipe));
    });
    els.grid.appendChild(frag);
    els.grid.setAttribute("aria-busy", "false");
    animateCards();
  }

  function renderCount() {
    if (!els.count) return;
    if (state.loading) {
      els.count.textContent = "Memuat katalog...";
      return;
    }
    if (state.error) {
      els.count.textContent = "Katalog belum tersedia.";
      return;
    }
    var total = state.recipes.length;
    var shown = state.filtered.length;
    var info = "";
    if (state.query) info += " · kata kunci “" + esc(state.query) + "”";
    if (state.cuisine !== "Semua") info += " · " + esc(state.cuisine);
    if (state.meal !== "semua") info += " · kategori " + esc(mealLabel(state.meal));
    els.count.innerHTML =
      "Menampilkan <strong>" +
      shown +
      "</strong> dari " +
      total +
      " hidangan" +
      info;
  }

  function applyFilters() {
    /* Pencarian per kata (AND): cocok ke nama, jenis masakan, atau waktu makan */
    var tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    state.filtered = state.recipes.filter(function (r) {
      var matchQuery =
        !tokens.length ||
        tokens.every(function (token) {
          return r.searchText.indexOf(token) !== -1;
        });
      var matchCuisine =
        state.cuisine === "Semua" || r.cuisine === state.cuisine;
      var matchMeal = state.meal === "semua" || mealMatches(r, state.meal);
      return matchQuery && matchCuisine && matchMeal;
    });
    renderGrid();
    renderCount();
  }

  /* ---------- Ambil data ---------- */
  function loadRecipes() {
    state.loading = true;
    state.error = false;
    state.recipes = [];
    state.filtered = [];
    els.error.hidden = true;
    els.empty.hidden = true;
    renderSkeleton();
    renderCount();

    fetch(API_URL)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.recipes)) {
          throw new Error("Format data tidak dikenali");
        }
        state.loading = false;
        state.recipes = data.recipes.map(normalizeRecipe);
        buildChips();
        applyFilters();
        openFromUrl();
      })
      .catch(function () {
        state.loading = false;
        state.error = true;
        state.filtered = [];
        els.grid.innerHTML = "";
        els.grid.setAttribute("aria-busy", "false");
        els.error.hidden = false;
        els.empty.hidden = true;
        renderCount();
      });
  }

  /* ---------- Keranjang ---------- */
  function findRecipe(id) {
    return state.recipes.find(function (r) {
      return String(r.id) === String(id);
    });
  }

  function addToCart(recipe, qty) {
    if (!cart || !recipe) return;
    cart.add(
      {
        id: recipe.id,
        name: recipe.name,
        image: recipe.image,
        cuisine: recipe.cuisine,
        price: recipe.price,
      },
      qty || 1
    );
  }

  /* ---------- URL (?kategori=<slug>&menu=<id>) ---------- */
  function buildUrl(menuId) {
    var params = new URLSearchParams();
    if (state.meal && state.meal !== "semua") params.set("kategori", state.meal);
    if (menuId != null) params.set("menu", String(menuId));
    var qs = params.toString();
    return window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
  }

  function syncUrl(menuId) {
    if (!window.history || !window.history.replaceState) return;
    try {
      window.history.replaceState(null, "", buildUrl(menuId));
    } catch (err) {
      /* abaikan bila history tidak tersedia */
    }
  }

  /* Rapikan ?kategori= di URL saat halaman dibuka (label/kapital -> slug, nilai asing -> hapus) */
  function normalizeUrlOnLoad() {
    if (!window.history || !window.history.replaceState) return;
    var params = new URLSearchParams(window.location.search);
    if (!params.has("kategori")) return;
    var raw = params.get("kategori");
    var norm = normalizeMealSlug(raw);
    if (norm === raw) return;
    if (norm === "semua") params.delete("kategori");
    else params.set("kategori", norm);
    var qs = params.toString();
    try {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + (qs ? "?" + qs : "") + window.location.hash
      );
    } catch (err) {
      /* abaikan */
    }
  }

  /* ---------- Modal detail ---------- */

  function fillModal(recipe) {
    /* Media */
    els.modalMedia.className = "modal-media";
    els.modalMedia.innerHTML = "";
    var img = document.createElement("img");
    img.src = recipe.image;
    img.alt = recipe.name;
    img.width = 900;
    img.height = 675;
    attachImageFallback(img, els.modalMedia);
    els.modalMedia.appendChild(img);

    /* Tag */
    var tags = [];
    tags.push(recipe.cuisine);
    mealLabels(recipe).forEach(function (m) {
      if (tags.indexOf(m) === -1) tags.push(m);
    });
    tags.push(DIFFICULTY_ID[recipe.difficulty] || recipe.difficulty);

    var firstIngredients = recipe.ingredients.slice(0, 10);
    var remaining = recipe.ingredients.length - firstIngredients.length;
    var totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

    var html = "";
    html += '<div class="modal-tags">';
    tags.forEach(function (t) {
      html += '<span class="modal-tag">' + esc(t) + "</span>";
    });
    html += "</div>";
    html += '<h2 class="modal-title" id="modal-title">' + esc(recipe.name) + "</h2>";
    html +=
      '<p class="modal-rating">' +
      '<span class="card-rating-icon">' +
      ICON_STAR +
      "</span>" +
      "<strong>" +
      recipe.rating.toFixed(1) +
      "</strong>" +
      "<span>· " +
      recipe.reviewCount +
      " ulasan</span>" +
      "</p>";
    html += '<div class="modal-stats">';
    html +=
      '<div class="modal-stat"><span>Waktu</span><strong>' +
      totalTime +
      " mnt</strong></div>";
    html +=
      '<div class="modal-stat"><span>Porsi</span><strong>' +
      recipe.servings +
      " porsi</strong></div>";
    html +=
      '<div class="modal-stat"><span>Kalori</span><strong>' +
      recipe.caloriesPerServing +
      " kkal</strong></div>";
    html +=
      '<div class="modal-stat"><span>Tingkat</span><strong>' +
      esc(DIFFICULTY_ID[recipe.difficulty] || recipe.difficulty) +
      "</strong></div>";
    html += "</div>";

    html += '<h3 class="modal-section-title">Bahan-bahan</h3>';
    html += '<ul class="modal-ingredients">';
    firstIngredients.forEach(function (ing) {
      html += "<li>" + esc(ing) + "</li>";
    });
    html += "</ul>";
    if (remaining > 0) {
      html +=
        '<p class="modal-more-ing">+' +
        remaining +
        " bahan lainnya</p>";
    }

    html += '<div class="modal-buy">';
    html += '<div class="modal-price-row">';
    html +=
      '<div class="modal-price-label"><span>Harga perkiraan</span><strong>' +
      esc(formatPrice(recipe.price)) +
      "</strong></div>";
    html +=
      '<div class="modal-subtotal">Subtotal <strong id="modal-subtotal">' +
      esc(formatPrice(recipe.price)) +
      "</strong></div>";
    html += "</div>";
    html += '<div class="modal-controls">';
    html += '<div class="qty-stepper" role="group" aria-label="Jumlah pesanan">';
    html +=
      '<button type="button" data-qty="dec" aria-label="Kurangi jumlah" disabled>&minus;</button>';
    html += '<output id="modal-qty" aria-live="polite">1</output>';
    html +=
      '<button type="button" data-qty="inc" aria-label="Tambah jumlah">+</button>';
    html += "</div>";
    html +=
      '<button class="btn btn-primary" id="modal-add" type="button">Tambah ke Keranjang</button>';
    html += "</div>";
    html +=
      '<a class="btn btn-outline-dark modal-wa" id="modal-wa" href="' +
      esc(waOrder(recipe, 1)) +
      '" target="_blank" rel="noopener noreferrer">' +
      ICON_WA +
      "<span>Pesan via WhatsApp</span></a>";
    html += "</div>";

    els.modalContent.innerHTML = html;
  }

  function updateModalQty() {
    var recipe = state.detail;
    if (!recipe) return;
    var qtyEl = document.getElementById("modal-qty");
    var subEl = document.getElementById("modal-subtotal");
    var decBtn = els.modalContent.querySelector('[data-qty="dec"]');
    var incBtn = els.modalContent.querySelector('[data-qty="inc"]');
    var waEl = document.getElementById("modal-wa");
    if (qtyEl) qtyEl.textContent = String(state.qty);
    if (subEl) subEl.textContent = formatPrice(recipe.price * state.qty);
    if (decBtn) decBtn.disabled = state.qty <= 1;
    if (incBtn) incBtn.disabled = state.qty >= (cart ? cart.MAX_QTY : 99);
    if (waEl) waEl.href = waOrder(recipe, state.qty);
  }

  function openModal(id, fromUrl) {
    var recipe = findRecipe(id);
    if (!recipe) return false;
    state.detail = recipe;
    state.qty = 1;
    lastFocus = document.activeElement;
    fillModal(recipe);
    els.modal.classList.add("is-open");
    els.modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (!fromUrl) syncUrl(recipe.id);
    window.setTimeout(function () {
      if (els.modalCard) els.modalCard.focus({ preventScroll: true });
    }, 60);
    return true;
  }

  function closeModal() {
    if (!els.modal || !els.modal.classList.contains("is-open")) return;
    els.modal.classList.remove("is-open");
    els.modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    state.detail = null;
    syncUrl(null);
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function openFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var menuId = params.get("menu");
    if (!menuId) return;
    var opened = openModal(menuId, true);
    if (!opened) syncUrl(null);
  }

  /* ---------- Navigasi header (hamburger + dropdown) ---------- */
  function initHeaderNav() {
    var navToggle = document.querySelector(".nav-toggle");
    var primaryNav = document.getElementById("primary-nav");
    var dropdown = document.querySelector(".nav-dropdown");
    var dropdownToggle = document.querySelector(".dropdown-toggle");

    function closeNav() {
      if (!primaryNav || !navToggle) return;
      primaryNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Buka menu navigasi");
    }

    function closeDropdown() {
      if (!dropdown || !dropdownToggle) return;
      dropdown.classList.remove("is-open");
      dropdownToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", function () {
        var open = primaryNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
        navToggle.setAttribute(
          "aria-label",
          open ? "Tutup menu navigasi" : "Buka menu navigasi"
        );
      });
    }

    if (dropdown && dropdownToggle) {
      dropdownToggle.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = dropdown.classList.toggle("is-open");
        dropdownToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("click", function (e) {
        if (!dropdown.contains(e.target)) closeDropdown();
      });
    }

    document.addEventListener("click", function (e) {
      if (
        primaryNav &&
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeNav();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeNav();
        closeDropdown();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 991) {
        closeNav();
        closeDropdown();
      }
    });

    var jump = document.getElementById("catalog-search-jump");
    if (jump && els.search) {
      jump.addEventListener("click", function () {
        var top =
          els.search.getBoundingClientRect().top + window.pageYOffset - 120;
        window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
        els.search.focus({ preventScroll: true });
      });
    }
  }

  /* ---------- Inisialisasi ---------- */
  function init() {
    els.grid = document.getElementById("catalog-grid");
    els.chips = document.getElementById("catalog-chips");
    els.mealChips = document.getElementById("catalog-meal-chips");
    els.search = document.getElementById("catalog-search-input");
    els.count = document.getElementById("catalog-count");
    els.error = document.getElementById("catalog-error");
    els.empty = document.getElementById("catalog-empty");
    els.emptyText = document.getElementById("catalog-empty-text");
    els.retry = document.getElementById("catalog-retry");
    els.errorWa = document.getElementById("catalog-error-wa");
    els.reset = document.getElementById("catalog-reset");
    els.modal = document.getElementById("menu-modal");
    els.modalCard = els.modal ? els.modal.querySelector(".modal-card") : null;
    els.modalMedia = document.getElementById("modal-media");
    els.modalContent = document.getElementById("modal-content");

    if (!els.grid) return;

    if (els.errorWa) els.errorWa.href = waGeneral();

    /* Kategori awal dari URL: katalog.html?kategori=sarapan */
    var initialParams = new URLSearchParams(window.location.search);
    if (initialParams.has("kategori")) {
      state.meal = normalizeMealSlug(initialParams.get("kategori"));
      normalizeUrlOnLoad();
    } else {
      state.meal = "semua";
    }
    buildMealChips();

    initHeaderNav();

    if (els.search) {
      els.search.addEventListener("input", function () {
        state.query = els.search.value;
        if (!state.loading && !state.error) applyFilters();
      });
    }

    if (els.chips) {
      els.chips.addEventListener("click", function (e) {
        var chip = e.target.closest ? e.target.closest(".chip") : null;
        if (!chip) return;
        var name = chip.getAttribute("data-cuisine");
        if (!name || name === state.cuisine) return;
        state.cuisine = name;
        syncChips();
        applyFilters();
      });
    }

    if (els.mealChips) {
      els.mealChips.addEventListener("click", function (e) {
        var chip = e.target.closest ? e.target.closest(".chip") : null;
        if (!chip) return;
        var slug = chip.getAttribute("data-meal");
        if (!slug || slug === state.meal) return;
        state.meal = slug;
        syncMealChips();
        applyFilters();
        syncUrl(state.detail ? state.detail.id : null);
      });
    }

    if (els.grid) {
      els.grid.addEventListener("click", function (e) {
        var addBtn = e.target.closest ? e.target.closest("[data-add]") : null;
        if (addBtn) {
          addToCart(findRecipe(addBtn.getAttribute("data-id")), 1);
          return;
        }
        if (e.target.closest && e.target.closest("a")) return;
        var card = e.target.closest ? e.target.closest(".catalog-card") : null;
        if (card) openModal(card.getAttribute("data-id"));
      });
    }

    if (els.retry) {
      els.retry.addEventListener("click", loadRecipes);
    }

    if (els.reset) {
      els.reset.addEventListener("click", function () {
        state.query = "";
        state.cuisine = "Semua";
        state.meal = "semua";
        if (els.search) els.search.value = "";
        syncChips();
        syncMealChips();
        applyFilters();
        syncUrl(null);
        if (els.search) els.search.focus({ preventScroll: true });
      });
    }

    if (els.modal) {
      els.modal.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("[data-modal-close]")) {
          closeModal();
          return;
        }
        var qtyBtn = e.target.closest ? e.target.closest("[data-qty]") : null;
        if (qtyBtn && state.detail) {
          var dir = qtyBtn.getAttribute("data-qty");
          var max = cart ? cart.MAX_QTY : 99;
          if (dir === "inc") state.qty = Math.min(max, state.qty + 1);
          else if (dir === "dec") state.qty = Math.max(1, state.qty - 1);
          updateModalQty();
          return;
        }
        var addBtn = e.target.closest ? e.target.closest("#modal-add") : null;
        if (addBtn && state.detail) {
          addToCart(state.detail, state.qty);
        }
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });

    loadRecipes();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
