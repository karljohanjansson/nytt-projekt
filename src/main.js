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
  const wasOpen = nav.classList.contains("is-open");
  if (!open) setSubmenu(false);
  if (open === wasOpen) return;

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

function getLayoutTop(el) {
  let top = 0;
  let cur = el;
  while (cur) {
    top += cur.offsetTop;
    cur = cur.offsetParent;
  }
  return top;
}

function scrollToHashTarget(hash, behavior = "smooth") {
  if (!hash || hash === "#") return false;
  const id = decodeURIComponent(hash.slice(1));
  const target = document.getElementById(id);
  if (!target) return false;
  target.classList.add("is-visible");

  if (target.classList.contains("service-detail")) {
    const headerH = header?.offsetHeight || 64;
    const viewportH = window.innerHeight;
    const availH = viewportH - headerH;
    const copyEl = target.querySelector(".service-detail__copy") || target;
    const gridEl = target.querySelector(".service-detail__grid") || target;
    const isStacked = window.innerWidth <= 900;
    const copyTop = getLayoutTop(copyEl);
    const copyHeight = copyEl.offsetHeight;

    let targetTop;
    if (isStacked) {
      const padTop = Math.max(12, Math.min(24, Math.floor((availH - copyHeight) / 3)));
      targetTop = copyTop - headerH - padTop;
    } else {
      const gridTop = getLayoutTop(gridEl);
      const gridHeight = gridEl.offsetHeight;
      if (gridHeight + 48 <= availH) {
        targetTop = gridTop - headerH - Math.round((availH - gridHeight) / 2);
      } else {
        targetTop = copyTop - headerH - Math.max(16, Math.round((availH - copyHeight) / 2));
      }
    }

    window.scrollTo({ top: Math.max(0, Math.round(targetTop)), behavior });
    return true;
  }

  target.scrollIntoView({ behavior, block: "start" });
  return true;
}

document.querySelectorAll(".service-index a[href^='#']").forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href") || "";
    if (scrollToHashTarget(hash, "smooth")) {
      event.preventDefault();
      if (window.location.hash !== hash) {
        history.pushState(null, "", hash);
      }
    }
  });
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href") || "";
    const hashIdx = href.indexOf("#");
    const samePageHash =
      hashIdx !== -1 &&
      (hashIdx === 0 || normalizePage(href.slice(0, hashIdx)) === currentPage);

    setNav(false);
    setSubmenu(false);

    if (samePageHash) {
      const hash = href.slice(hashIdx);
      if (scrollToHashTarget(hash, "smooth")) {
        event.preventDefault();
        if (window.location.hash !== hash) {
          history.pushState(null, "", hash);
        }
      }
    }
  });
});

if (window.location.hash) {
  requestAnimationFrame(() => {
    scrollToHashTarget(window.location.hash, "instant");
    revealVisible();
  });
  window.addEventListener("load", () => {
    scrollToHashTarget(window.location.hash, "instant");
    revealVisible();
  });
}

window.addEventListener("hashchange", () => {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id) document.getElementById(id)?.classList.add("is-visible");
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

// Size the footer so scrolling all the way down aligns the footer logo right onto the header logo.
const footerEl = document.querySelector(".footer");
const footerLogoImg = footerEl?.querySelector(".logo--footer img");

if (header && footerEl && footerLogoImg) {
  const alignFooterLogoHeight = () => {
    const viewportH = window.innerHeight;
    const headerCenterY = header.offsetHeight / 2;
    const footerRect = footerEl.getBoundingClientRect();
    const logoRect = footerLogoImg.getBoundingClientRect();

    if (logoRect.height <= 0) return;

    const logoCenterFromFooterTop =
      logoRect.top - footerRect.top + logoRect.height / 2;
    const targetFooterH = Math.round(
      viewportH - headerCenterY + logoCenterFromFooterTop,
    );

    if (targetFooterH > 0) {
      footerEl.style.minHeight = `${targetFooterH}px`;
    }
  };

  alignFooterLogoHeight();
  if (!footerLogoImg.complete) {
    footerLogoImg.addEventListener("load", alignFooterLogoHeight, { once: true });
  }
  window.addEventListener("load", alignFooterLogoHeight);
  window.addEventListener("resize", alignFooterLogoHeight, { passive: true });
}

