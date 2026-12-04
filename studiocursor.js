(() => {
    const cursor = document.querySelector('.studio-cursor')
        || document.createElement('span');

    cursor.className = 'studio-cursor';
    cursor.textContent = '✦';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.append(cursor);

    const purpleTargets = [
        'a', 'button', 'img', '[role="button"]',
        '.train-card', '.artist-photo-frame', '.artist-arch',
        '.studio-social', '[data-cursor-glow]'
    ].join(', ');

    function hideCursor() {
        cursor.classList.remove('visible', 'over-control');
    }

    document.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') {
            hideCursor();
            return;
        }

        const target = event.target;
        if (!(target instanceof Element)) return;

        // Show the sparkle inside artwork and commission pop-ups too.
        const layer = target.closest('dialog[open]') || document.body;
        if (cursor.parentElement !== layer) layer.append(cursor);

        cursor.style.transform =
            `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;

        cursor.classList.add('visible');
        cursor.classList.toggle('over-control', Boolean(target.closest(purpleTargets)));
    });

    document.documentElement.addEventListener('pointerleave', hideCursor);
    window.addEventListener('blur', hideCursor);
})();