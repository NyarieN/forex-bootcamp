/**
 * Forex Bootcamp — Main app JS
 * Nav, mobile menu, scroll effects, reveal animations
 */

(function () {
    const navbar = document.getElementById('navbar');
    const navMenu = document.getElementById('navMenu');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.querySelectorAll('.nav-link, .nav-menu a[href^="#"]');

    if (!navbar) return;

    // Scroll: add .scrolled to navbar
    function onScroll() {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile menu toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });

        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // Smooth scroll for # links
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        link.addEventListener('click', (e) => {
            const id = href.slice(1);
            const target = document.getElementById(id);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    });

    // Update active nav on scroll
    const sections = document.querySelectorAll('section[id]');
    function updateActive() {
        const scrollY = window.scrollY + 120;
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (scrollY >= top && scrollY < top + height) current = section.id;
        });
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === '#' + current) link.classList.add('active');
            else link.classList.remove('active');
        });
    }
    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();

    // Reveal animation (Intersection Observer)
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(el => observer.observe(el));
    }
})();
