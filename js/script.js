/* ==========================================================
   GameZone Frontend Layer
   Author: Atividade Avaliativa - Dez 2025
   Description: Interações, micro animações e UX helpers
   ========================================================== */

const GameZone = (() => {
    // ---------- DOM HELPERS ----------
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

    // ---------- STATE ----------
    const state = {
        isMenuOpen: false,
        isModalOpen: false,
        favorites: new Set(),
        toastTimeout: null,
    };

    // ---------- ELEMENT REFERENCES ----------
    const refs = {
        loadingScreen: $('#loadingScreen'),
        cursor: $('#cursor'),
        cursorFollower: $('#cursorFollower'),
        header: $('#header'),
        menuToggle: $('#menuToggle'),
        mainNav: $('#mainNav'),
        scrollProgress: $('#scrollProgress'),
        backToTop: $('#backToTop'),
        statCounters: $$('.hero__stat-value'),
        filterButtons: $$('.filter-btn'),
        gamesGrid: $('#gamesGrid'),
        gamesEmpty: $('#gamesEmpty'),
        modal: $('#modal'),
        modalBackdrop: $('#modalBackdrop'),
        modalBody: $('#modalBody'),
        modalClose: $('#modalClose'),
        toastContainer: $('#toastContainer'),
        animateTargets: $$('.animate-on-scroll'),
        contactForm: $('#contactForm'),
        formSuccess: $('#formSuccess'),
        submitBtn: $('#submitBtn'),
        charCount: $('#charCount'),
        trailerPlayer: $('#trailerPlayer'),
        trailerTitle: $('#trailerTitle'),
        trailerSubtitle: $('#trailerSubtitle'),
        // Carousel elements
        carouselContainer: $('#carouselContainer'),
        carouselPrev: $('#carouselPrev'),
        carouselNext: $('#carouselNext'),
        carouselIndicators: $('#carouselIndicators'),
        carouselProgress: $('#carouselProgress'),
    };

    // ---------- INIT ----------
    const init = () => {
        handleLoadingScreen();
        initCustomCursor();
        initMenuToggle();
        initScrollFeedback();
        initScrollAnimations();
        initStatCounters();
        initFilterButtons();
        initModal();
        initBackToTop();
        initContactForm();
        initHeroButtons();
        initNewsCarousel();
    };

    // ---------- NEWS CAROUSEL ----------
    function initNewsCarousel() {
        const carousel = document.querySelector('.carousel');
        if (!carousel) return;

        const slides = Array.from(carousel.querySelectorAll('.carousel__slide'));
        const indicators = Array.from(carousel.querySelectorAll('.carousel__indicator'));
        const btnPrev = carousel.querySelector('.carousel__btn-prev');
        const btnNext = carousel.querySelector('.carousel__btn-next');
        const progressBar = carousel.querySelector('.carousel__progress-bar');

        if (slides.length === 0) return;

        let currentSlide = 0;
        let autoPlayInterval = null;
        let progressInterval = null;
        const autoPlayDelay = 6000;
        let progressWidth = 0;

        const goToSlide = (index) => {
            if (index < 0) index = slides.length - 1;
            if (index >= slides.length) index = 0;

            slides.forEach((slide, i) => {
                slide.classList.toggle('carousel__slide--active', i === index);
            });

            indicators.forEach((indicator, i) => {
                indicator.classList.toggle('carousel__indicator--active', i === index);
            });

            currentSlide = index;
            resetProgress();
        };

        const nextSlide = () => goToSlide(currentSlide + 1);
        const prevSlide = () => goToSlide(currentSlide - 1);

        const resetProgress = () => {
            progressWidth = 0;
            if (progressBar) progressBar.style.width = '0%';
        };

        const updateProgress = () => {
            progressWidth += (100 / (autoPlayDelay / 100));
            if (progressBar) progressBar.style.width = `${Math.min(progressWidth, 100)}%`;
        };

        const startAutoPlay = () => {
            stopAutoPlay();
            progressInterval = setInterval(updateProgress, 100);
            autoPlayInterval = setInterval(nextSlide, autoPlayDelay);
        };

        const stopAutoPlay = () => {
            if (autoPlayInterval) clearInterval(autoPlayInterval);
            if (progressInterval) clearInterval(progressInterval);
            autoPlayInterval = null;
            progressInterval = null;
        };

        // Button events
        if (btnNext) {
            btnNext.addEventListener('click', () => {
                nextSlide();
                startAutoPlay();
            });
        }

        if (btnPrev) {
            btnPrev.addEventListener('click', () => {
                prevSlide();
                startAutoPlay();
            });
        }

        // Indicator clicks
        indicators.forEach((indicator) => {
            indicator.addEventListener('click', () => {
                goToSlide(parseInt(indicator.dataset.slide, 10));
                startAutoPlay();
            });
        });

        // Pause on hover
        carousel.addEventListener('mouseenter', stopAutoPlay);
        carousel.addEventListener('mouseleave', startAutoPlay);

        // Touch support
        let touchStartX = 0;
        carousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoPlay();
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            const diff = touchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 50) {
                diff > 0 ? nextSlide() : prevSlide();
            }
            startAutoPlay();
        }, { passive: true });

        // Start
        startAutoPlay();
        console.log('Carousel initialized!', slides.length, 'slides');
    }

    // ---------- LOADING SCREEN ----------
    const handleLoadingScreen = () => {
        window.addEventListener('load', () => {
            setTimeout(() => refs.loadingScreen?.classList.add('loading-screen--hidden'), 600);
        });
    };

    // ---------- CUSTOM CURSOR ----------
    const initCustomCursor = () => {
        if (!refs.cursor || !refs.cursorFollower) return;
        const moveCursor = (e) => {
            const { clientX, clientY } = e;
            refs.cursor.style.transform = `translate(${clientX}px, ${clientY}px)`;
            refs.cursorFollower.style.transform = `translate(${clientX - 12}px, ${clientY - 12}px)`;
        };
        document.addEventListener('pointermove', moveCursor);
    };

    // ---------- MENU TOGGLE ----------
    const initMenuToggle = () => {
        if (!refs.menuToggle || !refs.mainNav) return;
        refs.menuToggle.addEventListener('click', () => {
            state.isMenuOpen = !state.isMenuOpen;
            refs.mainNav.classList.toggle('header__nav--open', state.isMenuOpen);
            refs.menuToggle.setAttribute('aria-expanded', state.isMenuOpen);
        });
        // Close menu on link click (mobile)
        refs.mainNav.addEventListener('click', (e) => {
            if (e.target.classList.contains('header__nav-link') && state.isMenuOpen) {
                refs.menuToggle.click();
            }
        });
    };

    // ---------- SCROLL FEEDBACK ----------
    const initScrollFeedback = () => {
        const onScroll = () => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
            if (refs.scrollProgress) refs.scrollProgress.style.width = `${progress}%`;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    };

    // ---------- BACK TO TOP ----------
    const initBackToTop = () => {
        if (!refs.backToTop) return;
        const toggleVisibility = () => {
            if (window.scrollY > 300) {
                refs.backToTop.classList.add('back-to-top--visible');
            } else {
                refs.backToTop.classList.remove('back-to-top--visible');
            }
        };
        window.addEventListener('scroll', toggleVisibility, { passive: true });
        toggleVisibility();
        refs.backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    };

    // ---------- SCROLL ANIMATIONS ----------
    const initScrollAnimations = () => {
        if (!('IntersectionObserver' in window) || refs.animateTargets.length === 0) return;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-on-scroll--visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        refs.animateTargets.forEach((el) => observer.observe(el));
    };

    // ---------- STAT COUNTERS ----------
    const initStatCounters = () => {
        if (refs.statCounters.length === 0) return;
        const speed = 18;
        refs.statCounters.forEach((counter) => {
            const target = Number(counter.dataset.count) || 0;
            let current = 0;
            const increment = Math.max(1, Math.floor(target / 120));
            const updateCounter = () => {
                current += increment;
                if (current >= target) {
                    counter.textContent = target.toLocaleString('pt-BR');
                } else {
                    counter.textContent = current.toLocaleString('pt-BR');
                    requestAnimationFrame(updateCounter);
                }
            };
            requestAnimationFrame(updateCounter);
        });
    };

    // ---------- FILTER BUTTONS ----------
    const initFilterButtons = () => {
        if (!refs.gamesGrid || refs.filterButtons.length === 0) return;
        refs.filterButtons.forEach((button) => {
            button.addEventListener('click', () => {
                const filter = button.dataset.filter;
                refs.filterButtons.forEach((btn) => {
                    btn.classList.toggle('filter-btn--active', btn === button);
                    btn.setAttribute('aria-pressed', btn === button ? 'true' : 'false');
                });
                filterGames(filter);
            });
        });
    };

    const filterGames = (category) => {
        const cards = $$('.game-card', refs.gamesGrid);
        let visibleCount = 0;
        cards.forEach((card) => {
            const cardCategory = card.dataset.category;
            const shouldShow = category === 'all' || cardCategory === category;
            card.style.display = shouldShow ? 'flex' : 'none';
            if (shouldShow) visibleCount += 1;
        });
        if (refs.gamesEmpty) refs.gamesEmpty.hidden = visibleCount !== 0;
    };

    // ---------- MODAL ----------
    const initModal = () => {
        if (!refs.modal || !refs.modalBackdrop || !refs.modalClose) return;
        refs.modalBackdrop.addEventListener('click', hideModal);
        refs.modalClose.addEventListener('click', hideModal);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.isModalOpen) hideModal();
        });
    };

    const showModal = (type, title) => {
        if (!refs.modal || !refs.modalBody) return;
        const content = document.createElement('div');
        content.innerHTML = `
            <h2>${title}</h2>
            <p>Conteúdo detalhado de ${title}. Esta é uma prévia simulada para manter a experiência do usuário consistente.</p>
            <p>Tipo: ${type === 'news' ? 'Notícia' : 'Jogo'}.</p>
        `;
        refs.modalBody.innerHTML = '';
        refs.modalBody.appendChild(content);
        refs.modal.classList.add('modal--active');
        refs.modal.setAttribute('aria-hidden', 'false');
        state.isModalOpen = true;
    };

    const hideModal = () => {
        refs.modal?.classList.remove('modal--active');
        refs.modal?.setAttribute('aria-hidden', 'true');
        state.isModalOpen = false;
    };

    // ---------- TOASTS ----------
    const showToast = (message, variant = 'info') => {
        if (!refs.toastContainer) return;
        const toast = document.createElement('div');
        toast.className = `toast toast--${variant}`;
        toast.textContent = message;
        refs.toastContainer.appendChild(toast);
        clearTimeout(state.toastTimeout);
        state.toastTimeout = setTimeout(() => toast.remove(), 2800);
    };

    // ---------- DOWNLOAD / FAVORITE ----------
    const downloadGame = (gameName) => {
        showToast(`Iniciando download de ${gameName}...`, 'success');
    };

    const toggleFavorite = (gameId) => {
        if (state.favorites.has(gameId)) {
            state.favorites.delete(gameId);
            showToast('Removido dos favoritos.', 'info');
        } else {
            state.favorites.add(gameId);
            showToast('Adicionado aos favoritos!', 'success');
        }
    };

    const showGameDetails = (gameName) => {
        showModal('game', gameName);
    };

    const playTrailer = (target) => {
        if (target instanceof HTMLElement) {
            const { video, poster, title, subtitle } = target.dataset;
            if (refs.trailerPlayer && video) {
                refs.trailerPlayer.pause();
                const sourceEl = refs.trailerPlayer.querySelector('source');
                if (sourceEl) {
                    sourceEl.src = video;
                }
                refs.trailerPlayer.src = video;
                if (poster) {
                    refs.trailerPlayer.setAttribute('poster', poster);
                }
                refs.trailerPlayer.load();
                refs.trailerPlayer.play().catch(() => {});
            }
            if (refs.trailerTitle && title) {
                refs.trailerTitle.textContent = title;
            }
            if (refs.trailerSubtitle && subtitle) {
                refs.trailerSubtitle.textContent = subtitle;
            }
            showToast(`Reproduzindo trailer de ${title || 'jogo selecionado'}`, 'info');
            return;
        }
        if (typeof target === 'string') {
            showToast(`Reproduzindo trailer de ${target}`, 'info');
        }
    };

    // ---------- HERO BUTTON FOCUS ----------
    const initHeroButtons = () => {
        $$('.btn').forEach((btn) => {
            btn.addEventListener('mouseenter', () => document.body.classList.add('cursor-boost'));
            btn.addEventListener('mouseleave', () => document.body.classList.remove('cursor-boost'));
        });
    };

    // ---------- CONTACT FORM ----------
    const initContactForm = () => {
        if (!refs.contactForm) return;
        const form = refs.contactForm;
        const elements = {
            name: form.name,
            email: form.email,
            subject: form.subject,
            message: form.message,
            terms: form.terms,
        };

        const validators = {
            name: (value) => value.trim().length >= 3 || 'Informe pelo menos 3 caracteres.',
            email: (value) => /.+@.+\..+/.test(value) || 'Digite um e-mail válido.',
            subject: (value) => value !== '' || 'Selecione um assunto.',
            message: (value) => value.trim().length >= 10 || 'Mensagem muito curta.',
            terms: (checked) => checked || 'É necessário aceitar os termos.',
        };

        Object.entries(elements).forEach(([key, field]) => {
            if (!field) return;
            const handler = () => validateField(key, field, validators[key]);
            field.addEventListener('blur', handler);
            field.addEventListener('input', handler);
        });

        form.addEventListener('input', (e) => {
            if (e.target.id === 'message' && refs.charCount) {
                const value = e.target.value.slice(0, 500);
                e.target.value = value;
                refs.charCount.textContent = value.length;
            }
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const isValid = Object.entries(elements).every(([key, field]) =>
                validateField(key, field, validators[key])
            );
            if (!isValid) {
                showToast('Verifique os campos destacados.', 'error');
                return;
            }
            simulateFormSubmit();
        });
    };

    const validateField = (key, field, validator) => {
        if (!field) return true;
        const formGroup = field.closest('.form-group');
        const errorMessage = $(`#${key}Error`);
        let isValid;
        if (field.type === 'checkbox') {
            isValid = validator(field.checked) === true;
        } else {
            isValid = validator(field.value) === true;
        }
        if (isValid) {
            formGroup?.classList.add('form-group--valid');
            if (errorMessage) errorMessage.textContent = '';
        } else {
            formGroup?.classList.remove('form-group--valid');
            const message = validator(field.type === 'checkbox' ? field.checked : field.value);
            if (errorMessage) errorMessage.textContent = message;
        }
        return isValid;
    };

    const simulateFormSubmit = () => {
        if (!refs.contactForm || !refs.submitBtn) return;
        refs.submitBtn.classList.add('contact-form__submit--loading');
        setTimeout(() => {
            refs.submitBtn.classList.remove('contact-form__submit--loading');
            refs.contactForm.hidden = true;
            refs.formSuccess?.removeAttribute('hidden');
            showToast('Mensagem enviada com sucesso!', 'success');
        }, 1500);
    };

    const resetForm = () => {
        if (!refs.contactForm || !refs.formSuccess) return;
        refs.contactForm.reset();
        refs.contactForm.hidden = false;
        refs.formSuccess.setAttribute('hidden', 'hidden');
        refs.charCount.textContent = '0';
    };

    // ---------- API ----------
    return {
        init,
        showModal,
        downloadGame,
        toggleFavorite,
        showGameDetails,
        playTrailer,
        resetForm,
    };
})();

