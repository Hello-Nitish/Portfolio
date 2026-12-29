/**
 * Behaviour shared by the redesigned inner pages: timeline progress, cursor light,
 * certificate filters and the full-size photo viewer. Every page reads fully without it.
 */
(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Timeline: the solid line follows the reader
    const timeline = document.querySelector('.pg-timeline');
    if (timeline) {
        let queued = false;
        const update = () => {
            queued = false;
            const box = timeline.getBoundingClientRect();
            // the reading point sits at 60% of the screen and slides to the bottom as the page runs out
            const view = window.innerHeight, left = document.documentElement.scrollHeight - view - window.scrollY;
            const read = (view * 0.6 + Math.max(0, view * 0.4 - left) - box.top) / box.height;
            timeline.style.setProperty('--read', Math.min(1, Math.max(0, read)).toFixed(4));
        };
        const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
        window.addEventListener('scroll', queue, { passive: true });
        new ResizeObserver(queue).observe(timeline);
        window.addEventListener('resize', queue, { passive: true });
        update();
    }

    // Soft light under the cursor
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.addEventListener('pointermove', (e) => {
            const card = e.target.closest && e.target.closest('.pg-card');
            if (!card) return;
            const box = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - box.left}px`);
            card.style.setProperty('--my', `${e.clientY - box.top}px`);
        }, { passive: true });
    }

    // Print every role in full, then put things back
    let closed = [];
    window.addEventListener('beforeprint', () => {
        closed = [...document.querySelectorAll('details:not([open])')];
        closed.forEach((d) => { d.open = true; });
    });
    window.addEventListener('afterprint', () => { closed.forEach((d) => { d.open = false; }); });

    // Certificate filters
    const filters = document.querySelector('.pg-filters');
    if (filters) {
        const items = [...document.querySelectorAll('.pg-cert')];
        const status = document.getElementById('cert-status');
        filters.hidden = false;
        const apply = (group) => {
            filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
            items.forEach((item) => { item.hidden = group !== 'all' && item.dataset.group !== group; });
            status.textContent = `Showing ${items.filter((item) => !item.hidden).length} of ${items.length}`;
        };
        filters.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button || button.getAttribute('aria-pressed') === 'true') return;
            if (!document.startViewTransition || calm.matches) { apply(button.dataset.group); return; }
            // names exist only while filtering, so leaving the page stays one simple fade
            items.forEach((item, i) => { item.style.viewTransitionName = `cert-${i}`; });
            document.startViewTransition(() => apply(button.dataset.group)).finished
                .finally(() => items.forEach((item) => { item.style.viewTransitionName = ''; }));
        });
        // A search result may point at a certificate the current filter hides
        window.addEventListener('hashchange', () => {
            const target = items.find((item) => `#${item.id}` === window.location.hash);
            if (target && target.hidden) { apply('all'); target.scrollIntoView(); }
        });
    }

    // Copy the email address
    const copy = document.querySelector('.pg-copy');
    if (copy && navigator.clipboard) {
        const status = document.getElementById('copy-status');
        let timer = 0;
        copy.hidden = false;
        copy.addEventListener('click', () => {
            navigator.clipboard.writeText(copy.dataset.copy).then(() => {
                copy.textContent = 'Copied';
                status.textContent = 'Email address copied';
            }, () => { status.textContent = `Could not copy. The address is ${copy.dataset.copy}`; });
            clearTimeout(timer);
            timer = setTimeout(() => { copy.textContent = 'Copy'; status.textContent = ''; }, 2500);
        });
    }

    // Full-size photo
    const viewer = document.querySelector('.pg-viewer');
    if (viewer) {
        const image = new Image(), caption = viewer.querySelector('figcaption');
        caption.before(image);
        document.querySelectorAll('.pg-photo button').forEach((button) => {
            button.addEventListener('click', () => {
                const source = button.querySelector('img');
                image.src = source.currentSrc || source.src;
                image.alt = source.alt;
                caption.textContent = button.dataset.caption;
                viewer.showModal();
            });
        });
        viewer.addEventListener('click', (e) => { if (!e.target.closest('img, figcaption')) viewer.close(); });
    }
})();
