// Show the artist's initials if their photo hasn't been added yet.
document.querySelectorAll(".artist-arch img").forEach(photo => {
    const showInitials = () => { photo.hidden = true; };

    photo.addEventListener("error", showInitials, { once: true });

    if (photo.complete && photo.naturalWidth === 0) {
        showInitials();
    }
});

// The first visible profile animates on page load.
// The next profile animates when you scroll down to it.
if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        }
    }, { threshold: 0.12 });

    document.querySelectorAll(".artist-profile").forEach(profile => {
        observer.observe(profile);
    });
}
const artistProfiles = document.querySelectorAll(".artist-story .artist-profile");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let scrollFrame = 0;

function updateArtistText() {
    scrollFrame = 0;

    const viewportHeight = window.innerHeight;
    const distance = window.innerWidth <= 700 ? 10 : 26;

    for (const profile of artistProfiles) {
        const box = profile.getBoundingClientRect();
        const center = box.top + box.height / 2;

        // Goes from 1 to -1 as the section travels through the screen.
        const progress = (center - viewportHeight / 2)
            / ((viewportHeight + box.height) / 2);

        const offset = Math.max(-1, Math.min(1, progress)) * distance;
        profile.style.setProperty("--artist-scroll-y", `${offset.toFixed(2)}px`);
    }
}

function scheduleArtistText() {
    if (motionPreference.matches || scrollFrame) return;
    scrollFrame = requestAnimationFrame(updateArtistText);
}

window.addEventListener("scroll", scheduleArtistText, { passive: true });
window.addEventListener("resize", scheduleArtistText);
window.addEventListener("pageshow", scheduleArtistText);
motionPreference.addEventListener("change", scheduleArtistText);
scheduleArtistText();