// ============================================
// REVIEWS FUNCTIONALITY
// ============================================

// Open Review Modal
GameZone.openReviewModal = () => {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');

    if (!modal || !modalBody) {
        // Fallback: show toast
        const toastContainer = document.getElementById('toastContainer');
        if (toastContainer) {
            const toast = document.createElement('div');
            toast.className = 'toast toast--info';
            toast.textContent = 'Funcionalidade de review em breve!';
            toastContainer.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        }
        return;
    }

    modalBody.innerHTML = `
        <div class="review-modal">
            <h2 class="review-modal__title">Escrever Review</h2>
            <form class="review-modal__form" id="reviewForm">
                <div class="form-group">
                    <label class="form-group__label" for="reviewGame">Selecione o Jogo</label>
                    <select class="reviews__filter-select" id="reviewGame" required>
                        <option value="">Escolha um jogo...</option>
                        <option value="elden-ring">Elden Ring</option>
                        <option value="god-of-war">God of War</option>
                        <option value="valorant">Valorant</option>
                        <option value="witcher-3">The Witcher 3</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-group__label">Sua Nota</label>
                    <div class="review-modal__rating">
                        ${[5,4,3,2,1].map(i => `
                            <input type="radio" name="rating" value="${i}" id="star${i}" required>
                            <label for="star${i}" class="review-modal__star">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
                            </label>
                        `).join('')}
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-group__label" for="reviewTitle">Título da Review</label>
                    <input type="text" class="form-group__input" id="reviewTitle" placeholder="Ex: Melhor jogo que já joguei!" maxlength="100" required>
                </div>
                <div class="form-group">
                    <label class="form-group__label" for="reviewContent">Sua Avaliação</label>
                    <textarea class="form-group__textarea" id="reviewContent" rows="5" placeholder="Conte sua experiência com o jogo..." maxlength="1000" required></textarea>
                </div>
                <div class="form-group">
                    <label class="form-group__label">Prós (até 3)</label>
                    <input type="text" class="form-group__input" placeholder="Ex: Gráficos incríveis" maxlength="50">
                    <input type="text" class="form-group__input" placeholder="Ex: História envolvente" maxlength="50" style="margin-top: 8px;">
                    <input type="text" class="form-group__input" placeholder="Ex: Gameplay divertido" maxlength="50" style="margin-top: 8px;">
                </div>
                <div class="form-group">
                    <label class="form-group__label">Contras (até 3)</label>
                    <input type="text" class="form-group__input" placeholder="Ex: Bugs ocasionais" maxlength="50">
                    <input type="text" class="form-group__input" placeholder="Ex: DLC caro" maxlength="50" style="margin-top: 8px;">
                </div>
                <div class="form-group">
                    <label class="form-group__label" for="reviewPlaytime">Tempo de Jogo</label>
                    <input type="text" class="form-group__input" id="reviewPlaytime" placeholder="Ex: 50 horas" maxlength="20">
                </div>
                <button type="submit" class="btn btn--primary" style="width: 100%; margin-top: 16px;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                    Enviar Review
                </button>
            </form>
        </div>
    `;

    modal.classList.add('modal--active');
    modal.setAttribute('aria-hidden', 'false');

    // Handle form submission
    const reviewForm = document.getElementById('reviewForm');
    reviewForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        modal.classList.remove('modal--active');
        modal.setAttribute('aria-hidden', 'true');

        const toastContainer = document.getElementById('toastContainer');
        if (toastContainer) {
            const toast = document.createElement('div');
            toast.className = 'toast toast--success';
            toast.textContent = 'Review enviada com sucesso! Obrigado pela sua avaliação.';
            toastContainer.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        }
    });
};

