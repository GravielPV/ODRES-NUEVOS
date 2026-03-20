/* ===== DOM READY ===== */
document.addEventListener('DOMContentLoaded', () => {

    /* ----- NAVBAR SCROLL EFFECT ----- */
    const navbar = document.querySelector('.navbar');

    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleNavbarScroll);
    handleNavbarScroll();

    /* ----- MOBILE MENU ----- */
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const overlay = document.querySelector('.mobile-overlay');

    function toggleMobileMenu() {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        overlay.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    }

    function closeMobileMenu() {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', toggleMobileMenu);
    overlay.addEventListener('click', closeMobileMenu);

    // Cerrar menú al hacer click en un enlace
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    /* ----- CARRUSEL ----- */
    const slides = document.querySelectorAll('.carousel-slide');
    const thumbs = document.querySelectorAll('.carousel-thumb');
    const prevBtn = document.querySelector('.carousel-btn.prev');
    const nextBtn = document.querySelector('.carousel-btn.next');
    const counterCurrent = document.querySelector('.current-num');
    const counterTotal = document.querySelector('.total-num');
    const progressBar = document.querySelector('.carousel-progress');
    let currentSlide = 0;
    let autoplayInterval;

    function updateCounter() {
        if (counterCurrent) {
            counterCurrent.textContent = String(currentSlide + 1).padStart(2, '0');
        }
        if (counterTotal) {
            counterTotal.textContent = String(slides.length).padStart(2, '0');
        }
    }

    function updateProgress() {
        if (progressBar) {
            const percent = ((currentSlide + 1) / slides.length) * 100;
            progressBar.style.width = percent + '%';
        }
    }

    function scrollThumbIntoView() {
        const thumb = thumbs[currentSlide];
        if (!thumb) return;
        const container = thumb.parentElement;
        const isVertical = container.scrollHeight > container.clientHeight;
        if (isVertical) {
            const scrollTarget = thumb.offsetTop - container.offsetTop - (container.clientHeight / 2) + (thumb.offsetHeight / 2);
            container.scrollTo({ top: scrollTarget, behavior: 'smooth' });
        } else {
            const scrollTarget = thumb.offsetLeft - container.offsetLeft - (container.clientWidth / 2) + (thumb.offsetWidth / 2);
            container.scrollTo({ left: scrollTarget, behavior: 'smooth' });
        }
    }

    function goToSlide(index) {
        slides[currentSlide].classList.remove('active');
        if (thumbs[currentSlide]) thumbs[currentSlide].classList.remove('active');

        currentSlide = (index + slides.length) % slides.length;

        slides[currentSlide].classList.add('active');
        if (thumbs[currentSlide]) thumbs[currentSlide].classList.add('active');

        updateCounter();
        updateProgress();
        scrollThumbIntoView();
    }

    function nextSlide() {
        goToSlide(currentSlide + 1);
    }

    function prevSlide() {
        goToSlide(currentSlide - 1);
    }

    function startAutoplay() {
        autoplayInterval = setInterval(nextSlide, 4500);
    }

    function resetAutoplay() {
        clearInterval(autoplayInterval);
        startAutoplay();
    }

    if (prevBtn && nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoplay();
        });

        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoplay();
        });
    }

    thumbs.forEach((thumb, index) => {
        thumb.addEventListener('click', () => {
            goToSlide(index);
            resetAutoplay();
        });
    });

    if (slides.length > 0) {
        updateCounter();
        updateProgress();
        startAutoplay();
    }

    /* ----- CAROUSEL KEYBOARD NAV ----- */
    const carouselEl = document.querySelector('.carousel');
    if (carouselEl) {
        carouselEl.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                nextSlide();
                resetAutoplay();
            } else if (e.key === 'ArrowLeft') {
                prevSlide();
                resetAutoplay();
            }
        });
    }

    /* ----- CAROUSEL TOUCH SWIPE ----- */
    const carouselTrack = document.querySelector('.carousel-track');
    if (carouselTrack) {
        let touchStartX = 0;
        let touchEndX = 0;

        carouselTrack.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        carouselTrack.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
                resetAutoplay();
            }
        }, { passive: true });
    }

    /* ----- SCROLL ANIMATIONS ----- */
    const animatedElements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');

    const observerOptions = {
        root: null,
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => observer.observe(el));

    /* ----- SMOOTH SCROLL ----- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const navHeight = navbar.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    /* ----- GALLERY LIGHTBOX ----- */
    const lightbox = document.querySelector('.lightbox');
    const lightboxImg = lightbox ? lightbox.querySelector('img') : null;
    const lightboxClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
    const lightboxPrev = lightbox ? lightbox.querySelector('.lightbox-prev') : null;
    const lightboxNext = lightbox ? lightbox.querySelector('.lightbox-next') : null;
    const galleryItems = document.querySelectorAll('.gallery-item');
    let currentGalleryIndex = 0;

    function openLightbox(index) {
        currentGalleryIndex = index;
        const img = galleryItems[index].querySelector('img');
        if (lightbox && lightboxImg) {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function lightboxGoTo(index) {
        currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
        const img = galleryItems[currentGalleryIndex].querySelector('img');
        if (lightboxImg) {
            lightboxImg.style.opacity = '0';
            setTimeout(() => {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                lightboxImg.style.opacity = '1';
            }, 150);
        }
    }

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => openLightbox(index));
    });

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            lightboxGoTo(currentGalleryIndex - 1);
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            lightboxGoTo(currentGalleryIndex + 1);
        });
    }

    function closeLightbox() {
        if (lightbox) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // Lightbox touch swipe
    if (lightbox) {
        let lbTouchStartX = 0;
        lightbox.addEventListener('touchstart', (e) => {
            lbTouchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        lightbox.addEventListener('touchend', (e) => {
            const diff = lbTouchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) lightboxGoTo(currentGalleryIndex + 1);
                else lightboxGoTo(currentGalleryIndex - 1);
            }
        }, { passive: true });
    }

    // Cerrar lightbox con Escape, navegar con flechas
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            closeMobileMenu();
        }
        if (lightbox && lightbox.classList.contains('active')) {
            if (e.key === 'ArrowRight') lightboxGoTo(currentGalleryIndex + 1);
            if (e.key === 'ArrowLeft') lightboxGoTo(currentGalleryIndex - 1);
        }
    });

    /* ----- FORMULARIO DE CONTACTO ----- */
    const contactForm = document.querySelector('.contact-form');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const nombre = this.querySelector('#nombre').value.trim();
            const email = this.querySelector('#email').value.trim();
            const mensaje = this.querySelector('#mensaje').value.trim();

            if (!nombre || !email || !mensaje) {
                showNotification('Por favor, completa todos los campos.', 'error');
                return;
            }

            // Validación básica de email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showNotification('Por favor, ingresa un email válido.', 'error');
                return;
            }

            // Enviar a Formspree
            const submitBtn = this.querySelector('.btn-submit');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando...';

            fetch('https://formspree.io/f/janispared@gmail.com', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({ nombre, email, mensaje })
            })
            .then(response => {
                if (response.ok) {
                    showNotification('¡Mensaje enviado con éxito! Te contactaremos pronto.', 'success');
                    contactForm.reset();
                } else {
                    showNotification('Hubo un error al enviar. Inténtalo de nuevo.', 'error');
                }
            })
            .catch(() => {
                showNotification('Error de conexión. Verifica tu internet e inténtalo de nuevo.', 'error');
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Enviar Mensaje';
            });
        });
    }

    /* ----- NOTIFICACIÓN ----- */
    function showNotification(message, type) {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('notification-hide');
            setTimeout(() => notification.remove(), 400);
        }, 3500);
    }

    /* ----- ACTIVE NAV LINK ON SCROLL ----- */
    const sections = document.querySelectorAll('section[id]');

    function highlightNavOnScroll() {
        const scrollPos = window.scrollY + 120;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector(`.nav-links a[href="#${id}"]`);

            if (link) {
                if (scrollPos >= top && scrollPos < top + height) {
                    link.classList.add('nav-active');
                } else {
                    link.classList.remove('nav-active');
                }
            }
        });
    }

    window.addEventListener('scroll', highlightNavOnScroll);

    /* ----- COUNTDOWN TO NEXT SERVICE ----- */
    function getNextService() {
        const now = new Date();
        const services = [
            { day: 0, hour: 9, min: 0 },   // Domingo 9:00 AM
            { day: 3, hour: 19, min: 0 },   // Miércoles 7:00 PM
            { day: 5, hour: 19, min: 30 }    // Viernes 7:30 PM
        ];

        let closest = null;
        let minDiff = Infinity;

        for (let weekOffset = 0; weekOffset <= 1; weekOffset++) {
            services.forEach(s => {
                const target = new Date(now);
                let daysAhead = s.day - now.getDay();
                if (daysAhead < 0 || (daysAhead === 0 && (now.getHours() > s.hour || (now.getHours() === s.hour && now.getMinutes() >= s.min)))) {
                    daysAhead += 7;
                }
                daysAhead += weekOffset * 7;
                target.setDate(now.getDate() + daysAhead);
                target.setHours(s.hour, s.min, 0, 0);

                const diff = target - now;
                if (diff > 0 && diff < minDiff) {
                    minDiff = diff;
                    closest = target;
                }
            });
        }
        return closest;
    }

    function updateCountdown() {
        const nextService = getNextService();
        if (!nextService) return;

        const now = new Date();
        const diff = nextService - now;

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        const daysEl = document.getElementById('countdown-days');
        const hoursEl = document.getElementById('countdown-hours');
        const minsEl = document.getElementById('countdown-mins');
        const secsEl = document.getElementById('countdown-secs');

        if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
        if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
        if (minsEl) minsEl.textContent = String(mins).padStart(2, '0');
        if (secsEl) secsEl.textContent = String(secs).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* ----- VERSÍCULO FLOTANTE (API + AUTO-ROTACIÓN) ----- */
    const versiculosFallback = [
        { texto: "Porque de tal manera amó Dios al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.", cita: "— Juan 3:16" },
        { texto: "Todo lo puedo en Cristo que me fortalece.", cita: "— Filipenses 4:13" },
        { texto: "Jehová es mi pastor; nada me faltará.", cita: "— Salmos 23:1" },
        { texto: "Confía en Jehová con todo tu corazón, y no te apoyes en tu propia prudencia.", cita: "— Proverbios 3:5" },
        { texto: "Yo soy el camino, la verdad y la vida; nadie viene al Padre sino por mí.", cita: "— Juan 14:6" },
        { texto: "Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.", cita: "— Mateo 6:33" },
        { texto: "Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien.", cita: "— Romanos 8:28" },
        { texto: "Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar.", cita: "— Mateo 11:28" },
        { texto: "Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz y no de mal, para daros el fin que esperáis.", cita: "— Jeremías 29:11" },
        { texto: "Y nadie echa vino nuevo en odres viejos; de otra manera, el vino nuevo rompe los odres. Mas el vino nuevo en odres nuevos se ha de echar.", cita: "— Marcos 2:22" }
    ];

    const verseTextEl = document.getElementById('versiculo-text');
    const verseRefEl = document.getElementById('versiculo-ref');
    const versiculoFloat = document.getElementById('versiculo-float');
    const versiculoToggle = versiculoFloat ? versiculoFloat.querySelector('.versiculo-float-toggle') : null;

    // Toggle card open/close
    let userHasClicked = false;
    let autoOpenTimer = null;

    function autoOpenVerse() {
        if (!userHasClicked && versiculoFloat && !versiculoFloat.classList.contains('open')) {
            versiculoFloat.classList.add('open');
            // Auto-close after 5 seconds
            setTimeout(() => {
                if (!userHasClicked && versiculoFloat.classList.contains('open')) {
                    versiculoFloat.classList.remove('open');
                }
            }, 5000);
        }
    }

    if (versiculoToggle) {
        versiculoToggle.addEventListener('click', () => {
            userHasClicked = true;
            if (autoOpenTimer) clearInterval(autoOpenTimer);
            versiculoFloat.classList.toggle('open');
        });
        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (versiculoFloat.classList.contains('open') && !versiculoFloat.contains(e.target)) {
                versiculoFloat.classList.remove('open');
            }
        });

        // Auto-open every 10 seconds if user hasn't clicked
        autoOpenTimer = setInterval(autoOpenVerse, 10000);
    }

    // Bible verse references for the API
    const verseRefs = [
        'juan+3:16', 'filipenses+4:13', 'salmos+23:1', 'proverbios+3:5-6',
        'juan+14:6', 'mateo+6:33', 'romanos+8:28', 'mateo+11:28',
        'jeremias+29:11', 'josue+1:9', 'isaias+40:31', 'salmos+91:1',
        'juan+16:33', 'marcos+2:22', 'salmos+27:1', 'galatas+5:22-23',
        'filipenses+4:7', 'santiago+4:8', 'romanos+12:2', 'lucas+1:37'
    ];

    let currentVerseIndex = 0;
    let versesCache = [];

    async function fetchVerse(ref) {
        try {
            const res = await fetch('https://bible-api.com/' + encodeURIComponent(ref) + '?translation=reina-valera-1960');
            if (!res.ok) throw new Error('API error');
            const data = await res.json();
            return {
                texto: data.text.trim().replace(/\n/g, ' '),
                cita: '— ' + data.reference
            };
        } catch {
            return null;
        }
    }

    async function loadVerses() {
        // Try to fetch first verse from API
        const first = await fetchVerse(verseRefs[0]);
        if (first) {
            versesCache.push(first);
            displayVerse(first);
            // Fetch remaining in background
            for (let i = 1; i < verseRefs.length; i++) {
                fetchVerse(verseRefs[i]).then(v => { if (v) versesCache.push(v); });
            }
        } else {
            // Fallback to hardcoded
            versesCache = [...versiculosFallback];
            displayVerse(versesCache[0]);
        }
    }

    function displayVerse(verse) {
        if (!verseTextEl || !verseRefEl) return;
        verseTextEl.textContent = verse.texto;
        verseRefEl.textContent = verse.cita;
    }

    function rotateVerse() {
        if (versesCache.length === 0) return;
        currentVerseIndex = (currentVerseIndex + 1) % versesCache.length;

        // Fade out
        verseTextEl.classList.add('fade-out');
        verseRefEl.classList.add('fade-out');

        setTimeout(() => {
            displayVerse(versesCache[currentVerseIndex]);
            verseTextEl.classList.remove('fade-out');
            verseRefEl.classList.remove('fade-out');
        }, 400);
    }

    loadVerses();
    setInterval(rotateVerse, 15000); // Rotate every 15 seconds

    /* ----- BACK TO TOP ----- */
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 600) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});
