(() => {
    const storageKey = 'sara-lunn-theme';
    const modes = ['light', 'ancient', 'dark'];
    const root = document.documentElement;

    function readTheme() {
        try {
            return localStorage.getItem(storageKey);
        } catch {
            return 'light';
        }
    }

    function applyTheme(value) {
        const theme = modes.includes(value) ? value : 'light';
        root.dataset.theme = theme;

        document.querySelectorAll('.studio-theme-switch button').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.mode === theme));
        });
    }

    // Set the colors before the page appears.
    applyTheme(readTheme());

    function addThemeSwitch() {
        const nav = document.querySelector('#navLeft');
        if (!nav || nav.querySelector('.studio-theme-switch')) return;

        const item = document.createElement('li');
        item.innerHTML = `
            <div class="studio-theme-switch" role="group" aria-label="Website theme">
                <button type="button" data-mode="light"
                        aria-label="Light theme" title="Light theme">
                    <span aria-hidden="true">☀</span>
                </button>
                <button type="button" data-mode="ancient"
                        aria-label="Ancient theme" title="Ancient theme">
                    <img src="scroll.png" alt="" width="20" height="20">
                </button>
                <button type="button" data-mode="dark"
                        aria-label="Dark theme" title="Dark theme">
                    <span aria-hidden="true">☾</span>
                </button>
            </div>`;

        // Reuse the old button's position if you added it earlier.
        const oldItem = nav.querySelector('[data-theme-toggle]')?.closest('li');
        if (oldItem) oldItem.replaceWith(item);
        else nav.append(item);

        item.addEventListener('click', event => {
            const button = event.target.closest('button[data-mode]');
            if (!button) return;

            applyTheme(button.dataset.mode);
            try {
                localStorage.setItem(storageKey, button.dataset.mode);
            } catch {
                // The choice still applies to this page.
            }
        });

        applyTheme(root.dataset.theme);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addThemeSwitch, { once: true });
    } else {
        addThemeSwitch();
    }

    window.addEventListener('storage', event => {
        if (event.key === storageKey || event.key === null) applyTheme(readTheme());
    });

    window.addEventListener('pageshow', event => {
        if (event.persisted) applyTheme(readTheme());
    });
})();