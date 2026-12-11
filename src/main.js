import "./styles.css";

const header = document.querySelector("[data-header]");
const nav = document.querySelector("#primary-nav");
const navToggle = document.querySelector("[data-nav-toggle]");
const navBackdrop = document.querySelector("[data-nav-backdrop]");
const navSubToggle = document.querySelector("[data-nav-sub-toggle]");
const navSubmenuItem = navSubToggle?.closest(".nav__item--has-sub");

// Mark the current page in the navigation.

function normalizePage(value) {
  const clean = value.split("#")[0].replace(/\/+$/, "").replace(/\.html$/, "");
  return (clean || "index").toLowerCase();
}

const currentPage = normalizePage(
  window.location.pathname.replace(/\/+$/, "").split("/").pop() || "index",
);
document.querySelectorAll(".nav a[href]").forEach((link) => {
  if (link.closest(".nav__submenu")) return;
  const href = link.getAttribute("href") || "";
  if (normalizePage(href) === currentPage) link.setAttribute("aria-current", "page");
});

// Mobile menu drawer.

function setSubmenu(open) {
  if (!navSubToggle || !navSubmenuItem) return;
  navSubmenuItem.classList.toggle("is-open", open);
  navSubToggle.setAttribute("aria-expanded", String(open));
  navSubToggle.setAttribute("aria-label", open ? "Dölj tjänster" : "Visa tjänster");
}

function setNav(open) {
  if (!nav || !navToggle) return;
  if (!open) setSubmenu(false);

  // Lock body scroll without breaking sticky header (position:fixed technique).
  if (open) {
    const scrollY = window.scrollY;
    document.body.dataset.scrollY = String(scrollY);
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  } else {
    const scrollY = parseInt(document.body.dataset.scrollY || "0", 10);
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    delete document.body.dataset.scrollY;
    window.scrollTo({ top: scrollY, behavior: "instant" });
  }

  nav.classList.toggle("is-open", open);
  navBackdrop?.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Stäng menyn" : "Öppna menyn");

  if (open) {
    window.setTimeout(() => {
      const first = nav.querySelector("a");
      first?.focus({ preventScroll: true });
    }, 80);
  }
}

navToggle?.addEventListener("click", () => {
  setNav(navToggle.getAttribute("aria-expanded") !== "true");
});

navBackdrop?.addEventListener("click", () => setNav(false));

navSubToggle?.addEventListener("click", () => {
  setSubmenu(navSubToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("click", (event) => {
  if (!navSubmenuItem) return;
  if (navSubmenuItem.contains(event.target)) return;
  if (navToggle?.contains(event.target)) return;
  setSubmenu(false);
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    setNav(false);
    setSubmenu(false);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (navSubmenuItem?.classList.contains("is-open")) {
    setSubmenu(false);
    navSubToggle?.focus();
    return;
  }
  if (nav?.classList.contains("is-open")) {
    setNav(false);
    navToggle?.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 980) setNav(false);
});

// Sticky header: smooth, continuous darkening (no red flash on scroll).

function updateHeader() {
  const y = window.scrollY;
  if (currentPage === "index") {
    const alpha = Math.min(0.9, Math.max(0, y / 70));
    header?.style.setProperty("--header-alpha", alpha.toFixed(3));
  }
  header?.classList.toggle("is-scrolled", y > 24);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Contact form.

const form = document.querySelector("[data-form]");
const success = document.querySelector("[data-form-success]");
const reset = document.querySelector("[data-form-reset]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  form.hidden = true;
  if (success) {
    success.hidden = false;
    success.setAttribute("tabindex", "-1");
    success.focus({ preventScroll: true });
  }
});

// Scroll reveal.
document.documentElement.classList.add("js");

const revealTargets = [...document.querySelectorAll(".reveal, .reveal-stagger")];

function revealVisible() {
  const limit = window.innerHeight * 0.95;
  revealTargets.forEach((el) => {
    if (el.classList.contains("is-visible")) return;
    if (el.getBoundingClientRect().top < limit) el.classList.add("is-visible");
  });
}

revealVisible();
window.addEventListener("scroll", revealVisible, { passive: true });
window.addEventListener("resize", revealVisible, { passive: true });

// Service cards fade in from black, staggered like Linear's tile grid.
const serviceCards = [...document.querySelectorAll(".services .service-card")];

if (serviceCards.length) {
  const cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const card = entry.target;
        const index = serviceCards.indexOf(card);
        cardObserver.unobserve(card);
        window.setTimeout(
          () => card.classList.add("is-shown"),
          (index % 4) * 90,
        );
      });
    },
    { threshold: 0.15 },
  );

  serviceCards.forEach((card) => cardObserver.observe(card));
}

// Footer logo glides up and docks dead-center onto the sticky header logo when scrolling to the footer.
const headerLogoImg = document.querySelector(".header .logo img");
const footerEl = document.querySelector(".footer");
const footerLogoLink = footerEl?.querySelector(".logo--footer");
const footerLogoImg = footerLogoLink?.querySelector("img");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

if (headerLogoImg && footerEl && footerLogoLink && footerLogoImg) {
  let logoTicking = false;

  const updateFooterLogo = () => {
    logoTicking = false;

    if (reducedMotionQuery.matches) {
      footerLogoImg.style.transform = "";
      footerLogoImg.classList.remove("is-flying");
      return;
    }

    const viewportH = window.innerHeight;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportH);
    const footerRect = footerEl.getBoundingClientRect();
    const footerTop = footerRect.top + window.scrollY;
    const startScroll = Math.max(0, footerTop - viewportH);
    const span = maxScroll - startScroll;

    if (maxScroll <= 10 || span <= 1) {
      footerLogoImg.style.transform = "";
      footerLogoImg.classList.remove("is-flying");
      return;
    }

    const raw = (window.scrollY - startScroll) / span;
    const t = Math.min(1, Math.max(0, raw));

    if (t <= 0.0005) {
      footerLogoImg.style.transform = "";
      footerLogoImg.classList.remove("is-flying");
      return;
    }

    const eased = t * t * (3 - 2 * t);
    const fromRect = footerLogoLink.getBoundingClientRect();
    const toRect = headerLogoImg.getBoundingClientRect();

    if (fromRect.width <= 0 || toRect.width <= 0) return;

    const fromCx = fromRect.left + fromRect.width / 2;
    const fromCy = fromRect.top + fromRect.height / 2;
    const toCx = toRect.left + toRect.width / 2;
    const toCy = toRect.top + toRect.height / 2;

    const dx = (toCx - fromCx) * eased;
    const dy = (toCy - fromCy) * eased;
    const targetScale = toRect.width / fromRect.width;
    const scale = 1 + (targetScale - 1) * eased;

    footerLogoImg.classList.add("is-flying");
    footerLogoImg.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
  };

  const requestLogoUpdate = () => {
    if (logoTicking) return;
    logoTicking = true;
    requestAnimationFrame(updateFooterLogo);
  };

  updateFooterLogo();
  window.addEventListener("scroll", requestLogoUpdate, { passive: true });
  window.addEventListener("resize", requestLogoUpdate, { passive: true });
  window.addEventListener("load", requestLogoUpdate);
  reducedMotionQuery.addEventListener?.("change", requestLogoUpdate);
}

