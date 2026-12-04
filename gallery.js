
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const glowDistance = 14;

    // These are the things that make the cursor turn purple.
    const glowTargets = [
        ".navbar a",
        ".menu-toggle",
        ".commission-options button",
        ".request-button",
        "#closeRequest",
        "[data-cursor-glow]"
    ].join(", ");

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;

        // While the request form is open, only its controls trigger the glow.
        const area = document.querySelector("#requestDialog[open]") || document;
        const targets = area.querySelectorAll(glowTargets);

        const isNear = Array.from(targets).some(target => {
            const box = target.getBoundingClientRect();
            if (!box.width || !box.height) return false;

            const dx = Math.max(box.left - event.clientX, 0, event.clientX - box.right);
            const dy = Math.max(box.top - event.clientY, 0, event.clientY - box.bottom);

            return Math.hypot(dx, dy) <= glowDistance;
        });

        document.documentElement.classList.toggle("sparkle-near", isNear);
    });

    document.documentElement.addEventListener("pointerleave", () => {
        document.documentElement.classList.remove("sparkle-near");
    });
}
const artworkDialog = document.querySelector("#projectModal");
const artworkImage = document.querySelector("#modalImage");
const artworkTitle = document.querySelector("#modalTitle");
const artworkText = document.querySelector("#modalText");
const studioCursor = document.querySelector(".studio-cursor");
const cursorHome = studioCursor?.parentElement;

artworkDialog.addEventListener("close", () => {
    if (studioCursor && cursorHome) {
        cursorHome.append(studioCursor);
    }
});
document.querySelectorAll(".gallery-card").forEach(card => {
    card.addEventListener("click", () => {
        const image = card.querySelector("img");
        const title = card.querySelector(".art-title").textContent.trim();

        artworkImage.src = image.currentSrc || image.src;
        artworkImage.alt = image.alt || title;
        artworkTitle.textContent = title;
        artworkText.textContent = card.querySelector(".art-desc").textContent.trim();

        artworkDialog.showModal();
        if (studioCursor) artworkDialog.append(studioCursor);
    });
});