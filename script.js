// BLAQNEM CMS integration
const $ = (s, root = document) => root.querySelector(s);
const modal = $("#streamModal");
const closeModal = $(".close");
const streamLinks = {
  spotify: $(".spotify-link"),
  apple: $(".apple-link"),
  audiomack: $(".audiomack-link"),
  youtube: $(".youtube-link")
};

let releaseMap = {};

function safeText(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[c]);
}
function safeUrl(value = "") {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw, location.href);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch (_) { return ""; }
}
function fetchJson(path, fallback) {
  return fetch(path, {cache:"no-cache"})
    .then(r => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); })
    .catch(error => { console.warn("BLAQNEM CMS:", error); return fallback; });
}
function streamButton(item) {
  return `<button type="button" class="hero-btn open-stream" data-song="${safeText(item.id)}">STREAM NOW</button>`;
}

function renderReleases(data) {
  const releases = Array.isArray(data) ? data.filter(x => x && x.visible !== false) : [];
  releaseMap = Object.fromEntries(releases.filter(x => x.id).map(x => [x.id, x]));
  const featured = releases.find(x => x.featured) || releases[0] || null;

  const featuredRoot = $("#featured-release-container");
  const listRoot = $("#discography-list");
  const heroButton = $("#hero-listen-button") || $(".hero .open-stream");

  if (heroButton) {
    if (featured?.id) {
      heroButton.dataset.song = featured.id;
      heroButton.disabled = false;
    } else {
      heroButton.removeAttribute("data-song");
      heroButton.disabled = true;
    }
  }

  if (featuredRoot) {
    featuredRoot.innerHTML = featured ? `
      <div class="release-card">
        <img src="${safeText(featured.artwork || "")}" alt="${safeText(featured.title || "Release")} cover artwork" loading="lazy">
        <div class="release-info">
          <h3>${safeText(featured.title || "")}</h3>
          <p>${safeText(featured.artistLine || featured.description || "")} Out now on all major streaming platforms.</p>
          ${streamButton(featured)}
        </div>
      </div>` : "<p>New music coming soon.</p>";
  }

  if (listRoot) {
    listRoot.innerHTML = releases.map(item => `
      <div class="sound-card">
        <div class="cover"><img src="${safeText(item.artwork || "")}" alt="${safeText(item.title || "Release")} artwork" loading="lazy"></div>
        <div class="sound-info">
          <h3>${safeText(item.title || "")}</h3>
          <p><strong>${safeText(item.year || "")} · ${safeText(item.releaseType || "Release")}</strong> — ${safeText(item.description || item.artistLine || "")}</p>
          ${streamButton(item)}
        </div>
      </div>`).join("");
  }
}

function renderGallery(items) {
  const root = $("#gallery-list");
  if (!root) return;
  root.innerHTML = (Array.isArray(items) ? items : []).map(item => `
    <img src="${safeText(item.image || item.path || "")}" alt="${safeText(item.alt || "Blaqnem gallery photograph")}" loading="lazy">
  `).join("");

  root.querySelectorAll("img").forEach(img => img.addEventListener("click", () => {
    const box = $("#lightbox"), boxImg = $("#lightbox-img");
    if (box && boxImg) {
      box.classList.add("active");
      boxImg.src = img.src;
      boxImg.alt = img.alt;
    }
  }));
}

function renderContact(profile) {
  const root = $("#contact-details");
  if (!root) return;
  const email = String(profile.bookingEmail || "").trim();
  const phone = String(profile.whatsapp || "").replace(/\D/g, "");
  const blocks = [];

  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
blocks.push(`<a class="contact-action" href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}" target="_blank" rel="noopener noreferrer"><i class="fa-regular fa-envelope" aria-hidden="true"></i> Email for bookings</a>`);
  }
  if (phone) {
    blocks.push(`<a class="contact-action" href="https://wa.me/${phone}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>Chat on WhatsApp</span></a>`);
  }
  root.innerHTML = blocks.join("");
  root.hidden = blocks.length === 0;
}

