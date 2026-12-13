const MOBILE_BREAKPOINT = 980;
const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const header = document.querySelector("[data-header]");
const nav = document.querySelector("#primary-nav");
const navToggle = document.querySelector("[data-nav-toggle]");
const navBackdrop = document.querySelector("[data-nav-backdrop]");
const navSubToggle = document.querySelector("[data-nav-sub-toggle]");
const navSubmenuItem = navSubToggle?.closest(".nav__item--has-sub");

function normalizePage(value) {
  const clean = value
    .split("#")[0]
    .replace(/\/+$/, "")
    .split("/")
    .pop()
    .replace(/\.html$/, "");
  return (clean || "index").toLowerCase();
}

const pageKey = document.body.dataset.page;
const currentPage = pageKey
  ? pageKey === "start"
    ? "index"
    : pageKey.toLowerCase()
  : normalizePage(window.location.pathname);

// Mobile menu drawer & submenu.
let navFocusTimer = 0;

function setSubmenu(open) {
  if (!navSubToggle || !navSubmenuItem) return;
  navSubmenuItem.classList.toggle("is-open", open);
  navSubToggle.setAttribute("aria-expanded", String(open));
  navSubToggle.setAttribute("aria-label", open ? "Dölj tjänster" : "Visa tjänster");
}

function setNav(open, { instant = false, focusFirst = false } = {}) {
  if (!nav || !navToggle) return;
  const wasOpen = nav.classList.contains("is-open");
  if (!open) {
    setSubmenu(false);
    window.clearTimeout(navFocusTimer);
  }
  if (open === wasOpen) return;

  if (instant) {
    nav.style.transition = "none";
    if (navBackdrop) navBackdrop.style.transition = "none";
  }

  // Lock body scroll without breaking sticky header.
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

  if (instant) {
    void nav.offsetWidth;
    nav.style.transition = "";
    if (navBackdrop) navBackdrop.style.transition = "";
  }

  if (open && focusFirst) {
    navFocusTimer = window.setTimeout(() => {
      nav.querySelector("a")?.focus({ preventScroll: true });
    }, 80);
  }
}

navToggle?.addEventListener("click", (event) => {
  setNav(navToggle.getAttribute("aria-expanded") !== "true", {
    focusFirst: event.detail === 0,
  });
});

navBackdrop?.addEventListener("click", () => setNav(false));

