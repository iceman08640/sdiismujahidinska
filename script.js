// Pengelolaan Konten Loading & AOS Init saat Window Load
window.addEventListener("load", () => {
  const pageLoader = document.getElementById("page-loader");
  const mainContent = document.getElementById("main-content");

  if (pageLoader && mainContent) {
    pageLoader.style.opacity = "0";
    setTimeout(() => {
      pageLoader.style.display = "none";
      mainContent.classList.remove("hidden");
      setTimeout(() => {
        mainContent.classList.remove("opacity-0");
        mainContent.classList.add("opacity-100");
      }, 50);
    }, 400);
  }

  if (typeof AOS !== "undefined") {
    AOS.init({ duration: 800, once: true, offset: 100 });
  }
});

// Toggle Dark/Light Mode
const themeToggleBtn = document.getElementById("theme-toggle");
const htmlElement = document.documentElement;

const checkTheme = () => {
  if (
    localStorage.theme === "dark" ||
    (!("theme" in localStorage) &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  ) {
    htmlElement.classList.add("dark");
  } else {
    htmlElement.classList.remove("dark");
  }
};
checkTheme();

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    htmlElement.classList.toggle("dark");
    localStorage.theme = htmlElement.classList.contains("dark")
      ? "dark"
      : "light";
  });
}

// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener("click", () =>
    mobileMenu.classList.toggle("hidden"),
  );
}

// Efek Mengetik 4 Bahasa (Welcome di Index dengan proteksi layout shift)
const typingElement = document.getElementById("typing-text");
const welcomeWords = [
  "Selamat Datang",
  "Welcome",
  "أهلاً وسهلاً",
  "Sugeng Rawuh",
];
let wIndex = 0,
  cIndex = 0,
  isDel = false;

function typeWelcomeEffect() {
  if (!typingElement) return;
  const currentText = welcomeWords[wIndex];

  if (isDel) {
    typingElement.textContent = currentText.substring(0, cIndex - 1);
    cIndex--;
  } else {
    typingElement.textContent = currentText.substring(0, cIndex + 1);
    cIndex++;
  }

  let speed = isDel ? 50 : 100;
  if (!isDel && cIndex === currentText.length) {
    speed = 2500;
    isDel = true;
  } else if (isDel && cIndex === 0) {
    isDel = false;
    wIndex = (wIndex + 1) % welcomeWords.length;
    speed = 600;
  }
  setTimeout(typeWelcomeEffect, speed);
}

// Efek Counter Statistik
const counters = document.querySelectorAll(".counter-value");
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = +entry.target.getAttribute("data-target");
        let count = 0;
        const updateCount = () => {
          const inc = target / 40;
          if (count < target) {
            count += inc;
            entry.target.innerText = Math.ceil(count);
            setTimeout(updateCount, 30);
          } else {
            entry.target.innerText = target;
          }
        };
        updateCount();
        countObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 },
);

// Scroll to Top Smooth Transition
const scrollTopBtn = document.getElementById("scrollTopBtn");
window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    scrollTopBtn.classList.add("show");
  } else {
    scrollTopBtn.classList.remove("show");
  }
});
if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Setup Manual & Otomatis Slider Hero
function setupAutoSlider(
  sliderId,
  prevBtnId,
  nextBtnId,
  itemClass = ".slide-item",
  intervalTime = 4000,
) {
  const sliderContainer = document.getElementById(sliderId);
  if (!sliderContainer) return;

  const slides = sliderContainer.querySelectorAll(itemClass);
  let currentIdx = 0;
  let slideInterval;

  function updateSlide(idx) {
    slides.forEach((slide, i) => {
      slide.classList.remove("active");
      if (i === idx) {
        slide.classList.add("active");
      }
    });
  }

  function nextSlide() {
    currentIdx = (currentIdx + 1) % slides.length;
    updateSlide(currentIdx);
  }

  function prevSlide() {
    currentIdx = (currentIdx - 1 + slides.length) % slides.length;
    updateSlide(currentIdx);
  }

  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      nextSlide();
      resetInterval();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      prevSlide();
      resetInterval();
    });
  }

  function startInterval() {
    slideInterval = setInterval(nextSlide, intervalTime);
  }

  function resetInterval() {
    clearInterval(slideInterval);
    startInterval();
  }

  // Pause saat hover agar user bisa melihat gambar dengan detail zoom
  sliderContainer.addEventListener("mouseenter", () =>
    clearInterval(slideInterval),
  );
  sliderContainer.addEventListener("mouseleave", () => startInterval());

  startInterval();
}

// Setup Horizontal Carousel Navigasi Manual
function setupHorizontalCarousel(containerId, prevBtnId, nextBtnId) {
  const container = document.getElementById(containerId);
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);
  if (!container || !prevBtn || !nextBtn) return;

  nextBtn.addEventListener("click", () => {
    container.scrollBy({
      left: container.offsetWidth * 0.8,
      behavior: "smooth",
    });
  });
  prevBtn.addEventListener("click", () => {
    container.scrollBy({
      left: -(container.offsetWidth * 0.8),
      behavior: "smooth",
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (typingElement) setTimeout(typeWelcomeEffect, 400);
  counters.forEach((c) => countObserver.observe(c));

  // Inisialisasi Slider Hero Otomatis 3 Aset
  setupAutoSlider("hero-slider", "hero-prev", "hero-next", ".slide-item", 4500);

  // Inisialisasi Carousel Horizontal Section
  setupHorizontalCarousel(
    "fasilitas-scroll",
    "prev-fasilitas",
    "next-fasilitas",
  );
  setupHorizontalCarousel("kegiatan-scroll", "prev-kegiatan", "next-kegiatan");
  setupHorizontalCarousel("prestasi-scroll", "prev-prestasi", "next-prestasi");
});