// Filter Reviews by Game
GameZone.filterReviews = (gameValue) => {
    const reviewCards = document.querySelectorAll('.review-card');
    reviewCards.forEach(card => {
        if (gameValue === 'all' || card.dataset.game === gameValue) {
            card.style.display = 'flex';
            card.classList.add('animate-on-scroll--visible');
        } else {
            card.style.display = 'none';
        }
    });
};

// Sort Reviews
GameZone.sortReviews = (sortBy) => {
    const grid = document.getElementById('reviewsGrid');
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll('.review-card'));

    cards.sort((a, b) => {
        switch(sortBy) {
            case 'helpful':
                const helpfulA = parseInt(a.querySelector('.review-card__action-btn span')?.textContent || '0');
                const helpfulB = parseInt(b.querySelector('.review-card__action-btn span')?.textContent || '0');
                return helpfulB - helpfulA;
            case 'highest':
                const scoreA = parseFloat(a.querySelector('.review-card__score')?.textContent || '0');
                const scoreB = parseFloat(b.querySelector('.review-card__score')?.textContent || '0');
                return scoreB - scoreA;
            case 'lowest':
                const scoreLowA = parseFloat(a.querySelector('.review-card__score')?.textContent || '0');
                const scoreLowB = parseFloat(b.querySelector('.review-card__score')?.textContent || '0');
                return scoreLowA - scoreLowB;
            default: // recent - mantém ordem original
                return 0;
        }
    });

    cards.forEach(card => grid.appendChild(card));
};

