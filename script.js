/* ==========================================================================
   SD Mujahidin International Islamic School — Script utama
   Vanilla JS, tanpa dependency wajib. AOS bersifat opsional: bila gagal
   dimuat, konten tetap tampil normal.

   Catatan: penerapan tema gelap/terang dilakukan oleh inline script kecil
   di dalam <head> setiap halaman, bukan di sini, supaya tidak ada kedipan
   tema terang sesaat sebelum file ini sempat dieksekusi.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ----------------------------------------------------------------------
     1. Preloader & inisialisasi AOS
     ---------------------------------------------------------------------- */
  window.addEventListener("load", () => {
    const loader = document.getElementById("page-loader");
    if (loader) {
      loader.classList.add("loader-done");
      // Keluarkan dari alur render setelah transisi selesai
      window.setTimeout(() => {
        loader.style.display = "none";
      }, 600);
    }

    if (typeof AOS !== "undefined") {
      AOS.init({
        duration: 800,
        once: true,
        offset: 100,
        disable: reduceMotion,
      });
      // Konten baru tampil penuh setelah animasi reveal selesai,
      // sehingga posisi elemen perlu dihitung ulang.
      window.setTimeout(() => AOS.refresh(), 1200);
    } else {
      root.classList.add("no-aos");
    }
  });

  /* ----------------------------------------------------------------------
     2. Toggle tema gelap / terang
     ---------------------------------------------------------------------- */
  function setupThemeToggle() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;

    const syncLabel = () => {
      const isDark = root.classList.contains("dark");
      const label = isDark ? "Ubah ke mode terang" : "Ubah ke mode gelap";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", String(isDark));
    };

    syncLabel();
    btn.addEventListener("click", () => {
      root.classList.toggle("dark");
      try {
        localStorage.setItem(
          "theme",
          root.classList.contains("dark") ? "dark" : "light",
        );
      } catch (e) {
        /* localStorage bisa diblokir (mode privat / protokol file://) */
      }
      syncLabel();
    });
  }

  /* ----------------------------------------------------------------------
     3. Menu mobile
     ---------------------------------------------------------------------- */
  function setupMobileMenu() {
    const btn = document.getElementById("mobile-menu-btn");
    const menu = document.getElementById("mobile-menu");
    if (!btn || !menu) return;

    const setState = (isOpen) => {
      menu.classList.toggle("hidden", !isOpen);
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.setAttribute(
        "aria-label",
        isOpen ? "Tutup menu navigasi" : "Buka menu navigasi",
      );
    };

    setState(false);

    btn.addEventListener("click", () => {
      setState(menu.classList.contains("hidden"));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.classList.contains("hidden")) {
        setState(false);
        btn.focus();
      }
    });
  }

  /* ----------------------------------------------------------------------
     4. Counter statistik
     ---------------------------------------------------------------------- */
  function setupCounters() {
    const counters = document.querySelectorAll(".counter-value");
    if (!counters.length) return;

    const animate = (el) => {
      const target = Number(el.getAttribute("data-target")) || 0;
      if (reduceMotion) {
        el.textContent = String(target);
        return;
      }
      const duration = 1200;
      let startTime = null;
      const step = (timestamp) => {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        el.textContent = String(Math.round(target * progress));
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animate);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animate(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((c) => observer.observe(c));
  }

  /* ----------------------------------------------------------------------
     5. Tombol kembali ke atas
     ---------------------------------------------------------------------- */
  function setupScrollTopButton() {
    const btn = document.getElementById("scrollTopBtn");
    if (!btn) return;

    let ticking = false;
    const update = () => {
      btn.classList.toggle("show", window.scrollY > 300);
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true },
    );

    update();

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ----------------------------------------------------------------------
     6. Slider (hero, galeri foto, galeri video)

     Mendukung: navigasi tombol, keyboard (panah kiri/kanan), geser di layar
     sentuh, autoplay opsional yang berhenti saat di-hover/difokuskan/tab
     tidak aktif, pergantian teks judul & deskripsi, penghitung slide, serta
     pengumuman untuk pembaca layar.

     Iframe ber-atribut data-src hanya dimuat saat slide-nya aktif dan
     dikosongkan saat tidak aktif, supaya video berhenti memutar.
     ---------------------------------------------------------------------- */
  function setupSlider(options) {
    const slider = document.getElementById(options.sliderId);
    if (!slider) return;

    const itemSelector = options.itemSelector || ".slide-item";
    const slides = Array.prototype.slice.call(
      slider.querySelectorAll(itemSelector),
    );
    if (!slides.length) return;

    const intervalTime = options.intervalTime || 0;
    const titleEl = options.titleId
      ? document.getElementById(options.titleId)
      : null;
    const descEl = options.descId
      ? document.getElementById(options.descId)
      : null;
    const counterEl = options.counterId
      ? document.getElementById(options.counterId)
      : null;
    const prevBtn = options.prevBtnId
      ? document.getElementById(options.prevBtnId)
      : null;
    const nextBtn = options.nextBtnId
      ? document.getElementById(options.nextBtnId)
      : null;

    slider.setAttribute("role", "group");
    slider.setAttribute("aria-roledescription", "carousel");
    slider.setAttribute("aria-label", options.label || "Slider gambar");
    slider.setAttribute("tabindex", "0");

    // Region tak terlihat untuk mengumumkan pergantian slide ke pembaca layar
    const liveRegion = document.createElement("p");
    liveRegion.className = "sr-only";
    liveRegion.setAttribute("aria-live", "polite");
    slider.parentNode.insertBefore(liveRegion, slider.nextSibling);

    let currentIdx = 0;
    let timerId = null;
    let isPaused = false;
    const autoplay = intervalTime > 0 && !reduceMotion;

    function syncFrame(slide, isActive) {
      const frame = slide.querySelector("iframe[data-src]");
      if (!frame) return;
      const wanted = isActive ? frame.getAttribute("data-src") : "about:blank";
      if (frame.getAttribute("src") !== wanted) frame.setAttribute("src", wanted);
    }

    function swapText(el, text) {
      if (!el || !text) return;
      if (reduceMotion) {
        el.textContent = text;
        return;
      }
      el.style.opacity = "0";
      window.setTimeout(() => {
        el.textContent = text;
        el.style.opacity = "1";
      }, 150);
    }

    function updateSlide(idx) {
      slides.forEach((slide, i) => {
        const isActive = i === idx;
        slide.classList.toggle("active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
        syncFrame(slide, isActive);
      });

      const active = slides[idx];
      const title = active.getAttribute("data-title");
      swapText(titleEl, title);
      swapText(descEl, active.getAttribute("data-desc"));

      if (counterEl) counterEl.textContent = idx + 1 + " / " + slides.length;
      liveRegion.textContent =
        "Slide " +
        (idx + 1) +
        " dari " +
        slides.length +
        (title ? ": " + title : "");
    }

    function goTo(idx) {
      currentIdx = (idx + slides.length) % slides.length;
      updateSlide(currentIdx);
    }
    const next = () => goTo(currentIdx + 1);
    const prev = () => goTo(currentIdx - 1);

    function stopTimer() {
      if (timerId === null) return;
      window.clearInterval(timerId);
      timerId = null;
    }

    function startTimer() {
      if (!autoplay || isPaused || document.hidden) return;
      stopTimer(); // cegah interval ganda
      timerId = window.setInterval(next, intervalTime);
    }

    // Dipakai setelah navigasi manual. Tidak menghidupkan ulang autoplay
    // bila kursor / fokus pengguna masih berada di dalam slider.
    function restartTimer() {
      stopTimer();
      startTimer();
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        next();
        restartTimer();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        prev();
        restartTimer();
      });
    }

    slider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
        restartTimer();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
        restartTimer();
      }
    });

    const pause = () => {
      isPaused = true;
      stopTimer();
    };
    const resume = () => {
      isPaused = false;
      startTimer();
    };

    slider.addEventListener("mouseenter", pause);
    slider.addEventListener("mouseleave", resume);
    slider.addEventListener("focusin", pause);
    slider.addEventListener("focusout", resume);

    // Geser (swipe) pada perangkat sentuh — hover tidak tersedia di sana
    let touchStartX = 0;
    slider.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
        pause();
      },
      { passive: true },
    );
    slider.addEventListener(
      "touchend",
      (e) => {
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 50) {
          if (delta < 0) next();
          else prev();
        }
        resume();
      },
      { passive: true },
    );

    // Hentikan autoplay saat tab tidak terlihat
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimer();
      else startTimer();
    });

    updateSlide(0);
    startTimer();
  }

  /* ----------------------------------------------------------------------
     7. Carousel horizontal (fasilitas)
     ---------------------------------------------------------------------- */
  function setupHorizontalCarousel(containerId, prevBtnId, nextBtnId) {
    const container = document.getElementById(containerId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);
    if (!container || !prevBtn || !nextBtn) return;

    const behavior = reduceMotion ? "auto" : "smooth";
    const step = () => container.clientWidth * 0.8;

    nextBtn.addEventListener("click", () =>
      container.scrollBy({ left: step(), behavior }),
    );
    prevBtn.addEventListener("click", () =>
      container.scrollBy({ left: -step(), behavior }),
    );

    // Nonaktifkan tombol bila sudah mentok di ujung
    const syncButtons = () => {
      const maxScroll = container.scrollWidth - container.clientWidth - 1;
      prevBtn.disabled = container.scrollLeft <= 0;
      nextBtn.disabled = container.scrollLeft >= maxScroll;
    };

    container.addEventListener(
      "scroll",
      () => window.requestAnimationFrame(syncButtons),
      { passive: true },
    );
    window.addEventListener("resize", syncButtons);
    syncButtons();
  }

  /* ----------------------------------------------------------------------
     Inisialisasi
     ---------------------------------------------------------------------- */
  function init() {
    setupThemeToggle();
    setupMobileMenu();
    setupCounters();
    setupScrollTopButton();

    // Slider hero otomatis (index.html)
    setupSlider({
      sliderId: "hero-slider",
      prevBtnId: "hero-prev",
      nextBtnId: "hero-next",
      counterId: "hero-counter",
      intervalTime: 4500,
      label: "Foto kegiatan sekolah",
    });

    // Slider galeri foto (galeri.html)
    setupSlider({
      sliderId: "galeri-slider",
      prevBtnId: "prev-slide",
      nextBtnId: "next-slide",
      titleId: "galeri-title-text",
      descId: "galeri-sub-text",
      counterId: "galeri-counter",
      intervalTime: 5000,
      label: "Galeri foto kegiatan",
    });

    // Slider video (galeri.html) — manual, tanpa autoplay
    setupSlider({
      sliderId: "video-slider",
      prevBtnId: "prev-video-slide",
      nextBtnId: "next-video-slide",
      itemSelector: ".video-slide-item",
      titleId: "video-title-text",
      descId: "video-sub-text",
      counterId: "video-counter",
      intervalTime: 0,
      label: "Video profil dan kegiatan sekolah",
    });

    // Carousel fasilitas (index.html)
    setupHorizontalCarousel(
      "fasilitas-scroll",
      "prev-fasilitas",
      "next-fasilitas",
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