navSubToggle?.addEventListener("click", () => {
  setSubmenu(navSubToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("click", (event) => {
  if (!navSubmenuItem) return;
  if (navSubmenuItem.contains(event.target) || navToggle?.contains(event.target)) return;
  setSubmenu(false);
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

window.addEventListener(
  "resize",
  () => {
    if (window.innerWidth > MOBILE_BREAKPOINT) setNav(false, { instant: true });
  },
  { passive: true },
);

// Keep mobile drawer closed without animation when leaving/returning via Back/Forward (BFCache).
window.addEventListener("pagehide", () => {
  if (nav?.classList.contains("is-open")) setNav(false, { instant: true });
  else setSubmenu(false);
});

window.addEventListener("pageshow", () => {
  if (nav?.classList.contains("is-open")) setNav(false, { instant: true });
  else setSubmenu(false);
  updateHeader();
});

// Smooth hash scrolling with centered positioning for service sections.
function decodeHash(hash) {
  if (!hash || hash === "#") return "";
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return "";
  }
}

function getLayoutTop(el) {
  let top = 0;
  let cur = el;
  while (cur) {
    top += cur.offsetTop;
    cur = cur.offsetParent;
  }
  return top;
}

function revealElement(el) {
  if (!el) return;
  el.classList.remove("is-pending");
  el.closest(".reveal, .reveal-stagger")?.classList.remove("is-pending");
}

function scrollToHashTarget(hash, requestedBehavior = "smooth") {
  const id = decodeHash(hash);
  const target = id ? document.getElementById(id) : null;
  if (!target) return false;

  revealElement(target);
  const behavior = prefersReducedMotion() ? "instant" : requestedBehavior;

  if (target.classList.contains("service-detail")) {
    const headerH = header?.offsetHeight || 64;
    const availH = window.innerHeight - headerH;
    const copyEl = target.querySelector(".service-detail__copy") || target;
    const gridEl = target.querySelector(".service-detail__grid") || target;
    const copyTop = getLayoutTop(copyEl);
    const copyHeight = copyEl.offsetHeight;

    let targetTop;
    if (window.innerWidth <= MOBILE_BREAKPOINT) {
      const padTop = Math.max(12, Math.min(24, Math.floor((availH - copyHeight) / 3)));
      targetTop = copyTop - headerH - padTop;
    } else {
      const gridTop = getLayoutTop(gridEl);
      const gridHeight = gridEl.offsetHeight;
      targetTop =
        gridHeight + 48 <= availH
          ? gridTop - headerH - Math.round((availH - gridHeight) / 2)
          : copyTop - headerH - Math.max(16, Math.round((availH - copyHeight) / 2));
    }

    window.scrollTo({ top: Math.max(0, Math.round(targetTop)), behavior });
    return true;
  }

  target.scrollIntoView({ behavior, block: "start" });
  return true;
}

// Position initial hash immediately before setting up below-the-fold reveals.
if (window.location.hash) {
  scrollToHashTarget(window.location.hash, "instant");
}

document.querySelectorAll(".service-index a[href^='#'], .topic-card[href^='#'], .course-card a[href^='#'], .policy__card a[href^='#']").forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href") || "";
    if (scrollToHashTarget(hash, "smooth")) {
      event.preventDefault();
      if (window.location.hash !== hash) history.pushState(null, "", hash);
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

    if (samePageHash) {
      setNav(false);
      setSubmenu(false);
      const hash = href.slice(hashIdx);
      if (scrollToHashTarget(hash, "smooth")) {
        event.preventDefault();
        if (window.location.hash !== hash) history.pushState(null, "", hash);
      }
      return;
    }

    // For cross-page navigation on desktop, close submenu; on mobile keep drawer over the
    // old page so it never flashes underneath before the new page renders.
    if (window.innerWidth > MOBILE_BREAKPOINT) setSubmenu(false);
  });
});

window.addEventListener("hashchange", () => {
  const id = decodeHash(window.location.hash);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  revealElement(target);
  if (target.classList.contains("service-detail")) {
    scrollToHashTarget(window.location.hash, "instant");
  }
});

// Scroll reveal: ONLY hide elements strictly below the viewport so visible content never blips on load or Back.
if (!prefersReducedMotion() && "IntersectionObserver" in window) {
  const revealTargets = [...document.querySelectorAll(".reveal, .reveal-stagger")].filter(
    (el) => el.getBoundingClientRect().top > window.innerHeight,
  );

  if (revealTargets.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) return;
          entry.target.classList.remove("is-pending");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -5% 0px" },
    );
    revealTargets.forEach((el) => {
      el.classList.add("is-pending");
      revealObserver.observe(el);
    });
  }

  const allCards = [...document.querySelectorAll(".services .service-card")];
  const pendingCards = allCards.filter(
    (card) => card.getBoundingClientRect().top > window.innerHeight,
  );

  if (pendingCards.length) {
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) return;
          const card = entry.target;
          const index = allCards.indexOf(card);
          cardObserver.unobserve(card);
          window.setTimeout(() => card.classList.remove("is-pending"), (index % 4) * 90);
        });
      },
      { threshold: 0.05 },
    );
    pendingCards.forEach((card) => {
      card.classList.add("is-pending");
      cardObserver.observe(card);
    });
  }
}

// Sticky header: subtle shadow once scrolled.
function updateHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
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

reset?.addEventListener("click", () => {
  form?.reset();
  if (success) success.hidden = true;
  if (form) {
    form.hidden = false;
    form.querySelector("input, textarea, select")?.focus({ preventScroll: true });
  }
});

// Size the footer so scrolling all the way down aligns the footer logo onto the header logo.
const footerEl = document.querySelector(".footer");
const footerLogoImg = footerEl?.querySelector(".logo--footer img");

if (header && footerEl && footerLogoImg) {
  const alignFooterLogoHeight = () => {
    if (document.body.classList.contains("nav-open")) return;
    const logoRect = footerLogoImg.getBoundingClientRect();
    if (logoRect.height <= 0) return;

    const footerRect = footerEl.getBoundingClientRect();
    const logoCenterFromFooterTop = logoRect.top - footerRect.top + logoRect.height / 2;
    const targetFooterH = Math.round(
      window.innerHeight - header.offsetHeight / 2 + logoCenterFromFooterTop,
    );

    if (targetFooterH > 0) footerEl.style.minHeight = `${targetFooterH}px`;
  };

  alignFooterLogoHeight();
  if (!footerLogoImg.complete) {
    footerLogoImg.addEventListener("load", alignFooterLogoHeight, { once: true });
  }
  window.addEventListener("load", alignFooterLogoHeight);
  window.addEventListener("resize", alignFooterLogoHeight, { passive: true });
}
