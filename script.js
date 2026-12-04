'use strict';

// Add your verified studio address to enable email drafts.
document.querySelector('#contactForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    // Add your Formspree form ID here
    const response = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
        method: 'POST',
        body: formData
    });
    if (response.ok) {
        form.reset();
        document.querySelector('#formStatus').textContent = 'Message sent successfully!';
    } else {
        document.querySelector('#formStatus').textContent = 'Failed to send message.';
    }
    anchor.append(...icon.childNodes);
    icon.replaceWith(anchor);
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function initializeHero() {
    const hero = document.querySelector('#artworkWrapper');
    const clouds = [...hero.querySelectorAll('.cloud-puff')].map(element => ({
        element,
        speed: Number(element.dataset.speed),
        x: Number(element.dataset.dirX),
        y: Number(element.dataset.dirY)
    }));

    hero.addEventListener('pointermove', event => {
        if (reduceMotion.matches || event.pointerType === 'touch') return;
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        for (const cloud of clouds) {
            cloud.element.style.setProperty('--push-x', (cloud.x * 100 * cloud.speed - x * 45) + 'px');
            cloud.element.style.setProperty('--push-y', (cloud.y * 65 * cloud.speed - y * 30) + 'px');
        }
    });
    hero.addEventListener('pointerleave', () => {
        for (const {element} of clouds) {
            element.style.removeProperty('--push-x');
            element.style.removeProperty('--push-y');
        }
    });

}

if (document.querySelector('#artworkWrapper')) initializeHero();

const cursor = document.querySelector('.studio-cursor');
document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduceMotion.matches) return;
    cursor.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
    cursor.classList.add('visible');
    cursor.classList.toggle('over-control', Boolean(event.target.closest('a, button')));
});
document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

if (document.querySelector('.hero-main-title')) {
    const heading = document.querySelector('.hero-main-title');
    heading.setAttribute('aria-label', heading.textContent);
    const title = [...heading.textContent];
    heading.replaceChildren(...title.map((letter, index) => {
        if (letter === ' ') return document.createTextNode(letter);
        const span = document.createElement('span');
        span.textContent = letter;
        span.setAttribute('aria-hidden', 'true');
        span.style.setProperty('--letter', index);
        return span;
    }));
    const loader = document.querySelector('.studio-loader');
    loader.classList.add('loading');
    setTimeout(() => loader.remove(), 1200);

}
 
const menu = document.querySelector('#menuToggle');
const navGroups = document.querySelectorAll('.nav-group');
function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    navGroups.forEach(group => group.classList.toggle('active', open));
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.querySelector('.navbar').addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
});
document.querySelector('.navbar').addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
    }
});

const modal = document.querySelector('#projectModal');
const modalImage = document.querySelector('#modalImage');
const projectLink = document.querySelector('#modalLink');
let artworkTrigger;
document.querySelectorAll('.train-card').forEach(card => {
    card.addEventListener('click', () => {
        artworkTrigger = card;
        const title = card.querySelector('.art-title').textContent;
        document.querySelector('#modalTitle').textContent = title;
        document.querySelector('#modalText').textContent = card.querySelector('.art-desc').textContent;
        modalImage.src = card.querySelector('img').currentSrc || card.querySelector('img').src;
        modalImage.alt = title;
        const url = card.dataset.url;
        projectLink.hidden = !url || !/^https?:\/\//i.test(url);
        if (projectLink.hidden) projectLink.removeAttribute('href');
        else projectLink.href = url;
        modal.showModal();
    });
});
modal.addEventListener('close', () => artworkTrigger?.focus({preventScroll: true}));
modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
});

