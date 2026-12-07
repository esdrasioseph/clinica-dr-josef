document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const primaryNav = document.getElementById('primary-nav');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const floatingWa = document.getElementById('floating-wa');
    const footer = document.querySelector('.site-footer');
    const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));
    const sections = Array.from(document.querySelectorAll('main > section[id]'));

    /* ----------------------------------------------------------------------
       Mobile Navigation Drawer
       ---------------------------------------------------------------------- */
    const setMenuOpen = (isOpen) => {
        if (!navToggle || !primaryNav) return;
        navToggle.setAttribute('aria-expanded', String(isOpen));
        navToggle.setAttribute(
            'aria-label',
            isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
        );
        primaryNav.classList.toggle('is-open', isOpen);
    };

    if (navToggle && primaryNav) {
        navToggle.addEventListener('click', () => {
            const expanded = navToggle.getAttribute('aria-expanded') === 'true';
            setMenuOpen(!expanded);
        });

        primaryNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('click', (event) => {
            if (
                primaryNav.classList.contains('is-open') &&
                !primaryNav.contains(event.target) &&
                !navToggle.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
                setMenuOpen(false);
                navToggle.focus();
            }
        });
    }

    /* ----------------------------------------------------------------------
       Scroll Progress, Header Elevation & Floating WhatsApp Button
       ---------------------------------------------------------------------- */
    let ticking = false;

    const updateScrollState = () => {
        const scrollY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;

        document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));

        if (header) {
            header.classList.toggle('is-scrolled', scrollY > 32);
        }

        if (floatingWa) {
            const footerVisible = footer
                ? footer.getBoundingClientRect().top < window.innerHeight - 16
                : false;
            floatingWa.classList.toggle('is-visible', scrollY > 360 && !footerVisible);
        }

        // Update active nav link based on current scroll position
        const offset = (header ? header.offsetHeight : 72) + 80;
        let currentId = sections[0]?.id || '';

        for (const section of sections) {
            if (scrollY + offset >= section.offsetTop) {
                currentId = section.id;
            }
        }

        if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
            currentId = sections[sections.length - 1]?.id || currentId;
        }

        navLinks.forEach((link) => {
            const targetId = link.getAttribute('href')?.replace('#', '');
            link.classList.toggle('active', targetId === currentId);
        });

        ticking = false;
    };

    window.addEventListener(
        'scroll',
        () => {
            if (!ticking) {
                window.requestAnimationFrame(updateScrollState);
                ticking = true;
            }
        },
        { passive: true }
    );

    updateScrollState();

    /* ----------------------------------------------------------------------
       Scroll Reveal Animations (IntersectionObserver)
       ---------------------------------------------------------------------- */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealElements.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.14,
            rootMargin: '0px 0px -40px 0px'
        }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
});