function renderProfile(profile = {}, settings = {}) {
  const shortBio = $("#artist-short-bio");
  const biography = $("#artist-biography");
  const quote = $("#artist-quote");
  const portrait = $("#artist-portrait");
  const epk = $("#epk-download");

  if (shortBio) shortBio.textContent = profile.shortBio || "";
  if (biography) {
    biography.innerHTML = String(profile.biography || "").split(/\n\s*\n/).filter(Boolean)
      .map(p => `<p>${safeText(p)}</p>`).join("");
  }
  if (quote) quote.textContent = profile.quote ? `“${profile.quote}”` : "";
  if (portrait && safeUrl(profile.portrait)) portrait.src = safeUrl(profile.portrait);
  if (epk && safeUrl(profile.epk)) epk.href = safeUrl(profile.epk);

  // Profile CMS fields take priority; settings.json and existing HTML links are fallbacks.
  const socials = {
    spotifyArtist: profile.spotifyArtist || settings.spotifyArtist,
    appleMusicArtist: profile.appleMusicArtist || settings.appleMusicArtist,
    audiomackArtist: profile.audiomackArtist || settings.audiomackArtist,
    youtube: profile.youtubeArtist || profile.youtube || settings.youtube || settings.youtubeArtist,
    instagram: profile.instagram || settings.instagram,
    tiktok: profile.tiktok || settings.tiktok,
    x: profile.x || settings.x,
    facebook: profile.facebook || settings.facebook
  };

  document.querySelectorAll("[data-setting]").forEach(link => {
    const key = link.dataset.setting;
    const url = safeUrl(socials[key] || settings[key]);
    if (url) {
      link.href = url;
      link.hidden = false;
    } else if (!safeUrl(link.getAttribute("href"))) {
      link.hidden = true;
    }
  });
  renderContact(profile);
}

async function loadManagedContent() {
  const [releases, profile, gallery, settings] = await Promise.all([
    fetchJson("content/releases.json", []),
    fetchJson("content/profile.json", {}),
    fetchJson("content/gallery.json", []),
    fetchJson("content/settings.json", {})
  ]);
  renderReleases(releases);
  renderGallery(gallery);
  renderProfile(profile, settings);
}
loadManagedContent();

// Delegated handler supports CMS-rendered stream buttons and the hero button.
document.addEventListener("click", event => {
  const button = event.target.closest(".open-stream");
  if (!button || !modal) return;
  const release = releaseMap[button.dataset.song];
  if (!release) return;

  const values = {
    spotify: release.spotify,
    apple: release.apple,
    audiomack: release.audiomack,
    youtube: release.youtube
  };
  let available = false;
  Object.entries(streamLinks).forEach(([key, anchor]) => {
    if (!anchor) return;
    const url = safeUrl(values[key]);
    anchor.href = url || "#";
    anchor.hidden = !url;
    if (url) available = true;
  });
  if (available) modal.style.display = "flex";
});

if (closeModal) closeModal.addEventListener("click", () => { if (modal) modal.style.display = "none"; });
window.addEventListener("click", event => { if (event.target === modal) modal.style.display = "none"; });

// Gallery lightbox
const lightbox = $("#lightbox");
const lightboxClose = $(".lightbox-close");
if (lightboxClose) lightboxClose.addEventListener("click", () => lightbox.classList.remove("active"));
if (lightbox) lightbox.addEventListener("click", event => {
  if (event.target === lightbox) lightbox.classList.remove("active");
});

// Mobile navigation
const menuToggle = $(".menu-toggle"), navLinks = $(".nav-links");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
    menuToggle.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", menuToggle.classList.contains("active") ? "true" : "false");
  });
  navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

// Scroll progress
function updateProgress() {
  const bar = $("#progress-bar");
  if (!bar) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = `${max > 0 ? Math.min(100, scrollY / max * 100) : 0}%`;
}
addEventListener("scroll", updateProgress, {passive:true});
addEventListener("resize", updateProgress);
updateProgress();

// Scroll reveal
const hiddenElements = document.querySelectorAll(".hidden");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  }), {threshold:0.08});
  hiddenElements.forEach(el => observer.observe(el));
} else {
  hiddenElements.forEach(el => el.classList.add("show"));
}

// Loader
addEventListener("load", () => setTimeout(() => {
  const loader = $("#loader");
  if (loader) loader.classList.add("hide");
}, 800));
