const hiddenElements = document.querySelectorAll(".hidden");

const observer = new IntersectionObserver((entries)=>{

    entries.forEach((entry)=>{

        if(entry.isIntersecting){

            entry.target.classList.add("show");

        }

    });

});

hiddenElements.forEach((el)=>observer.observe(el));

// =============================
// CMS-POWERED WEBSITE CONTENT
// Content is managed in /content through Pages CMS.
// =============================
const modal = document.getElementById("streamModal");
const closeModal = document.querySelector(".close");
const spotifyLink = document.querySelector(".spotify-link");
const appleLink = document.querySelector(".apple-link");
const audiomackLink = document.querySelector(".audiomack-link");
const youtubeLink = document.querySelector(".youtube-link");

function safeText(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function safeUrl(value = "") {
    try {
        const url = new URL(value, window.location.href);
        return ["http:", "https:"].includes(url.protocol) ? url.href : "#";
    } catch (_) { return "#"; }
}

let releaseMap = {};

function streamButton(release) {
    return `<button class="hero-btn open-stream" data-song="${safeText(release.id)}">STREAM NOW</button>`;
}

function renderReleases(releases) {
    const visible = releases.filter(item => item.visible !== false);
    releaseMap = Object.fromEntries(visible.map(item => [item.id, item]));
    const featured = visible.find(item => item.featured) || visible[0];
    const featuredRoot = document.getElementById("featured-release-container");
    const listRoot = document.getElementById("discography-list");

    if (featuredRoot) {
        featuredRoot.innerHTML = featured ? `
            <div class="release-card">
                <img src="${safeText(featured.artwork || '')}" alt="${safeText(featured.title)} cover artwork">
                <div class="release-info">
                    <h3>${safeText(featured.title)}</h3>
                    <p>${safeText(featured.artistLine || featured.description || '')} Out now on all major streaming platforms.</p>
                    ${streamButton(featured)}
                </div>
            </div>` : "<p>New music coming soon.</p>";
    }

    if (listRoot) {
        listRoot.innerHTML = visible.map(item => `
            <div class="sound-card">
                <div class="cover"><img src="${safeText(item.artwork || '')}" alt="${safeText(item.title)} artwork" loading="lazy"></div>
                <div class="sound-info">
                    <h3>${safeText(item.title)}</h3>
                    <p><strong>${safeText(item.year)} · ${safeText(item.releaseType || 'Release')}</strong> — ${safeText(item.description || item.artistLine || '')}</p>
                    ${streamButton(item)}
                </div>
            </div>`).join("");
    }
}

function renderGallery(items) {
    const root = document.getElementById("gallery-list");
    if (!root) return;
    root.innerHTML = items.map(item => `
        <img src="${safeText(item.image || '')}" alt="${safeText(item.alt || 'Blaqnem gallery photograph')}" loading="lazy">
    `).join("");
    root.querySelectorAll("img").forEach(image => image.addEventListener("click", () => {
        const lightbox = document.getElementById("lightbox");
        const lightboxImg = document.getElementById("lightbox-img");
        if (lightbox && lightboxImg) {
            lightbox.classList.add("active");
            lightboxImg.src = image.src;
            lightboxImg.alt = image.alt;
        }
    }));
}

async function loadManagedContent() {
    try {
        const [releasesRes, profileRes, galleryRes, settingsRes] = await Promise.all([
            fetch("content/releases.json"),
            fetch("content/profile.json"),
            fetch("content/gallery.json"),
            fetch("content/settings.json")
        ]);
        if (!releasesRes.ok || !profileRes.ok || !galleryRes.ok || !settingsRes.ok) throw new Error("Content files could not be loaded");
        const [releases, profile, gallery, settings] = await Promise.all([
            releasesRes.json(), profileRes.json(), galleryRes.json(), settingsRes.json()
        ]);
        renderReleases(releases);
        renderGallery(gallery);

        const shortBio = document.getElementById("artist-short-bio");
        const biography = document.getElementById("artist-biography");
        const quote = document.getElementById("artist-quote");
        const portrait = document.getElementById("artist-portrait");
        if (shortBio) shortBio.textContent = profile.shortBio || "";
        if (biography) biography.innerHTML = (profile.biography || "").split(/\n\s*\n/).map(paragraph => `<p>${safeText(paragraph)}</p>`).join("");
        if (quote) quote.textContent = profile.quote ? `“${profile.quote}”` : "";
        if (portrait && profile.portrait) portrait.src = profile.portrait;
        const epk = document.getElementById("epk-download");
        if (epk && profile.epk) epk.href = profile.epk;
        document.querySelectorAll("[data-setting]").forEach(link => {
            const key = link.dataset.setting;
            if (settings[key]) link.href = safeUrl(settings[key]);
        });
    } catch (error) {
        console.error("BLAQNEM content loading error:", error);
    }
}

loadManagedContent();

// One delegated listener also handles buttons rendered from CMS content.
document.addEventListener("click", event => {
    const button = event.target.closest(".open-stream");
    if (!button) return;
    const release = releaseMap[button.dataset.song];
    if (!release || !modal) return;
    spotifyLink.href = safeUrl(release.spotify);
    appleLink.href = safeUrl(release.apple);
    audiomackLink.href = safeUrl(release.audiomack);
    youtubeLink.href = safeUrl(release.youtube);
    modal.style.display = "flex";
});

if (closeModal) closeModal.addEventListener("click", () => { modal.style.display = "none"; });
window.addEventListener("click", event => {
    if (event.target === modal) modal.style.display = "none";
});

// =============================
// GALLERY LIGHTBOX
// =============================
const lightbox = document.getElementById("lightbox");
const lightboxClose = document.querySelector(".lightbox-close");
if (lightboxClose) lightboxClose.addEventListener("click", () => lightbox.classList.remove("active"));
if (lightbox) lightbox.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.classList.remove("active");
});

const menuToggle = document.querySelector(".menu-toggle");

const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {

    navLinks.classList.toggle("active");

    menuToggle.classList.toggle("active");

});

const links = document.querySelectorAll(".nav-links a");

links.forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("active");

        menuToggle.classList.remove("active");

    });

});

// ====================================
// SCROLL REVEAL
// ====================================

window.addEventListener("scroll", () => {

    const scrollTop = window.scrollY;

    const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress = (scrollTop / docHeight) * 100;

    document.getElementById("progress-bar").style.width =
        progress + "%";

});

window.addEventListener("load", () => {

    setTimeout(() => {

        document
            .getElementById("loader")
            .classList.add("hide");

    }, 1800);

});

