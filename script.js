// Scroll Progress Bar - Optimized
const scrollProgress = document.getElementById('scroll-progress');
let height = document.documentElement.scrollHeight - document.documentElement.clientHeight;

// Global image error handler: show a neutral placeholder instead of a broken-image icon
// (error events do not bubble, so listen in the capture phase)
document.addEventListener('error', function (e) {
    const target = e.target;
    if (target.tagName === 'IMG' && !target.dataset.errorHandled) {
        target.dataset.errorHandled = 'true';
        target.style.background = 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(30, 58, 138, 0.15))';
        target.alt = 'Image unavailable';
    }
}, true);

// Unified Scroll Handler (Progress Bar + Throttled Updates)
function updateScrollProgress() {
    const scrollTop = document.body.scrollTop || document.documentElement.scrollTop;
    if (scrollProgress && height > 0) {
        scrollProgress.style.width = `${Math.min(100, (scrollTop / height) * 100)}%`;
    }
}

window.addEventListener('scroll', () => {
    window.requestAnimationFrame(updateScrollProgress);
}, { passive: true });

const refreshScrollHeight = () => {
    height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
};
window.addEventListener('resize', refreshScrollHeight, { passive: true });
window.addEventListener('load', refreshScrollHeight); // lazy images and fonts change the page height after first paint

// --- Scroll Reveal Animation ---
if (window.utils && window.utils.createObserver) {
    window.utils.createObserver('.reveal', (target) => {
        target.classList.add('active');
    }, { rootMargin: "0px 0px -40px 0px" });
}

// Ensure above-the-fold reveals are immediately active
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.reveal').forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
            el.classList.add('active');
        }
    });
});

// --- Scroll Depth Effect ---
function initScrollDepthEffect() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.glass-card, .project-card').forEach(card => {
            card.classList.add('scroll-depth-active');
        });
        return;
    }

    const cards = document.querySelectorAll('.glass-card, .project-card');
    if (cards.length === 0) return;

    const depthObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
                const el = entry.target;
                el.classList.remove('scroll-depth-receding', 'scroll-depth-entering');
                el.classList.add('scroll-depth-active');
                depthObserver.unobserve(el); // Settle permanently in crystal-clear focus
            }
        });
    }, {
        threshold: [0.15],
        rootMargin: '0px 0px -40px 0px'
    });

    cards.forEach(card => {
        card.classList.add('scroll-depth');
        // If already in viewport on load, activate immediately
        if (card.getBoundingClientRect().top < window.innerHeight) {
            card.classList.add('scroll-depth-active');
        } else {
            card.classList.add('scroll-depth-receding');
            depthObserver.observe(card);
        }
    });
}
document.addEventListener('DOMContentLoaded', initScrollDepthEffect);

// --- Typewriter Effect ---
// Optimization: Only run when visible
if (window.utils && window.utils.createObserver) {
    window.utils.createObserver('.typewriter', (target) => {
        startTypewriter(target);
    });
}

function startTypewriter(element) {
    if (element.dataset.typed === 'done') return;
    const text = element.getAttribute('data-text') || element.textContent;
    
    // Skip typewriter animation on mobile screens (faster, calmer reading) and for reduced-motion users
    if (window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        element.textContent = text;
        element.style.opacity = '1';
        return;
    }

    element.textContent = '';
    element.style.opacity = '1';
    element.classList.add('typing');

    let i = 0;
    const speed = 22; // Snappy 22ms per char

    function type() {
        if (element.dataset.typed === 'done') return;
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        } else {
            element.classList.remove('typing');
        }
    }
    type();
}

document.querySelectorAll('.typewriter').forEach(el => {
    el.setAttribute('data-text', el.textContent);
    if (/^H[1-6]$/.test(el.tagName)) el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    el.style.opacity = '0';
});

// Print: headings not yet scrolled into view are still empty, so fill them all in first
window.addEventListener('beforeprint', () => {
    document.querySelectorAll('.typewriter[data-text]').forEach(el => {
        el.dataset.typed = 'done';
        el.classList.remove('typing');
        el.textContent = el.getAttribute('data-text');
        el.style.opacity = '1';
    });
});

// --- Page Transition & Timeline Modal Logic ---
document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('page-transition');
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            document.body.classList.add('page-visible');
        });
    });

    // Timeline Modal System
    initTimelineModal();
    buildPhoneStepList();

    initSpaceshipAnimation();
    loadCosmicScene();
});