// Filter Reviews by Rating
GameZone.filterReviewsByRating = (minRating) => {
    const reviewCards = document.querySelectorAll('.review-card');
    reviewCards.forEach(card => {
        const score = parseFloat(card.querySelector('.review-card__score')?.textContent || '0');
        if (minRating === 'all' || score >= parseInt(minRating)) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
};

// Initialize Reviews Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Game filter
    const gameFilter = document.getElementById('reviewGameFilter');
    gameFilter?.addEventListener('change', (e) => {
        GameZone.filterReviews(e.target.value);
    });

    // Sort filter
    const sortFilter = document.getElementById('reviewSortFilter');
    sortFilter?.addEventListener('change', (e) => {
        GameZone.sortReviews(e.target.value);
    });

    // Rating filter buttons
    const ratingBtns = document.querySelectorAll('.reviews__rating-btn');
    ratingBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            ratingBtns.forEach(b => b.classList.remove('reviews__rating-btn--active'));
            btn.classList.add('reviews__rating-btn--active');
            GameZone.filterReviewsByRating(btn.dataset.rating);
        });
    });

    // Helpful/Not Helpful buttons
    const actionBtns = document.querySelectorAll('.review-card__action-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const span = btn.querySelector('span');
            if (span) {
                const current = parseInt(span.textContent);
                if (!btn.classList.contains('voted')) {
                    span.textContent = current + 1;
                    btn.classList.add('voted');
                    btn.style.color = btn.getAttribute('aria-label') === 'Útil' ? 'var(--secondary)' : 'var(--accent)';
                }
            }
        });
    });

    // Pagination buttons (simulated)
    const pageNums = document.querySelectorAll('.reviews__page-num');
    pageNums.forEach(btn => {
        btn.addEventListener('click', () => {
            pageNums.forEach(b => b.classList.remove('reviews__page-num--active'));
            btn.classList.add('reviews__page-num--active');

            // Scroll to reviews section
            document.querySelector('.reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
});

// ============================================
// GAMES CATALOG - Search, View Modes & Pagination
// ============================================

const GamesCatalog = (() => {
    // State
    const state = {
        currentView: 'grid',
        currentPage: 1,
        itemsPerPage: 12,
        searchTerm: '',
        activeFilter: 'all',
        allGames: [],
        filteredGames: []
    };

    // DOM refs
    let refs = {};

    const init = () => {
        refs = {
            grid: document.getElementById('gamesGrid'),
            searchInput: document.getElementById('gameSearch'),
            viewBtns: document.querySelectorAll('.view-btn'),
            perPageSelect: document.getElementById('gamesPerPage'),
            showingCount: document.getElementById('showingCount'),
            totalCount: document.getElementById('totalCount'),
            pagination: document.getElementById('gamesPagination'),
            paginationNumbers: document.getElementById('gamesPaginationNumbers'),
            prevBtn: document.getElementById('gamesPrevBtn'),
            nextBtn: document.getElementById('gamesNextBtn'),
            loadMoreBtn: document.getElementById('loadMoreBtn'),
            loadMoreContainer: document.getElementById('loadMoreContainer'),
            filterBtns: document.querySelectorAll('.filter-btn')
        };

        if (!refs.grid) return;

        // Collect all game cards
        state.allGames = Array.from(refs.grid.querySelectorAll('.game-card'));
        state.filteredGames = [...state.allGames];

        // Initialize event listeners
        initSearch();
        initViewModes();
        initPerPageSelector();
        initPagination();
        initFilterIntegration();

        // Initial render
        updateDisplay();
    };

    // Search functionality
    const initSearch = () => {
        if (!refs.searchInput) return;

        refs.searchInput.addEventListener('input', debounce((e) => {
            state.searchTerm = e.target.value.toLowerCase().trim();
            state.currentPage = 1;
            applyFilters();
        }, 300));
    };

    // View mode switching
    const initViewModes = () => {
        refs.viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                if (view === state.currentView) return;

                state.currentView = view;
                refs.viewBtns.forEach(b => b.classList.remove('view-btn--active'));
                btn.classList.add('view-btn--active');

                refs.grid.setAttribute('data-view', view);

                // Adjust items per page for list view
                if (view === 'list' && state.itemsPerPage > 12) {
                    state.itemsPerPage = 12;
                    if (refs.perPageSelect) refs.perPageSelect.value = '12';
                }

                updateDisplay();
            });
        });
    };

    // Items per page selector
    const initPerPageSelector = () => {
        if (!refs.perPageSelect) return;

        refs.perPageSelect.addEventListener('change', (e) => {
            const value = e.target.value;
            state.itemsPerPage = value === 'all' ? 999 : parseInt(value);
            state.currentPage = 1;
            updateDisplay();
        });
    };

    // Pagination
    const initPagination = () => {
        refs.prevBtn?.addEventListener('click', () => {
            if (state.currentPage > 1) {
                state.currentPage--;
                updateDisplay();
                scrollToGrid();
            }
        });

        refs.nextBtn?.addEventListener('click', () => {
            const totalPages = Math.ceil(state.filteredGames.length / state.itemsPerPage);
            if (state.currentPage < totalPages) {
                state.currentPage++;
                updateDisplay();
                scrollToGrid();
            }
        });

        refs.loadMoreBtn?.addEventListener('click', () => {
            const totalPages = Math.ceil(state.filteredGames.length / state.itemsPerPage);
            if (state.currentPage < totalPages) {
                state.currentPage++;
                updateDisplay(true); // Append mode
            }
        });
    };

    // Integrate with existing filter buttons
    const initFilterIntegration = () => {
        refs.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                state.activeFilter = btn.dataset.filter;
                state.currentPage = 1;
                applyFilters();
            });
        });
    };

    // Apply all filters (search + category)
    const applyFilters = () => {
        state.filteredGames = state.allGames.filter(card => {
            // Category filter
            const category = card.dataset.category;
            const categoryMatch = state.activeFilter === 'all' || category === state.activeFilter;

            // Search filter
            const title = card.querySelector('.game-card__title')?.textContent?.toLowerCase() || '';
            const description = card.querySelector('.game-card__description')?.textContent?.toLowerCase() || '';
            const searchMatch = !state.searchTerm ||
                title.includes(state.searchTerm) ||
                description.includes(state.searchTerm);

            return categoryMatch && searchMatch;
        });

        updateDisplay();
    };

    // Update display
    const updateDisplay = (appendMode = false) => {
        const totalItems = state.filteredGames.length;
        const totalPages = Math.ceil(totalItems / state.itemsPerPage);
        const startIndex = (state.currentPage - 1) * state.itemsPerPage;
        const endIndex = appendMode ? state.currentPage * state.itemsPerPage : startIndex + state.itemsPerPage;

        // Hide all games first (unless appending)
        if (!appendMode) {
            state.allGames.forEach(card => {
                card.classList.add('game-card--hidden');
            });
        }

        // Show games for current page
        const gamesToShow = appendMode
            ? state.filteredGames.slice(0, endIndex)
            : state.filteredGames.slice(startIndex, endIndex);

        gamesToShow.forEach((card, index) => {
            card.classList.remove('game-card--hidden');
            // Add staggered animation
            card.style.animationDelay = `${index * 50}ms`;
        });

        // Update results count
        updateResultsCount(startIndex, Math.min(endIndex, totalItems), totalItems);

        // Update pagination
        updatePagination(totalPages);

        // Show/hide empty state
        const emptyState = document.getElementById('gamesEmpty');
        if (emptyState) {
            emptyState.hidden = totalItems > 0;
        }
    };

    // Update results count text
    const updateResultsCount = (start, end, total) => {
        if (refs.showingCount) {
            refs.showingCount.textContent = end;
        }
        if (refs.totalCount) {
            refs.totalCount.textContent = total;
        }
    };

    // Update pagination UI
    const updatePagination = (totalPages) => {
        if (!refs.pagination) return;

        // Show/hide pagination based on total pages
        refs.pagination.style.display = totalPages > 1 ? 'flex' : 'none';

        // Update prev/next buttons
        if (refs.prevBtn) {
            refs.prevBtn.disabled = state.currentPage <= 1;
        }
        if (refs.nextBtn) {
            refs.nextBtn.disabled = state.currentPage >= totalPages;
        }

        // Update page numbers
        if (refs.paginationNumbers) {
            refs.paginationNumbers.innerHTML = '';

            const maxVisiblePages = 5;
            let startPage = Math.max(1, state.currentPage - Math.floor(maxVisiblePages / 2));
            let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

            if (endPage - startPage < maxVisiblePages - 1) {
                startPage = Math.max(1, endPage - maxVisiblePages + 1);
            }

            // First page + ellipsis
            if (startPage > 1) {
                refs.paginationNumbers.appendChild(createPageBtn(1));
                if (startPage > 2) {
                    refs.paginationNumbers.appendChild(createEllipsis());
                }
            }

            // Page numbers
            for (let i = startPage; i <= endPage; i++) {
                refs.paginationNumbers.appendChild(createPageBtn(i));
            }

            // Ellipsis + last page
            if (endPage < totalPages) {
                if (endPage < totalPages - 1) {
                    refs.paginationNumbers.appendChild(createEllipsis());
                }
                refs.paginationNumbers.appendChild(createPageBtn(totalPages));
            }
        }

        // Update load more button
        if (refs.loadMoreContainer) {
            refs.loadMoreContainer.style.display = state.currentPage >= totalPages ? 'none' : 'flex';
        }
    };

    // Create page button
    const createPageBtn = (pageNum) => {
        const btn = document.createElement('button');
        btn.className = `games-pagination__num${pageNum === state.currentPage ? ' games-pagination__num--active' : ''}`;
        btn.textContent = pageNum;
        btn.addEventListener('click', () => {
            state.currentPage = pageNum;
            updateDisplay();
            scrollToGrid();
        });
        return btn;
    };

    // Create ellipsis
    const createEllipsis = () => {
        const span = document.createElement('span');
        span.className = 'games-pagination__ellipsis';
        span.textContent = '...';
        return span;
    };

    // Scroll to grid
    const scrollToGrid = () => {
        refs.grid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // Debounce helper
    const debounce = (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    };

    return { init };
})();

// Initialize everything after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    GameZone.init();
    if (typeof GamesCatalog !== 'undefined') {
        GamesCatalog.init();
    }
});
