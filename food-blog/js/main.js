/* ============================================================
   E-Menu — Premium Food Blog (Editorial Magazine)
   Data konten kurasi, slider, navigasi, pencarian, newsletter,
   dan animasi halus berbasis anime.js.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------
     Data konten
     ------------------------------------------------------------ */
  var IMG = "https://cdn.dummyjson.com/recipe-images/";

  var ACTIVITIES = [
    {
      title: "Uji Resep di Dapur Redaksi",
      text: "Setiap resep dicoba berulang kali oleh tim redaksi sebelum dibagikan, memastikan takaran dan langkahnya benar-benar bisa diikuti di rumah.",
    },
    {
      title: "Kunjungan ke Pasar Tradisional",
      text: "Kami berbincang dengan pedagang dan petani untuk memahami asal bahan, musim panen, serta cara memilih bahan yang paling segar.",
    },
    {
      title: "Sesi Foto & Styling Hidangan",
      text: "Hidangan ditata sederhana agar tetap jujur — cahaya alami, warna asli, dan cerita yang tampak dari setiap piring.",
    },
    {
      title: "Makan Malam Komunitas",
      text: "Secara berkala kami mengundang pembaca untuk memasak dan makan bersama, bertukar resep, dan merayakan keberagaman rasa.",
    },
  ];

  var DESTINATIONS = [
    {
      tag: "Jawa Tengah",
      title: "Yogyakarta",
      text: "Gudeg, krecek, dan tradisi makan yang tenang di sudut kota budaya.",
      img: "11",
      alt: "Hidangan nasi rempah dengan lauk pendamping khas",
    },
    {
      tag: "Jawa Barat",
      title: "Bandung",
      text: "Surabi hangat, udara sejuk, dan camilan sore yang selalu dinanti.",
      img: "3",
      alt: "Kue cokelat hangat di atas piring saji",
    },
    {
      tag: "Sulawesi Selatan",
      title: "Makassar",
      text: "Coto Makassar dan semangat berbagi hidangan di atas meja panjang.",
      img: "16",
      alt: "Semangkuk mi kuah hangat dengan aneka topping",
    },
    {
      tag: "Sumatera Barat",
      title: "Padang",
      text: "Rendang yang dimasak perlahan, kaya rempah, dan penuh kesabaran.",
      img: "12",
      alt: "Semangkuk kari rempah dengan potongan daging",
    },
  ];

  var DISHES = [
    {
      id: 16,
      tag: "Makan Malam · Jepang",
      cuisine: "Japanese",
      title: "Japanese Ramen Soup",
      text: "Kuah kaldu gurih dengan mi kenyal dan topping yang melimpah.",
      img: "16",
      alt: "Semangkuk ramen hangat dengan aneka topping",
      price: 41500,
      rating: 4.9,
      reviewCount: 38,
    },
    {
      id: 1,
      tag: "Makan Malam · Italia",
      cuisine: "Italian",
      title: "Classic Margherita Pizza",
      text: "Adonan tipis, saus tomat segar, mozzarella, dan daun basil.",
      img: "1",
      alt: "Pizza Margherita dengan keju leleh dan daun basil",
      price: 34000,
      rating: 4.6,
      reviewCount: 98,
    },
    {
      id: 11,
      tag: "Makan Siang · Pakistan",
      cuisine: "Pakistani",
      title: "Chicken Biryani",
      text: "Nasi beraroma rempah yang dimasak bersama ayam hingga meresap.",
      img: "11",
      alt: "Nasi biryani kuning dengan lauk pendamping",
      price: 58000,
      rating: 5,
      reviewCount: 32,
    },
    {
      id: 22,
      tag: "Minuman · India",
      cuisine: "Indian",
      title: "Mango Lassi",
      text: "Mangga matang, yogurt dingin, dan sedikit kapulaga — menyegarkan.",
      img: "22",
      alt: "Segelas minuman mangga lassi berwarna kuning lembut",
      price: 19500,
      rating: 4.7,
      reviewCount: 15,
    },
  ];

  var ARTICLES = [
    {
      tag: "Resep · 12 Des 2026",
      title: "Mengapa Kaldu yang Direbus Perlahan Selalu Terasa Lebih Dalam",
      text: "Air, tulang, dan waktu. Tiga hal sederhana yang mengubah semangkuk kuah menjadi dasar dari hampir semua hidangan besar.",
      img: "16",
      alt: "Semangkuk ramen hangat dengan aneka topping",
    },
    {
      tag: "Teknik Dapur · 8 Des 2026",
      title: "Rahasia Adonan Pizza yang Renyah di Tepi, Lembut di Tengah",
      text: "Suhu, hidrasi, dan kesabaran saat fermentasi — kami mengupas cara sederhana untuk hasil yang konsisten.",
      img: "1",
      alt: "Pizza Margherita dengan keju leleh dan daun basil",
    },
    {
      tag: "Minuman · 3 Des 2026",
      title: "Menyegarkan Hari dengan Lassi Mangga ala Dapur Rumahan",
      text: "Hanya butuh empat bahan untuk membuat minuman tradisional India ini terasa seperti liburan singkat.",
      img: "22",
      alt: "Segelas minuman mangga lassi berwarna kuning lembut",
    },
  ];

  /* Kategori waktu makan -> jumlah hidangan di katalog (mealType DummyJSON) */
  var CATEGORIES = [
    { name: "Sarapan", slug: "sarapan", count: 4 },
    { name: "Makan Siang", slug: "makan-siang", count: 14 },
    { name: "Makan Malam", slug: "makan-malam", count: 25 },
    { name: "Camilan", slug: "camilan", count: 4 },
    { name: "Minuman", slug: "minuman", count: 5 },
    { name: "Penutup", slug: "penutup", count: 4 },
  ];

  /* ------------------------------------------------------------
     Utilitas DOM
     ------------------------------------------------------------ */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function imgUrl(id) {
    return IMG + id + ".webp";
  }

  var ICON_ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

  /* Foto gagal dimuat -> tampilkan placeholder rapi, bukan ikon rusak */
  function attachImageFallback(img, wrapper) {
    img.addEventListener("error", function () {
      if (img.parentNode && wrapper) {
        img.parentNode.removeChild(img);
        wrapper.classList.add("media-fallback");
      }
    });
    if (img.complete && img.naturalWidth === 0) {
      img.dispatchEvent(new Event("error"));
    }
  }

  /* ------------------------------------------------------------
     Render daftar aktivitas
     ------------------------------------------------------------ */
  function renderActivities() {
    var list = document.getElementById("activities-list");
    if (!list) return;
    ACTIVITIES.forEach(function (item, i) {
      var li = el("li", "activity-item");
      li.appendChild(el("span", "activity-num", ("0" + (i + 1)).slice(-2)));
      var body = el("div", "activity-body");
      body.appendChild(el("h3", "", item.title));
      body.appendChild(el("p", "", item.text));
      li.appendChild(body);
      list.appendChild(li);
    });
  }

  /* ------------------------------------------------------------
     Render kartu editorial (destinasi, kuliner, artikel)
     ------------------------------------------------------------ */
  function buildCard(item) {
    var card = el("article", "card");

    var media = el("div", "card-media");
    var img = document.createElement("img");
    img.src = imgUrl(item.img);
    img.alt = item.alt || item.title;
    img.width = 600;
    img.height = 450;
    img.loading = "lazy";
    img.decoding = "async";
    attachImageFallback(img, media);
    media.appendChild(img);

    var body = el("div", "card-body");
    body.appendChild(el("p", "card-meta", item.tag));
    body.appendChild(el("h3", "card-title", item.title));
    body.appendChild(el("p", "card-text", item.text));

    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  var ICON_STAR =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z"/></svg>';

  var ICON_WA =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.44.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>';

  function formatHarga(value) {
    if (window.FoodBlogCart && window.FoodBlogCart.formatRupiah) {
      return window.FoodBlogCart.formatRupiah(value);
    }
    return "Rp " + Number(value || 0).toLocaleString("id-ID");
  }

  function buildDishCard(item) {
    var card = el("article", "card card-dish");

    var media = el("div", "card-media");
    var img = document.createElement("img");
    img.src = imgUrl(item.img);
    img.alt = item.alt || item.title;
    img.width = 600;
    img.height = 450;
    img.loading = "lazy";
    img.decoding = "async";
    attachImageFallback(img, media);
    media.appendChild(img);

    var body = el("div", "card-body");
    body.appendChild(el("p", "card-meta", item.tag));
    body.appendChild(el("h3", "card-title", item.title));
    body.appendChild(el("p", "card-text", item.text));

    var rating = el("p", "card-rating");
    var star = el("span", "card-rating-icon");
    star.innerHTML = ICON_STAR;
    rating.appendChild(star);
    rating.appendChild(el("strong", "", String(item.rating)));
    rating.appendChild(el("span", "", "(" + item.reviewCount + " ulasan)"));
    body.appendChild(rating);

    var price = el("div", "card-price");
    price.appendChild(el("span", "", "Harga perkiraan"));
    price.appendChild(el("strong", "", formatHarga(item.price)));
    body.appendChild(price);

    var actions = el("div", "card-actions");
    var addBtn = el("button", "btn btn-primary btn-sm", "Tambah ke Keranjang");
    addBtn.type = "button";
    addBtn.setAttribute("data-add-cart", "");
    addBtn.setAttribute("data-id", String(item.id));
    addBtn.setAttribute("aria-label", "Tambah " + item.title + " ke keranjang");
    actions.appendChild(addBtn);

    var waHref =
      window.FoodBlogCart && window.FoodBlogCart.waOrderLink
        ? window.FoodBlogCart.waOrderLink({
            name: item.title,
            price: item.price,
            qty: 1,
          })
        : "https://wa.me/62895340248608";
    var waLink = el("a", "btn btn-outline-dark btn-sm card-wa");
    waLink.href = waHref;
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.innerHTML = ICON_WA + "<span>Pesan via WhatsApp</span>";
    waLink.setAttribute("aria-label", "Pesan " + item.title + " via WhatsApp");
    actions.appendChild(waLink);

    body.appendChild(actions);
    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function renderCards(id, items) {
    var grid = document.getElementById(id);
    if (!grid) return;
    items.forEach(function (item) {
      grid.appendChild(item.id != null ? buildDishCard(item) : buildCard(item));
    });
  }

  function initDishCards() {
    var grid = document.getElementById("dishes-grid");
    if (!grid) return;
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-add-cart]") : null;
      if (!btn || !window.FoodBlogCart) return;
      var id = btn.getAttribute("data-id");
      var dish = DISHES.find(function (d) {
        return String(d.id) === String(id);
      });
      if (!dish) return;
      window.FoodBlogCart.add(
        {
          id: dish.id,
          name: dish.title,
          image: imgUrl(dish.img),
          cuisine: dish.cuisine,
          price: dish.price,
        },
        1
      );
    });
  }

  /* ------------------------------------------------------------
     Render kategori kuliner
     ------------------------------------------------------------ */
  function renderCategories() {
    var list = document.getElementById("categories-list");
    if (!list) return;
    CATEGORIES.forEach(function (cat, i) {
      var li = el("li", "category-row");
      var a = el("a", "category-link");
      a.href = "katalog.html?kategori=" + encodeURIComponent(cat.slug);
      a.setAttribute(
        "aria-label",
        "Lihat " + cat.count + " hidangan kategori " + cat.name
      );
      a.appendChild(el("span", "category-num", ("0" + (i + 1)).slice(-2)));
      a.appendChild(el("span", "category-name", cat.name));
      a.appendChild(
        el("span", "category-count", cat.count + " hidangan")
      );
      var arrow = el("span", "category-arrow");
      arrow.innerHTML = ICON_ARROW;
      a.appendChild(arrow);
      li.appendChild(a);
      list.appendChild(li);
    });

  }

  /* ------------------------------------------------------------
     Fallback foto statis (About)
     ------------------------------------------------------------ */
  function initStaticImages() {
    var staticImgs = document.querySelectorAll(
      ".about-media img, .hero-bg"
    );
    Array.prototype.forEach.call(staticImgs, function (img) {
      img.addEventListener("error", function () {
        var parent = img.parentNode;
        if (!parent) return;
        if (parent.classList.contains("hero-slide")) {
          img.style.display = "none";
          parent.classList.add("hero-fallback");
        } else if (parent.classList.contains("about-media")) {
          parent.classList.add("media-fallback");
        }
      });
    });
  }

  /* ------------------------------------------------------------
     Navigasi mobile, dropdown, panel pencarian
     ------------------------------------------------------------ */
  function initNavigation() {
    var navToggle = document.querySelector(".nav-toggle");
    var primaryNav = document.getElementById("primary-nav");
    var dropdown = document.querySelector(".nav-dropdown");
    var dropdownToggle = document.querySelector(".dropdown-toggle");
    var searchToggle = document.querySelector(".search-toggle");
    var searchPanel = document.getElementById("search-panel");
    var searchClose = document.getElementById("search-close");
    var searchInput = document.getElementById("site-search-input");

    function closeNav() {
      if (!primaryNav || !navToggle) return;
      primaryNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Buka menu navigasi");
    }

    function openNav() {
      if (!primaryNav || !navToggle) return;
      primaryNav.classList.add("is-open");
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "Tutup menu navigasi");
      closeSearch();
    }

    function closeDropdown() {
      if (!dropdown || !dropdownToggle) return;
      dropdown.classList.remove("is-open");
      dropdownToggle.setAttribute("aria-expanded", "false");
    }

    function openSearch() {
      if (!searchPanel || !searchToggle) return;
      closeNav();
      searchPanel.hidden = false;
      searchToggle.setAttribute("aria-expanded", "true");
      if (searchInput) searchInput.focus();
    }

    function closeSearch() {
      if (!searchPanel || !searchToggle) return;
      searchPanel.hidden = true;
      searchToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", function () {
        if (primaryNav.classList.contains("is-open")) closeNav();
        else openNav();
      });

      primaryNav.addEventListener("click", function (e) {
        var link = e.target.closest ? e.target.closest("a") : null;
        if (link) closeNav();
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

    if (searchToggle && searchPanel) {
      searchToggle.addEventListener("click", function () {
        if (searchPanel.hidden) openSearch();
        else closeSearch();
      });
    }

    if (searchClose) {
      searchClose.addEventListener("click", function () {
        closeSearch();
        if (searchToggle) searchToggle.focus();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (searchPanel && !searchPanel.hidden) {
        closeSearch();
        if (searchToggle) searchToggle.focus();
      }
      closeNav();
      closeDropdown();
    });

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

    window.addEventListener("resize", function () {
      if (window.innerWidth > 991) {
        closeNav();
        closeDropdown();
      }
    });
  }

  /* ------------------------------------------------------------
     Pencarian lintas section (destinasi, kuliner, artikel)
     ------------------------------------------------------------ */
  var DEFAULT_HINT =
    "Ketik kata kunci untuk mencari destinasi, kuliner, dan artikel.";

  function applySearch(rawQuery) {
    var query = (rawQuery || "").trim().toLowerCase();
    var grids = document.querySelectorAll("[data-search-grid]");
    var total = 0;

    Array.prototype.forEach.call(grids, function (grid) {
      var cards = grid.children;
      var visibleInGrid = 0;

      Array.prototype.forEach.call(cards, function (card) {
        var match =
          !query || card.textContent.toLowerCase().indexOf(query) !== -1;
        card.classList.toggle("search-hidden", !match);
        if (match) visibleInGrid++;
      });

      total += visibleInGrid;

      var note = document.querySelector(
        '[data-empty="' + grid.id + '"]'
      );
      if (note) {
        var shouldShow = query !== "" && visibleInGrid === 0;
        note.classList.toggle("is-visible", shouldShow);
      }
    });

    var hint = document.getElementById("search-hint");
    if (!hint) return total;

    if (!query) {
      hint.textContent = DEFAULT_HINT;
      hint.classList.remove("is-error");
    } else if (total === 0) {
      hint.textContent =
        'Tidak ada hasil untuk "' + rawQuery.trim() + '". Coba kata kunci lain.';
      hint.classList.add("is-error");
    } else {
      hint.textContent =
        "Ditemukan " + total + ' hasil untuk "' + rawQuery.trim() + '".';
      hint.classList.remove("is-error");
    }
    return total;
  }

  function initSearch() {
    var form = document.getElementById("site-search-form");
    var input = document.getElementById("site-search-input");
    if (!form || !input) return;

    input.addEventListener("input", function () {
      applySearch(input.value);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var total = applySearch(input.value);
      if (total === 0) return;

      var firstMatch = document.querySelector(
        "[data-search-grid] .card:not(.search-hidden)"
      );
      if (firstMatch) {
        var top =
          firstMatch.getBoundingClientRect().top + window.pageYOffset - 120;
        window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  }

  /* ------------------------------------------------------------
     Newsletter (validasi sisi klien)
     ------------------------------------------------------------ */
  function initNewsletter() {
    var form = document.getElementById("newsletter-form");
    var input = document.getElementById("newsletter-email");
    var msg = document.getElementById("newsletter-msg");
    if (!form || !input || !msg) return;

    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setMessage(text, isError) {
      msg.textContent = text;
      msg.classList.toggle("is-error", !!isError);
    }

    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") {
        input.removeAttribute("aria-invalid");
        setMessage("", false);
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input.value.trim();

      if (!value) {
        input.setAttribute("aria-invalid", "true");
        setMessage("Alamat email belum diisi. Yuk lengkapi dulu.", true);
        input.focus();
        return;
      }

      if (!pattern.test(value)) {
        input.setAttribute("aria-invalid", "true");
        setMessage(
          "Format email belum tepat. Contoh: nama@email.com",
          true
        );
        input.focus();
        return;
      }

      input.removeAttribute("aria-invalid");
      setMessage(
        "Terima kasih! " + value + " sudah terdaftar untuk menerima newsletter E-Menu.",
        false
      );
      form.reset();
    });
  }

  /* ------------------------------------------------------------
     Hero slider
     ------------------------------------------------------------ */
  function initHeroSlider() {
    var hero = document.querySelector(".hero");
    var slides = Array.prototype.slice.call(
      document.querySelectorAll(".hero-slide")
    );
    var dotsWrap = document.getElementById("hero-dots");
    var prevBtn = document.getElementById("hero-prev");
    var nextBtn = document.getElementById("hero-next");
    if (!hero || slides.length === 0) return;

    var current = 0;
    var timer = null;
    var INTERVAL = 6500;
    var dots = [];

    if (dotsWrap) {
      slides.forEach(function (slide, i) {
        var dot = el("button", "hero-dot");
        dot.type = "button";
        dot.setAttribute("aria-label", "Tampilkan slide " + (i + 1));
        dot.addEventListener("click", function () {
          goTo(i);
          restartAuto();
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function syncDots() {
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
        dot.setAttribute("aria-current", i === current ? "true" : "false");
      });
    }

    function animateSlideIn(slide) {
      if (!window.anime || reduceMotion) return;
      var items = slide.querySelectorAll("[data-hero-anim]");
      if (!items.length) return;
      window.anime({
        targets: items,
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 780,
        delay: window.anime.stagger(90),
        easing: "easeOutCubic",
      });
      var bg = slide.querySelector(".hero-bg");
      if (bg) {
        window.anime({
          targets: bg,
          opacity: [0.55, 1],
          duration: 1100,
          easing: "easeOutQuad",
          complete: function () {
            bg.style.opacity = "";
          },
        });
      }
    }

    function goTo(nextIndex, skipAnim) {
      var index = (nextIndex + slides.length) % slides.length;
      if (index === current && !skipAnim) return;
      var previousSlide = slides[current];
      previousSlide.classList.remove("is-active");
      current = index;
      var activeSlide = slides[current];
      activeSlide.classList.add("is-active");
      var imgs = activeSlide.querySelectorAll("img[loading='lazy']");
      Array.prototype.forEach.call(imgs, function (img) {
        img.loading = "eager";
      });
      syncDots();
      if (!skipAnim) animateSlideIn(activeSlide);
    }

    function next() {
      goTo(current + 1);
    }

    function prev() {
      goTo(current - 1);
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function startAuto() {
      stopAuto();
      if (reduceMotion || slides.length < 2) return;
      timer = window.setInterval(function () {
        if (document.hidden) return;
        next();
      }, INTERVAL);
    }

    function restartAuto() {
      startAuto();
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); restartAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); restartAuto(); });

    hero.addEventListener("mouseenter", stopAuto);
    hero.addEventListener("mouseleave", startAuto);
    hero.addEventListener("focusin", stopAuto);
    hero.addEventListener("focusout", startAuto);

    hero.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        prev();
        restartAuto();
      } else if (e.key === "ArrowRight") {
        next();
        restartAuto();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAuto();
      else startAuto();
    });

    /* Swipe sederhana untuk layar sentuh */
    var touchStartX = null;
    hero.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
      },
      { passive: true }
    );
    hero.addEventListener(
      "touchend",
      function (e) {
        if (touchStartX === null) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) < 45) return;
        if (dx < 0) next();
        else prev();
        restartAuto();
      },
      { passive: true }
    );

    syncDots();
    animateSlideIn(slides[current]);
    startAuto();
  }

  /* ------------------------------------------------------------
     Animasi reveal saat masuk viewport
     ------------------------------------------------------------ */
  function initReveal() {
    if (!window.anime || reduceMotion) return;
    if (!("IntersectionObserver" in window)) return;

    var targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var node = entry.target;
          observer.unobserve(node);

          window.anime({
            targets: node,
            opacity: [0, 1],
            translateY: [22, 0],
            duration: 720,
            easing: "easeOutCubic",
            complete: function () {
              node.classList.remove("will-reveal");
              node.style.opacity = "";
              node.style.transform = "";
            },
          });

          var imgs = node.querySelectorAll(".card-media img");
          if (imgs.length) {
            window.anime({
              targets: imgs,
              opacity: [0, 1],
              scale: [1.07, 1],
              duration: 900,
              delay: window.anime.stagger(70),
              easing: "easeOutCubic",
              complete: function (anim) {
                anim.animatables.forEach(function (a) {
                  a.target.style.opacity = "";
                  a.target.style.transform = "";
                });
              },
            });
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    Array.prototype.forEach.call(targets, function (node) {
      node.classList.add("will-reveal");
      observer.observe(node);
    });
  }

  /* ------------------------------------------------------------
     Sorot tautan navigasi sesuai section yang terlihat
     ------------------------------------------------------------ */
  function initScrollSpy() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll(".nav-list a.nav-link[href^='#']")
    );
    if (!links.length) return;

    var sections = links
      .map(function (link) {
        var id = link.getAttribute("href").slice(1);
        return document.getElementById(id) || document.querySelector("#" + id);
      })
      .filter(Boolean);

    var ticking = false;

    function update() {
      ticking = false;
      var pos = window.pageYOffset + 210;
      var activeId = sections[0] ? sections[0].id : null;

      sections.forEach(function (section) {
        if (section.offsetTop <= pos) activeId = section.id;
      });

      if (
        window.innerHeight + window.pageYOffset >=
        document.documentElement.scrollHeight - 4
      ) {
        var last = sections[sections.length - 1];
        if (last) activeId = last.id;
      }

      links.forEach(function (link) {
        var match = link.getAttribute("href") === "#" + activeId;
        link.classList.toggle("is-active", match);
        if (match) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );

    update();
  }

  /* ------------------------------------------------------------
     Inisialisasi
     ------------------------------------------------------------ */
  function init() {
    renderActivities();
    renderCards("destinations-grid", DESTINATIONS);
    renderCards("dishes-grid", DISHES);
    renderCards("articles-grid", ARTICLES);
    initDishCards();
    renderCategories();
    initStaticImages();
    initNavigation();
    initSearch();
    initNewsletter();
    initHeroSlider();
    initReveal();
    initScrollSpy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