// Load with defer, after the homepage script that opens the artwork dialog.
(() => {
    const viewport = document.querySelector('#trainViewport');
    const track = viewport?.querySelector('.train-track');
    const cards = track ? [...track.querySelectorAll(':scope > .train-card')] : [];
    if (!cards.length || viewport.classList.contains('train-running')) return;

    const dotsGroup = document.querySelector('#trainDots');
    const motion = document.querySelector('#motionToggle');
    const modal = document.querySelector('#projectModal');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let overArtwork = matchMedia('(any-hover: hover)').matches && Boolean(track.querySelector('.train-card:hover'));
    const speed = 48; // Pixels per second. Increase for a faster train.
    let paused = reduced.matches;
    let inView = true;
    let dragging = false;
    let frame = 0;
    let previousTime = null;
    let position = 0;
    let cycle = 0;
    let centers = [];
    let activeIndex = -1;
    let lastWritten = 0;
    let resumeAfter = 0;

    // The existing stylesheet uses nth-child for some image crops. Preserve
    // those crops when we insert identical scenery at each end of the track.
    const crops = cards.map(card => {
        const img = card.querySelector('img');
        if (!img) return null;
        const style = getComputedStyle(img);
        return [style.objectPosition, style.scale, style.transformOrigin];
    });
    cards.forEach((card, i) => {
        const img = card.querySelector('img');
        if (img) [img.style.objectPosition, img.style.scale, img.style.transformOrigin] = crops[i];
    });

    function copySet() {
        return cards.map(original => {
            const copy = original.cloneNode(true);
            copy.removeAttribute('id');
            copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
            copy.setAttribute('aria-hidden', 'true');
            copy.tabIndex = -1;
            copy.querySelectorAll('a, button, input, [tabindex]').forEach(node => { node.tabIndex = -1; });
            copy.addEventListener('click', event => {
                event.preventDefault();
                original.click();
            });
            return copy;
        });
    }

    viewport.classList.add('train-running');
    track.prepend(...copySet());
    const after = copySet();
    track.append(...after);

    const dots = cards.map((card, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'dot';
        dot.setAttribute('aria-label', 'Show ' + (card.querySelector('.art-title')?.textContent.trim() || 'artwork ' + (index + 1)));
        dot.addEventListener('click', () => {
            writePosition(centers[index] - viewport.clientWidth / 2);
            resumeAfter = performance.now() + 1500;
        });
        return dot;
    });
    dotsGroup?.replaceChildren(...dots);

    function updateDots() {
        if (!cycle || !dotsGroup) return;
        const middle = viewport.scrollLeft + viewport.clientWidth / 2;
        let nearest = 0;
        let best = Infinity;
        centers.forEach((center, index) => {
            const offset = Math.abs(center - middle) % cycle;
            const distance = Math.min(offset, cycle - offset);
            if (distance < best) { best = distance; nearest = index; }
        });
        if (nearest === activeIndex) return;
        activeIndex = nearest;
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === nearest);
            dot.setAttribute('aria-current', String(index === nearest));
        });
    }

    function writePosition(value) {
        position = value;
        viewport.scrollLeft = value;
        lastWritten = viewport.scrollLeft;
        updateDots();
    }

    function measure() {
        const selected = Math.max(activeIndex, 0);
        const left = viewport.getBoundingClientRect().left + viewport.clientLeft;
        centers = cards.map(card => {
            const rect = card.getBoundingClientRect();
            return rect.left - left + viewport.scrollLeft + rect.width / 2;
        });
        cycle = after[0].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
        writePosition(centers[selected] - viewport.clientWidth / 2);
    }

    function tick(time) {
        frame = 0;
        const elapsed = previousTime === null ? 0 : Math.min(time - previousTime, 64);
        previousTime = time;
        if (cycle > 0 && time >= resumeAfter) {
            const first = centers[0] - viewport.clientWidth / 2;
            const advance = position - first + speed * elapsed / 1000;
            writePosition(first + ((advance % cycle) + cycle) % cycle);
        }
        frame = requestAnimationFrame(tick);
    }

    function syncPlayback() {
        const playing = !paused && inView && !document.hidden && !modal?.open &&
            !dragging && !overArtwork && !viewport.querySelector(':focus-visible');
        if (playing && !frame) {
            previousTime = null;
            frame = requestAnimationFrame(tick);
        } else if (!playing && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
        if (motion) motion.textContent = paused ? 'Play gallery' : 'Pause gallery';
    }

    viewport.addEventListener('scroll', () => {
        if (viewport.scrollLeft !== lastWritten) {
            position = viewport.scrollLeft;
            resumeAfter = performance.now() + 900;
        }
        updateDots();
    }, { passive: true });

    motion?.addEventListener('click', () => { paused = !paused; syncPlayback(); });
    reduced.addEventListener('change', () => { paused = reduced.matches; syncPlayback(); });
    viewport.addEventListener('pointerdown', () => { dragging = true; syncPlayback(); });
    function releasePointer() { dragging = false; syncPlayback(); }
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);
    function updateHover(target) {
        const card = target instanceof Element && target.closest('.train-card');
        overArtwork = Boolean(card && track.contains(card));
        syncPlayback();
    }
    viewport.addEventListener('pointerover', event => {
        if (event.pointerType !== 'touch') updateHover(event.target);
    });
    viewport.addEventListener('pointerout', event => {
        if (event.pointerType !== 'touch') updateHover(event.relatedTarget);
    });
    viewport.addEventListener('focusin', syncPlayback);
    viewport.addEventListener('focusout', () => queueMicrotask(syncPlayback));
    document.addEventListener('visibilitychange', syncPlayback);
    if (modal) new MutationObserver(syncPlayback).observe(modal, { attributes: true, attributeFilter: ['open'] });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            syncPlayback();
        }).observe(viewport);
    }
    window.addEventListener('resize', measure);
    measure();
    syncPlayback();
})();


// Add your studio profile URLs here to activate the matching footer icons.
const profiles = {instagram: '', facebook: ''};
document.querySelectorAll('[data-profile]').forEach(icon => {
    const href = profiles[icon.dataset.profile];
    if (!href || !/^https:\/\//i.test(href)) return;
    const anchor = document.createElement('a');
    anchor.className = icon.className;
    anchor.href = href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.setAttribute('aria-label', icon.dataset.profile === 'instagram' ? 'Instagram' : 'Facebook');
    anchor.append(...icon.childNodes);
    icon.replaceWith(anchor);
});

document.querySelector('#contactForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = ['Name: ' + form.get('name'), 'Email: ' + form.get('email'),
        'Phone: ' + (form.get('phone') || '—'), '', form.get('message')].join('\n');
    const status = document.querySelector('#formStatus');
    if (studioEmail) {
        location.href = 'mailto:' + studioEmail + '?subject=' +
            encodeURIComponent('Project inquiry for Sara Lunn Studio') + '&body=' + encodeURIComponent(body);
        status.textContent = 'Review and send your draft in your email app.';
        return;
    }
    try {
        await navigator.clipboard.writeText(body);
        status.textContent = 'Draft copied. The studio email is still being set up.';
    } catch {
        status.textContent = 'The studio email is still being set up. Your draft remains in the form.';
    }
});