// Phones scale the timeline too far for its labels, so the same steps are also listed as readable text
function buildPhoneStepList() {
    const roadmap = document.getElementById('roadmap');
    const nodes = document.querySelectorAll('.planet-node');
    if (!roadmap || nodes.length === 0 || document.querySelector('.phone-step-list')) return;

    const list = document.createElement('ol');
    list.className = 'phone-step-list';
    list.setAttribute('aria-label', 'Career timeline steps');

    nodes.forEach(node => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = node.getAttribute('href') || '#';

        const step = document.createElement('span');
        step.className = 'psl-step';
        step.textContent = node.querySelector('.stage-label')?.textContent || '';

        const title = document.createElement('span');
        title.className = 'psl-title';
        title.textContent = node.querySelector('h3')?.textContent || '';

        const sub = document.createElement('span');
        sub.className = 'psl-sub';
        sub.textContent = node.querySelector('.planet-info p')?.textContent || '';

        const date = document.createElement('span');
        date.className = 'psl-date';
        date.textContent = node.querySelector('.date-tag')?.textContent || '';

        link.append(step, title, sub, date);

        item.appendChild(link);
        list.appendChild(item);
    });

    roadmap.after(list);
}

// Extracted Modal Logic
function initTimelineModal() {
    const modal = document.getElementById('timeline-modal');
    if (!modal) return;

    let lastFocusedElement = null;

    const els = {
        step: modal.querySelector('.modal-step'),
        title: modal.querySelector('.modal-title'),
        subtitle: modal.querySelector('.modal-subtitle'),
        date: modal.querySelector('.modal-date'),
        desc: modal.querySelector('.modal-description'),
        link: modal.querySelector('.modal-link'),
        close: modal.querySelector('.modal-close'),
        escHint: modal.querySelector('.modal-esc-hint')
    };

    const milestoneData = {
        '10th Grade': {
            step: 'Step 1', subtitle: 'Infant Jesus Matriculation Higher Secondary School', date: '2018',
            description: 'Completed 10th grade with strong academic foundation in science and mathematics.', link: 'education.html'
        },
        '12th Grade': {
            step: 'Step 2', subtitle: 'Velammal Matriculation Higher Secondary School', date: '2020',
            description: 'Completed 12th grade with focus on Computer Science, ranking among top performers.', link: 'education.html'
        },
        'Volunteering': {
            step: 'Step 3', subtitle: 'NSS & Energy Club', date: '2020-22',
            description: 'Active volunteer organizing community events and promoting sustainable practices.', link: 'volunteering.html'
        },
        'Secretary': {
            step: 'Step 4', subtitle: 'ANDRIOS Club', date: '2021',
            description: 'Managed communications and coordinated technical workshops for Android development.', link: 'volunteering.html'
        },
        'B.Tech - AI': {
            step: 'Step 5', subtitle: 'Easwari Engineering College', date: '2020-24',
            description: 'B.Tech in AI & Data Science (8.22 CGPA). Developed expertise in ML and data analytics.', link: 'education.html'
        },
        'President': {
            step: 'Step 6', subtitle: 'ANDRIOS Club', date: '2021-22',
            description: 'Led ANDRIOS Club, organizing 10+ technical workshops and expanding membership.', link: 'volunteering.html'
        },
        'PRO': {
            step: 'Step 7', subtitle: 'Department Public Relations Officer', date: '2022-23',
            description: 'Managed department communications and media presence.', link: 'volunteering.html'
        },
        'Winner': {
            step: 'Step 8', subtitle: 'Paper Presentation - Resurgam', date: '2023',
            description: 'Won first place in Paper Presentation competition at Resurgam technical symposium.', link: 'achievements.html'
        },
        'Intern': {
            step: 'Various', subtitle: 'Multiple Organizations', date: '2023-24',
            description: 'Gained industry experience at NSIC, FSS, and Zigma Tech.', link: 'experience.html'
        },
        'Coordinator': {
            step: 'Step 10', subtitle: 'Google Developer Student Clubs', date: 'Jan 2024',
            description: 'Organized cloud and AI workshops as GDSC Coordinator.', link: 'volunteering.html'
        },
        'Top 100': {
            step: 'Step 12', subtitle: 'Naan Mudhalvan Competition', date: '2024',
            description: 'Top 100 teams in state-level competition for Smart Vegetation Management solution.', link: 'achievements.html'
        },
        'Data Scientist': {
            step: 'Step 14', subtitle: 'L&T Realty', date: 'Dec 2024 - Jun 2025',
            description: 'Worked on voice bots and process automation using ML.', link: 'experience.html'
        },
        'PGDM': {
            step: 'Step 15', subtitle: 'Great Lakes Institute of Management', date: '2025-27',
            description: 'Pursuing PGDM focused on bridging AI/ML with business strategy.', link: 'education.html'
        },
        'Certified': {
            step: 'Step 16', subtitle: 'Continuous Learning', date: 'Ongoing',
            description: 'Acquiring certifications in cloud technologies and data science.', link: 'achievements.html'
        },
        'Business Trainee': {
            step: 'Step 17', subtitle: 'Incorp Advisory Services (Tech Transformation)', date: 'Apr 2026 - Jun 2026',
            description: 'Evaluated AI automation, KYC/eSign, OCR APIs, and MS Copilot training partners.', link: 'experience.html'
        }
    };

    function openModal(title, link, triggerNode) {
        lastFocusedElement = triggerNode || document.activeElement;

        let data = milestoneData[title] || {
            step: 'Milestone', subtitle: '', date: '',
            description: 'Click "Learn more" to explore this milestone in detail.', link: link
        };

        // Three planets are all titled "Intern": take step, organisation and date from the clicked one
        if (title === 'Intern' && triggerNode) {
            const text = (selector) => triggerNode.querySelector(selector)?.textContent || '';
            data = { ...data, step: text('.stage-label'), subtitle: text('.planet-info p'), date: text('.date-tag') };
        }

        if (els.step) els.step.textContent = data.step;
        if (els.title) els.title.textContent = title;
        if (els.subtitle) els.subtitle.textContent = data.subtitle;
        if (els.date) els.date.textContent = data.date;
        if (els.desc) els.desc.textContent = data.description;
        if (els.link) els.link.href = data.link || link;

        // Ephemeral Esc Hint (fades after 2s)
        let hint = modal.querySelector('.modal-esc-hint');
        if (!hint) {
            hint = document.createElement('div');
            hint.className = 'modal-esc-hint';
            hint.textContent = 'Press Esc to close';
            hint.style.cssText = 'font-size: 0.75rem; color: #94a3b8; opacity: 0.8; margin-top: 0.25rem; transition: opacity 0.5s ease;';
            if (els.title && els.title.parentNode) {
                els.title.parentNode.insertBefore(hint, els.title.nextSibling);
            }
        }
        if (hint) {
            hint.style.opacity = '0.8';
            setTimeout(() => {
                if (hint) hint.style.opacity = '0';
            }, 2000);
        }

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        // Focus modal title or close button. Wait one frame: the overlay fades in from visibility:hidden,
        // and an element can only take focus once it is rendered as visible.
        requestAnimationFrame(() => {
            if (els.title) {
                els.title.setAttribute('tabindex', '-1');
                els.title.focus();
            } else if (els.close) {
                els.close.focus();
            }
        });
    }

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';

        // Return focus back to trigger
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
    }

    if (els.close) els.close.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('active')) return;
        if (e.key === 'Escape') {
            closeModal();
        } else if (e.key === 'Tab') {
            // Focus trap: keep Tab and Shift+Tab inside the open modal
            const focusable = modal.querySelectorAll('a[href], button:not([disabled])');
            if (focusable.length === 0) {
                e.preventDefault();
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!modal.contains(document.activeElement)) {
                e.preventDefault();
                first.focus();
            } else if (e.shiftKey && (document.activeElement === first || document.activeElement === els.title)) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    // Planet labels are hidden on phones, so give each planet an accessible name from its own text
    document.querySelectorAll('.planet-node').forEach(node => {
        const parts = [
            node.querySelector('.stage-label')?.textContent,
            node.querySelector('h3')?.textContent,
            node.querySelector('.planet-info p')?.textContent
        ];
        node.setAttribute('aria-label', parts.filter(Boolean).join(', '));
    });

    document.querySelectorAll('.planet-node').forEach(node => {
        node.addEventListener('click', (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();
            e.stopPropagation();
            const title = node.querySelector('h3')?.textContent || 'Milestone';
            const link = node.getAttribute('href') || '#';
            openModal(title, link, node);
        });
    });
}

