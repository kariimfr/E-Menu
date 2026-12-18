/* ============================================================
   E-Menu — Keranjang bersama untuk Food Blog
   localStorage (key sama dengan E-Menu lama: emenu-keranjang-v1)
   + drawer editorial + checkout WhatsApp + toast
   Dipakai di index.html dan katalog.html
   ============================================================ */
(function () {
  "use strict";

  var WA_NUMBER = "62895340248608";
  var STORAGE_KEY = "emenu-keranjang-v1";
  var MAX_QTY = 99;

  var rupiahFormatter = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  function formatRupiah(value) {
    return rupiahFormatter.format(Math.round(Number(value) || 0));
  }

  /* Harga estimasi Rupiah dari data resep DummyJSON (resep tidak punya harga) */
  function estimasiHarga(recipe) {
    var waktu =
      (Number(recipe.prepTimeMinutes) || 0) +
      (Number(recipe.cookTimeMinutes) || 0);
    var kalori = Number(recipe.caloriesPerServing) || 0;
    var mentah = 12000 + waktu * 500 + kalori * 15;
    return Math.round(mentah / 500) * 500;
  }

  function waLink(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  /* Pesan langsung 1 menu (dengan jumlah) */
  function waOrderLink(item) {
    var qty = Math.min(MAX_QTY, Math.max(1, parseInt(item.qty, 10) || 1));
    var harga = Number(item.price) || 0;
    var pesan = [
      "Halo E-Menu, saya mau pesan:",
      "",
      item.name,
      "Jumlah: " + qty,
      "Estimasi total: " + formatRupiah(harga * qty),
      "",
      "Apakah pesanan ini bisa diproses?",
    ].join("\n");
    return waLink(pesan);
  }

  function waGeneralLink() {
    return waLink("Halo E-Menu, saya mau tanya menu yang tersedia.");
  }

  function escapeHtml(value) {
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

  var ICON_CLOSE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var ICON_CART =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
  var ICON_TRASH =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5"/><path d="M14 11v5"/></svg>';
  var ICON_WA =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.44.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>';

  /* ---------- State keranjang ---------- */
  var items = readStorage();

  function readStorage() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw
        .filter(function (it) {
          return it && it.id != null && it.name;
        })
        .map(function (it) {
          return {
            id: it.id,
            name: String(it.name),
            image: String(it.image || ""),
            cuisine: String(it.cuisine || ""),
            price: Number(it.price) || 0,
            qty: Math.min(MAX_QTY, Math.max(1, parseInt(it.qty, 10) || 1)),
          };
        });
    } catch (err) {
      return [];
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      /* penyimpanan browser tidak tersedia — tetap jalan di memori */
    }
    syncUi();
  }

  function getItems() {
    return items.map(function (it) {
      return Object.assign({}, it);
    });
  }

  function count() {
    return items.reduce(function (sum, it) {
      return sum + it.qty;
    }, 0);
  }

  function total() {
    return items.reduce(function (sum, it) {
      return sum + it.qty * it.price;
    }, 0);
  }

  function add(item, qty, opts) {
    if (!item || item.id == null) return;
    var jumlah = Math.min(MAX_QTY, Math.max(1, parseInt(qty, 10) || 1));
    var existing = items.find(function (it) {
      return String(it.id) === String(item.id);
    });
    if (existing) {
      existing.qty = Math.min(MAX_QTY, existing.qty + jumlah);
    } else {
      items.push({
        id: item.id,
        name: String(item.name || "Menu"),
        image: String(item.image || ""),
        cuisine: String(item.cuisine || ""),
        price: Number(item.price) || 0,
        qty: jumlah,
      });
    }
    persist();
    if (!opts || !opts.silent) {
      showToast("Ditambahkan ke keranjang");
    }
  }

  function setQty(id, qty) {
    var it = items.find(function (row) {
      return String(row.id) === String(id);
    });
    if (!it) return;
    var q = parseInt(qty, 10) || 0;
    if (q <= 0) {
      items = items.filter(function (row) {
        return String(row.id) !== String(id);
      });
    } else {
      it.qty = Math.min(MAX_QTY, q);
    }
    persist();
  }

  function remove(id) {
    items = items.filter(function (row) {
      return String(row.id) !== String(id);
    });
    persist();
  }

  function clear() {
    items = [];
    persist();
  }

  function waCheckoutLink() {
    if (!items.length) return waGeneralLink();
    var lines = items
      .map(function (it, i) {
        return (
          i +
          1 +
          ". " +
          it.name +
          " x" +
          it.qty +
          " - " +
          formatRupiah(it.price * it.qty)
        );
      })
      .join("\n");
    var pesan = [
      "Halo E-Menu, saya mau pesan:",
      "",
      lines,
      "",
      "Total estimasi: " + formatRupiah(total()),
      "",
      "Apakah pesanan ini bisa diproses?",
    ].join("\n");
    return waLink(pesan);
  }

  /* ---------- Toast ---------- */
  var toastEl = null;
  var toastTimer = null;

  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.id = "fb-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    toastEl.innerHTML =
      '<span class="toast-icon" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>' +
      "</span>" +
      '<span class="toast-text"></span>';
    document.body.appendChild(toastEl);
    return toastEl;
  }

  function showToast(text) {
    var el = ensureToast();
    el.querySelector(".toast-text").textContent = text;
    el.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2400);
  }

  /* ---------- Drawer keranjang ---------- */
  var layer = null;
  var drawer = null;
  var bodyEl = null;
  var footEl = null;
  var subEl = null;
  var lastFocus = null;

  function buildDrawer() {
    if (document.getElementById("fb-cart-layer")) {
      layer = document.getElementById("fb-cart-layer");
      drawer = layer.querySelector(".cart-drawer");
      bodyEl = layer.querySelector("#fb-cart-body");
      footEl = layer.querySelector("#fb-cart-foot");
      subEl = layer.querySelector("#fb-cart-sub");
      return;
    }

    layer = document.createElement("div");
    layer.id = "fb-cart-layer";
    layer.className = "cart-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML =
      '<div class="cart-backdrop" data-cart-close></div>' +
      '<aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="fb-cart-title" tabindex="-1">' +
      '  <header class="cart-head">' +
      "    <div>" +
      '      <p class="cart-eyebrow">Pesanan Anda</p>' +
      '      <h2 id="fb-cart-title">Keranjang</h2>' +
      '      <p class="cart-sub" id="fb-cart-sub"></p>' +
      "    </div>" +
      '    <button class="cart-close" type="button" data-cart-close aria-label="Tutup keranjang">' +
      ICON_CLOSE +
      "    </button>" +
      "  </header>" +
      '  <div class="cart-body" id="fb-cart-body"></div>' +
      '  <footer class="cart-foot" id="fb-cart-foot" hidden></footer>' +
      "</aside>";
    document.body.appendChild(layer);

    drawer = layer.querySelector(".cart-drawer");
    bodyEl = layer.querySelector("#fb-cart-body");
    footEl = layer.querySelector("#fb-cart-foot");
    subEl = layer.querySelector("#fb-cart-sub");

    layer.addEventListener("click", function (event) {
      if (event.target.closest("[data-cart-close]")) {
        close();
        return;
      }
      var btn = event.target.closest("button[data-cart-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-cart-action");
      var rawId = btn.getAttribute("data-id");
      var item = items.find(function (row) {
        return String(row.id) === rawId;
      });
      if (action === "inc" && item) setQty(item.id, item.qty + 1);
      else if (action === "dec" && item) setQty(item.id, item.qty - 1);
      else if (action === "remove" && item) remove(item.id);
      else if (action === "clear") clear();
    });
  }

  function renderBadge() {
    var jumlah = count();
    var badges = document.querySelectorAll("[data-cart-badge]");
    Array.prototype.forEach.call(badges, function (badge) {
      var prev = badge.textContent;
      badge.textContent = String(jumlah);
      badge.hidden = jumlah === 0;
      if (jumlah > 0 && prev !== String(jumlah)) {
        badge.classList.remove("bump");
        void badge.offsetWidth;
        badge.classList.add("bump");
      }
    });

    var openers = document.querySelectorAll("[data-cart-open]");
    Array.prototype.forEach.call(openers, function (btn) {
      var label =
        jumlah > 0
          ? "Buka keranjang, " + jumlah + " item"
          : "Buka keranjang";
      btn.setAttribute("aria-label", label);
    });
  }

  function renderDrawer() {
    if (!bodyEl || !footEl) return;

    subEl.textContent = items.length
      ? count() + " item di keranjang"
      : "Belum ada pesanan";

    if (!items.length) {
      bodyEl.innerHTML =
        '<div class="cart-empty">' +
        '  <div class="cart-empty-icon" aria-hidden="true">' +
        ICON_CART +
        "  </div>" +
        "  <h3>Keranjang masih kosong</h3>" +
        "  <p>Pilih hidangan favoritmu dari katalog, lalu pesan sekaligus lewat WhatsApp.</p>" +
        '  <a class="btn btn-primary" href="katalog.html">Lihat Katalog</a>' +
        "</div>";
      footEl.innerHTML = "";
      footEl.hidden = true;
      return;
    }

    footEl.hidden = false;
    bodyEl.innerHTML = items
      .map(function (it) {
        var idAttr = escapeHtml(String(it.id));
        var nameAttr = escapeHtml(it.name);
        return (
          '<article class="cart-item">' +
          '  <div class="cart-thumb">' +
          (it.image
            ? '<img src="' +
              escapeHtml(it.image) +
              '" alt="' +
              nameAttr +
              '" width="64" height="64" onerror="this.remove()" />'
            : "") +
          "  </div>" +
          '  <div class="cart-item-info">' +
          '    <div class="cart-item-top">' +
          '      <h3 class="cart-item-name">' +
          nameAttr +
          "</h3>" +
          '      <button class="cart-item-remove" type="button" data-cart-action="remove" data-id="' +
          idAttr +
          '" aria-label="Hapus ' +
          nameAttr +
          ' dari keranjang">' +
          ICON_TRASH +
          "</button>" +
          "    </div>" +
          '    <p class="cart-item-price">' +
          formatRupiah(it.price) +
          " / porsi" +
          (it.cuisine ? " &middot; " + escapeHtml(it.cuisine) : "") +
          "</p>" +
          '    <div class="cart-item-bottom">' +
          '      <div class="cart-qty" role="group" aria-label="Jumlah ' +
          nameAttr +
          '">' +
          '        <button type="button" data-cart-action="dec" data-id="' +
          idAttr +
          '" aria-label="Kurangi jumlah"' +
          (it.qty <= 1 ? " disabled" : "") +
          ">&minus;</button>" +
          '        <span aria-live="polite">' +
          it.qty +
          "</span>" +
          '        <button type="button" data-cart-action="inc" data-id="' +
          idAttr +
          '" aria-label="Tambah jumlah"' +
          (it.qty >= MAX_QTY ? " disabled" : "") +
          ">+</button>" +
          "      </div>" +
          '      <span class="cart-item-sub">' +
          formatRupiah(it.price * it.qty) +
          "</span>" +
          "    </div>" +
          "  </div>" +
          "</article>"
        );
      })
      .join("");

    footEl.innerHTML =
      '<div class="cart-total"><span>Total estimasi</span><strong>' +
      formatRupiah(total()) +
      "</strong></div>" +
      '<a class="btn btn-primary btn-wa cart-checkout" href="' +
      waCheckoutLink() +
      '" target="_blank" rel="noopener noreferrer">' +
      ICON_WA +
      "<span>Pesan via WhatsApp</span></a>" +
      '<button class="cart-clear" type="button" data-cart-action="clear">Kosongkan Keranjang</button>' +
      '<p class="cart-note">Harga bersifat perkiraan. Total final dikonfirmasi lewat WhatsApp.</p>';
  }

  function syncUi() {
    renderBadge();
    renderDrawer();
  }

  function open() {
    if (!layer) return;
    lastFocus = document.activeElement;
    layer.classList.add("is-open");
    layer.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-open");
    window.setTimeout(function () {
      if (drawer) drawer.focus({ preventScroll: true });
    }, 80);
  }

  function close() {
    if (!layer) return;
    if (!layer.classList.contains("is-open")) return;
    layer.classList.remove("is-open");
    layer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cart-open");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function toggle() {
    if (layer && layer.classList.contains("is-open")) close();
    else open();
  }

  /* ---------- Init ---------- */
  function init() {
    buildDrawer();
    syncUi();

    document.querySelectorAll("[data-cart-open]").forEach(function (btn) {
      btn.addEventListener("click", open);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });

    window.addEventListener("storage", function (event) {
      if (event.key === STORAGE_KEY) {
        items = readStorage();
        syncUi();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.FoodBlogCart = {
    WA_NUMBER: WA_NUMBER,
    MAX_QTY: MAX_QTY,
    formatRupiah: formatRupiah,
    estimasiHarga: estimasiHarga,
    waLink: waLink,
    waOrderLink: waOrderLink,
    waGeneralLink: waGeneralLink,
    waCheckoutLink: waCheckoutLink,
    getItems: getItems,
    add: add,
    setQty: setQty,
    remove: remove,
    clear: clear,
    count: count,
    total: total,
    open: open,
    close: close,
    toggle: toggle,
    toast: showToast,
  };
})();
