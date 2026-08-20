/* =========================================================
   Lara's Hairline — script.js
   Vanilla JS only. No external libraries.
   ========================================================= */

/* -----------------------------------------------------------
   WHATSAPP CONFIG
   Update WHATSAPP_NUMBER with the real number (country code,
   no "+", no spaces or dashes) — e.g. "2348109834919".
   ----------------------------------------------------------- */
const WHATSAPP_NUMBER = "2348109834919";

// Pre-filled messages per button "type". Add/edit freely.
const WHATSAPP_MESSAGES = {
  booking: "Hello Lara's Hairline, I would like to book an appointment. Please help me with availability.",
  quote: "Hello Lara's Hairline, I would like to get a quote for a hairstyle. I can send a picture of the style I want.",
  training: "Hello Lara's Hairline, I'm interested in your hairdressing training. Please send me more information.",
  referral: "Hello Lara's Hairline, I would like to refer a friend.",
  directions: "Hello Lara's Hairline, I need help finding directions to the salon.",
};

/**
 * Builds a wa.me link from a message type (and optional service name)
 * and returns the full URL.
 */
function buildWhatsAppLink(type, service) {
  let message = WHATSAPP_MESSAGES[type] || WHATSAPP_MESSAGES.booking;

  if (type === "quote" && service) {
    message = `Hello Lara's Hairline, I would like to get a quote for ${service}. I can send a picture of the style I want.`;
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Wires up every element with the .whatsapp-link class so its href
 * points to a dynamically generated WhatsApp deep link, based on
 * data-msg-type (and optional data-service) attributes.
 */
function initWhatsAppLinks() {
  const links = document.querySelectorAll(".whatsapp-link");
  links.forEach((link) => {
    const type = link.dataset.msgType || "booking";
    const service = link.dataset.service || "";
    link.setAttribute("href", buildWhatsAppLink(type, service));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener");
  });
}

/* -----------------------------------------------------------
   MOBILE NAVIGATION TOGGLE
   ----------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  const iconOpen = document.getElementById("icon-open");
  const iconClose = document.getElementById("icon-close");

  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = !menu.classList.contains("hidden");
    menu.classList.toggle("hidden");
    iconOpen.classList.toggle("hidden");
    iconClose.classList.toggle("hidden");
    toggle.setAttribute("aria-expanded", String(!isOpen));
  });

  // Close mobile menu when a link is tapped
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", (e) => {
      // Let WhatsApp links open normally, just also close the menu
      menu.classList.add("hidden");
      iconOpen.classList.remove("hidden");
      iconClose.classList.add("hidden");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* -----------------------------------------------------------
   NAVBAR BACKGROUND ON SCROLL
   ----------------------------------------------------------- */
function initNavbarScrollState() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  function updateNavbar() {
    if (window.scrollY > 30) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  updateNavbar();
  window.addEventListener("scroll", updateNavbar, { passive: true });
}

/* -----------------------------------------------------------
   ACTIVE NAV LINK HIGHLIGHTING
   Highlights the nav link matching the section currently
   in view, using IntersectionObserver.
   ----------------------------------------------------------- */
function initActiveNavHighlighting() {
  const sections = document.querySelectorAll("main, section[id], #home");
  const navLinks = document.querySelectorAll(".nav-link");

  const sectionIds = Array.from(document.querySelectorAll("section[id]")).map((s) => s.id);
  if (sectionIds.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            if (href === `#${id}`) {
              link.classList.add("active");
            } else {
              link.classList.remove("active");
            }
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));
}

/* -----------------------------------------------------------
   REVEAL-ON-SCROLL ANIMATIONS
   ----------------------------------------------------------- */
function initRevealOnScroll() {
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* -----------------------------------------------------------
   GALLERY FILTERING
   ----------------------------------------------------------- */
function initGalleryFilter() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const galleryItems = document.querySelectorAll(".gallery-item");
  if (filterButtons.length === 0) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;

      galleryItems.forEach((item) => {
        const category = item.dataset.category;
        const matches = filter === "all" || category === filter;
        item.classList.toggle("hidden-item", !matches);
      });
    });
  });
}

/* -----------------------------------------------------------
   IMAGE LIGHTBOX
   ----------------------------------------------------------- */
function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const closeBtn = document.getElementById("lightbox-close");
  const galleryImgs = document.querySelectorAll(".gallery-item img");

  if (!lightbox || !lightboxImg) return;

  function openLightbox(src, alt) {
    lightboxImg.setAttribute("src", src);
    lightboxImg.setAttribute("alt", alt || "Enlarged hairstyle photo");
    lightbox.classList.remove("hidden");
    lightbox.classList.add("flex");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
    lightbox.classList.remove("flex");
    lightboxImg.setAttribute("src", "");
    document.body.style.overflow = "";
  }

  galleryImgs.forEach((img) => {
    img.addEventListener("click", () => openLightbox(img.src, img.alt));
  });

  closeBtn?.addEventListener("click", closeLightbox);

  // Click outside the image (on the dark overlay) closes it
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Escape key closes it
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });
}

/* -----------------------------------------------------------
   SCROLL-TO-TOP BUTTON
   ----------------------------------------------------------- */
function initScrollTopButton() {
  const btn = document.getElementById("scroll-top-btn");
  if (!btn) return;

  function toggleVisibility() {
    if (window.scrollY > 500) {
      btn.classList.remove("hidden-btn");
    } else {
      btn.classList.add("hidden-btn");
    }
  }

  toggleVisibility();
  window.addEventListener("scroll", toggleVisibility, { passive: true });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* -----------------------------------------------------------
   FOOTER YEAR
   ----------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* -----------------------------------------------------------
   INIT
   ----------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initWhatsAppLinks();
  initMobileMenu();
  initNavbarScrollState();
  initActiveNavHighlighting();
  initRevealOnScroll();
  initGalleryFilter();
  initLightbox();
  initScrollTopButton();
  initFooterYear();
});