// Fetch the WebGL timeline scene only when the section is about a screen away
function loadCosmicScene() {
    const roadmap = document.getElementById('roadmap');
    if (!roadmap || !window.WebGL2RenderingContext) return;
    const observer = new IntersectionObserver((entries) => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        const scene = document.createElement('script');
        scene.src = 'cosmic_journey.js';
        document.body.appendChild(scene);
    }, { rootMargin: '900px 0px' });
    observer.observe(roadmap);
}

// Extracted Spaceship Trajectory Logic with Tangent Banking & Wormhole Warp
function initSpaceshipAnimation() {
    const roadmap = document.getElementById('roadmap');
    const spaceship = document.getElementById('spaceship-vehicle') || document.querySelector('.spaceship-container');
    const desktopPath = document.querySelector('.desktop-path #cosmic-path');

    if (!roadmap || !spaceship || !desktopPath) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        spaceship.style.display = 'none';
        return;
    }

    let animationFrameId = null;
    let sceneActive = false; // the WebGL scene draws its own ship
    const EMERGE_MS = 1400;  // slingshot out of the start black hole
    const ORBIT_MS = 24000;  // smooth orbital traversal along the path
    const DIVE_MS = 1400;    // fall into the end black hole
    const TOTAL_MS = EMERGE_MS + ORBIT_MS + DIVE_MS;
    let startTime = null;

    const startHole = roadmap.querySelector('.wormhole.start');
    const endHole = roadmap.querySelector('.wormhole.end');

    // Wormhole centres in container pixels (top/left + translate(-50%,-50%) puts the centre at offsetLeft/offsetTop)
    const holeCenter = (el, fallback) => (el ? { x: el.offsetLeft, y: el.offsetTop } : fallback);
    const lerp = (a, b, t) => a + (b - a) * t;
    const lerpAngle = (a, b, t) => a + ((((b - a) + 540) % 360) - 180) * t;

    // Point and forward-facing tangent angle (deg) at a path progress, in container pixels
    function pathPoint(progress, path) {
        const activePath = (window.innerWidth <= 768)
            ? (roadmap.querySelector('.mobile-path #cosmic-path-mobile') || path)
            : path;
        const pathLen = activePath.getTotalLength();
        const currentDist = progress * pathLen;
        const pt = activePath.getPointAtLength(currentDist);

        const delta = 2.5;
        const ptPrev = activePath.getPointAtLength(Math.max(0, currentDist - delta));
        const ptNext = activePath.getPointAtLength(Math.min(pathLen, currentDist + delta));
        const angle = (Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x) * 180) / Math.PI;

        const container = roadmap.querySelector('.timeline-container');
        const containerWidth = container ? container.clientWidth : 1000;
        const containerHeight = container ? container.clientHeight : 2100;
        return { x: (pt.x / 1000) * containerWidth, y: (pt.y / 2100) * containerHeight, angle };
    }

    function updatePosition(elapsed, path) {
        let x, y, angle, scale = 1, opacity = 1;

        if (elapsed < EMERGE_MS) {
            // Emerging from the Start Wormhole (10th Grade)
            const u = elapsed / EMERGE_MS;
            const e = 1 - Math.pow(1 - u, 3);
            const p0 = pathPoint(0, path);
            const h = holeCenter(startHole, p0);
            x = lerp(h.x, p0.x, e);
            y = lerp(h.y, p0.y, e);
            angle = lerpAngle((Math.atan2(p0.y - h.y, p0.x - h.x) * 180) / Math.PI, p0.angle, e);
            scale = 0.2 + 0.8 * e;
            opacity = e;
        } else if (elapsed < EMERGE_MS + ORBIT_MS) {
            const p = pathPoint((elapsed - EMERGE_MS) / ORBIT_MS, path);
            x = p.x; y = p.y; angle = p.angle;
        } else {
            // Falling into the End Wormhole (Business Trainee Incorp Advisory)
            const v = (elapsed - EMERGE_MS - ORBIT_MS) / DIVE_MS;
            const e = v * v;
            const p1 = pathPoint(1, path);
            const h = holeCenter(endHole, p1);
            x = lerp(p1.x, h.x, e);
            y = lerp(p1.y, h.y, e);
            angle = lerpAngle(p1.angle, (Math.atan2(h.y - p1.y, h.x - p1.x) * 180) / Math.PI, e);
            scale = 1 - 0.8 * e;
            opacity = 1 - e;
        }

        spaceship.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${scale})`;
        spaceship.style.opacity = opacity.toString();
    }

    function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        updatePosition((timestamp - startTime) % TOTAL_MS, desktopPath);
        animationFrameId = requestAnimationFrame(animate);
    }

    // Lazy execution: activate only when roadmap is in viewport range
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !sceneActive) {
                if (!animationFrameId) {
                    startTime = null;
                    animationFrameId = requestAnimationFrame(animate);
                }
            } else {
                if (animationFrameId) {
                    cancelAnimationFrame(animationFrameId);
                    animationFrameId = null;
                }
            }
        });
    }, { threshold: 0.02, rootMargin: '150px 0px 150px 0px' });

    observer.observe(roadmap);

    roadmap.addEventListener('cosmic', (e) => {
        sceneActive = e.detail;
        observer.unobserve(roadmap);
        observer.observe(roadmap);
    });
}

// --- Left-Aligned Scroll Progress Timeline ---
function initLeftScrollTimeline() {
    const wrappers = document.querySelectorAll('.scroll-timeline-wrapper');
    if (wrappers.length === 0) return;

    // Icon mapping based on data-icon-type attribute
    const iconMap = {
        'university': 'fa-university',
        'college': 'fa-graduation-cap',
        'school': 'fa-school',
        'briefcase': 'fa-briefcase',
        'users': 'fa-users',
        'award': 'fa-award',
        'handshake': 'fa-handshake',
        'heart': 'fa-heart',
        'bullhorn': 'fa-bullhorn',
        'leaf': 'fa-leaf'
    };

    wrappers.forEach(wrapper => {
        const fill = wrapper.querySelector('.scroll-progress-fill');
        const track = wrapper.querySelector('.scroll-progress-track');
        const cards = wrapper.querySelectorAll('[data-timeline-node]');

        if (!fill || cards.length === 0) return;

        // Create node markers and connectors dynamically
        const nodes = [];
        cards.forEach((card, index) => {
            // Get icon type from data attribute
            const iconType = card.getAttribute('data-icon-type') || 'briefcase';
            const iconClass = iconMap[iconType] || 'fa-circle';

            // Create icon node
            const node = document.createElement('div');
            node.className = 'scroll-timeline-node';
            node.setAttribute('data-node-index', index);
            node.innerHTML = `<i class="fa-solid ${iconClass}"></i>`;
            wrapper.appendChild(node);

            // Create horizontal connector
            const connector = document.createElement('div');
            connector.className = 'timeline-connector';
            connector.setAttribute('data-connector-index', index);
            wrapper.appendChild(connector);

            nodes.push({ element: node, connector: connector, card: card });
        });

        function updateScrollProgress() {
            const wrapperRect = wrapper.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const scrollTrigger = viewportHeight * 0.4; // 40% down viewport

            // Calculate progress (0 to 1) based on wrapper position
            let progress = 0;
            if (wrapperRect.top < scrollTrigger) {
                progress = scrollTrigger - wrapperRect.top;
            }

            // Get the last card's center position for max progress
            const lastCard = cards[cards.length - 1];
            const lastCardRect = lastCard.getBoundingClientRect();
            const lastCardCenter = lastCardRect.top + (lastCardRect.height / 2) - wrapperRect.top;

            // FIX 3: Cap progress STRICTLY at last card center (glow stops at last icon, not beyond)
            // The glow should never exceed the last icon position
            const maxProgress = lastCardCenter;
            progress = Math.min(Math.max(progress, 0), maxProgress);
            const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
            if (atBottom) progress = maxProgress;

            // Position nodes, update connectors, and determine active milestone height
            let activeTargetHeight = 0;
            nodes.forEach(({ element, connector, card }) => {
                const cardRect = card.getBoundingClientRect();
                const cardCenter = cardRect.top + (cardRect.height / 2) - wrapperRect.top;

                // Position node at card center
                element.style.top = `${cardCenter}px`;

                // Position connector at same vertical position as node
                connector.style.top = `${cardCenter}px`;

                // Activate node and connector when fill reaches it
                if (progress >= cardCenter - 20) {
                    element.classList.add('active');
                    connector.classList.add('active');
                    card.classList.add('timeline-active');
                    activeTargetHeight = cardCenter;
                } else {
                    element.classList.remove('active');
                    connector.classList.remove('active');
                    card.classList.remove('timeline-active');
                }
            });

            // Cleanly lock beam to the latest active milestone node (never dangle in empty space)
            fill.style.height = `${activeTargetHeight}px`;

            // Set track height to reach last node (background track only)
            if (track) {
                track.style.height = `${lastCardCenter + 10}px`;
            }
        }

        // Initial positioning
        updateScrollProgress();

        // Scroll and resize listeners
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                updateScrollProgress();
                ticking = false;
            });
        }, { passive: true });
        window.addEventListener('resize', updateScrollProgress, { passive: true });
    });
}

// Initialize left scroll timeline
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLeftScrollTimeline);
} else {
    initLeftScrollTimeline();
}

