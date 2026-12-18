(function () {
  const header = document.querySelector(".header");
  const catalogBtn = document.querySelector("[data-catalog]");
  const mega = document.querySelector("[data-mega]");
  const photos = document.querySelector("[data-mega-photos]");

  function setMenu(open) {
    if (!mega || !catalogBtn) return;
    mega.hidden = !open;
    catalogBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);
  }

  if (catalogBtn && mega) {
    catalogBtn.addEventListener("click", function () {
      setMenu(mega.hidden);
    });
    const searchOpener = document.querySelector("[data-open-search]");
    if (searchOpener) {
      searchOpener.addEventListener("click", function () {
        setMenu(true);
        const field = mega.querySelector("input[name='q']");
        if (field) field.focus();
      });
    }
    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setMenu(false);
        closeLightbox();
      }
    });
    mega.addEventListener("mouseover", function (event) {
      const link = event.target.closest("[data-previews]");
      if (!link || !photos) return;
      mega.querySelectorAll("[data-previews]").forEach(function (item) {
        item.classList.toggle("is-hot", item === link);
      });
      const sources = link.dataset.previews.split(",");
      photos.querySelectorAll("img").forEach(function (img, index) {
        if (sources[index]) {
          img.src = sources[index];
          img.alt = "";
        }
      });
      var target = link.getAttribute("href");
      if (target) {
        photos.querySelectorAll("a").forEach(function (a) { a.href = target; });
      }
    });
  }

  const routes = [
    [/prsten|obr[uú][cč]|krou[zž]/i, "prsteny.html"],
    [/n[aá]u[sš]/i, "nausnice.html"],
    [/řet|ret[ií]z|retiz|l[aá]nc/i, "retizky.html"],
    [/p[rř][ií]v|priv/i, "privesky.html"],
    [/n[aá]ram/i, "naramky.html"],
    [/k[rř][ií][zž]|kriz/i, "krizky.html"],
    [/hodin/i, "hodinky.html"],
    [/bro[zž]/i, "broze.html"],
    [/šperk|sperk|katalog|v[yý]b[eě]r/i, "sperky.html"]
  ];

  document.querySelectorAll(".js-search").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      const input = form.querySelector("input[name='q']");
      const query = (input && input.value || "").trim();
      if (!query) return;
      event.preventDefault();
      for (let i = 0; i < routes.length; i += 1) {
        if (routes[i][0].test(query)) {
          window.location.href = routes[i][1];
          return;
        }
      }
      window.location.href = "sperky.html?q=" + encodeURIComponent(query);
    });
  });

  const params = new URLSearchParams(window.location.search);
  const missed = params.get("q");
  const note = document.querySelector("[data-search-note]");
  if (missed && note) {
    note.hidden = false;
    note.textContent = "Hledání „" + missed + "“ neodpovídá žádné kategorii. Vyberte skupinu šperků níže.";
  }

  document.querySelectorAll("[data-scroll]").forEach(function (button) {
    button.addEventListener("click", function () {
      const row = document.querySelector(button.dataset.scroll);
      if (!row) return;
      const direction = Number(button.dataset.dir || 1);
      row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: "smooth" });
    });
  });

  const slides = Array.from(document.querySelectorAll(".hero__slide"));
  const dots = Array.from(document.querySelectorAll("[data-hero-go]"));
  let heroIndex = 0;
  let timer = 0;

  function showSlide(next) {
    if (!slides.length) return;
    heroIndex = (next + slides.length) % slides.length;
    slides.forEach(function (slide, index) {
      slide.classList.toggle("is-active", index === heroIndex);
    });
    dots.forEach(function (dot, index) {
      if (index === heroIndex) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function queue() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearInterval(timer);
    timer = window.setInterval(function () { showSlide(heroIndex + 1); }, 7000);
  }

  if (slides.length > 1) {
    document.querySelectorAll("[data-hero]").forEach(function (button) {
      button.addEventListener("click", function () {
        showSlide(heroIndex + Number(button.dataset.hero));
        queue();
      });
    });
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        showSlide(Number(dot.dataset.heroGo));
        queue();
      });
    });
    const hero = document.querySelector(".hero");
    if (hero) {
      hero.addEventListener("mouseenter", function () { window.clearInterval(timer); });
      hero.addEventListener("mouseleave", queue);
    }
    queue();
  }

  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxImg = document.querySelector("[data-lightbox-img]");
  const lightboxText = document.querySelector("[data-lightbox-text]");
  const lightboxClose = document.querySelector("[data-lightbox-close]");
  let lastFocus = null;

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  function openLightbox(button) {
    if (!lightbox || !lightboxImg) return;
    lastFocus = button;
    lightboxImg.src = button.dataset.full;
    lightboxImg.alt = button.getAttribute("aria-label") || "";
    if (lightboxText) lightboxText.textContent = button.dataset.label || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  document.querySelectorAll("[data-full]").forEach(function (button) {
    button.addEventListener("click", function () { openLightbox(button); });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }
})();
