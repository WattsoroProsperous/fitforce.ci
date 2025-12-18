/**
 * FitForce E-commerce - Main JavaScript
 * Modern, innovative interactions
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    Loader.init();
    CustomCursor.init();
    Header.init();
    MobileMenu.init();
    Search.init();
    Cart.init();
    ProductCarousel.init();
    ProductFilter.init();
    Gallery.init();
    SmoothScroll.init();
    Animations.init();
});

/**
 * Loader Module
 */
const Loader = {
    init() {
        const loader = document.getElementById('loader');
        if (!loader) return;

        window.addEventListener('load', () => {
            setTimeout(() => {
                loader.classList.add('hidden');
                document.body.style.overflow = '';
            }, 2000);
        });
    }
};

/**
 * Custom Cursor Module
 */
const CustomCursor = {
    cursor: null,
    follower: null,
    posX: 0,
    posY: 0,
    mouseX: 0,
    mouseY: 0,

    init() {
        this.cursor = document.querySelector('.cursor');
        this.follower = document.querySelector('.cursor-follower');

        if (!this.cursor || !this.follower) return;
        if (window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches) return;

        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;

            this.cursor.style.left = `${e.clientX}px`;
            this.cursor.style.top = `${e.clientY}px`;
        });

        this.animate();
        this.addHoverEffects();
    },

    animate() {
        this.posX += (this.mouseX - this.posX) * 0.1;
        this.posY += (this.mouseY - this.posY) * 0.1;

        this.follower.style.left = `${this.posX}px`;
        this.follower.style.top = `${this.posY}px`;

        requestAnimationFrame(() => this.animate());
    },

    addHoverEffects() {
        const hoverElements = document.querySelectorAll('a, button, .product-card, .sneaker-card, .clothing-card');

        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                this.cursor.style.transform = 'translate(-50%, -50%) scale(2)';
                this.follower.style.transform = 'translate(-50%, -50%) scale(1.5)';
                this.follower.style.borderColor = 'var(--primary)';
            });

            el.addEventListener('mouseleave', () => {
                this.cursor.style.transform = 'translate(-50%, -50%) scale(1)';
                this.follower.style.transform = 'translate(-50%, -50%) scale(1)';
                this.follower.style.borderColor = 'var(--primary)';
            });
        });
    }
};

/**
 * Header Module
 */
const Header = {
    header: null,
    lastScrollY: 0,

    init() {
        this.header = document.getElementById('header');
        if (!this.header) return;

        window.addEventListener('scroll', () => this.onScroll());
    },

    onScroll() {
        const currentScrollY = window.scrollY;

        if (currentScrollY > 100) {
            this.header.classList.add('scrolled');
        } else {
            this.header.classList.remove('scrolled');
        }

        this.lastScrollY = currentScrollY;
    }
};

/**
 * Mobile Menu Module
 */
const MobileMenu = {
    menuBtn: null,
    menu: null,
    isOpen: false,

    init() {
        this.menuBtn = document.getElementById('menuBtn');
        this.menu = document.getElementById('mobileMenu');

        if (!this.menuBtn || !this.menu) return;

        this.menuBtn.addEventListener('click', () => this.toggle());

        // Close on link click
        this.menu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => this.close());
        });

        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) this.close();
        });
    },

    toggle() {
        this.isOpen ? this.close() : this.open();
    },

    open() {
        this.isOpen = true;
        this.menuBtn.classList.add('active');
        this.menu.classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    close() {
        this.isOpen = false;
        this.menuBtn.classList.remove('active');
        this.menu.classList.remove('active');
        document.body.style.overflow = '';
    }
};

/**
 * Search Module
 */
const Search = {
    overlay: null,
    input: null,
    toggleBtn: null,
    closeBtn: null,

    init() {
        this.overlay = document.getElementById('searchOverlay');
        this.input = document.getElementById('searchInput');
        this.toggleBtn = document.getElementById('searchToggle');
        this.closeBtn = document.getElementById('searchClose');

        if (!this.overlay) return;

        this.toggleBtn?.addEventListener('click', () => this.open());
        this.closeBtn?.addEventListener('click', () => this.close());

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.close();
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.open();
            }
        });
    },

    open() {
        this.overlay.classList.add('active');
        setTimeout(() => this.input?.focus(), 300);
        document.body.style.overflow = 'hidden';
    },

    close() {
        this.overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
};

/**
 * Cart Module
 */
const Cart = {
    items: [],
    countEl: null,
    notification: null,

    init() {
        this.countEl = document.getElementById('cartCount');
        this.notification = document.getElementById('cartNotification');

        // Load from localStorage
        const saved = localStorage.getItem('fitforce-cart');
        if (saved) {
            this.items = JSON.parse(saved);
            this.updateCount();
        }

        // Add to cart buttons
        document.querySelectorAll('.add-to-cart, .quick-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const product = btn.dataset.product;
                const price = parseInt(btn.dataset.price);
                const image = btn.dataset.image;

                if (product && price) {
                    this.addItem({ product, price, image, qty: 1 });
                }
            });
        });
    },

    addItem(item) {
        const existingIndex = this.items.findIndex(i => i.product === item.product);

        if (existingIndex > -1) {
            this.items[existingIndex].qty += 1;
        } else {
            this.items.push(item);
        }

        this.save();
        this.updateCount();
        this.showNotification();
    },

    save() {
        localStorage.setItem('fitforce-cart', JSON.stringify(this.items));
    },

    updateCount() {
        const total = this.items.reduce((sum, item) => sum + item.qty, 0);
        if (this.countEl) {
            this.countEl.textContent = total;
        }
    },

    showNotification() {
        if (!this.notification) return;

        this.notification.classList.add('show');

        setTimeout(() => {
            this.notification.classList.remove('show');
        }, 3000);
    }
};

/**
 * Product Carousel Module
 */
const ProductCarousel = {
    track: null,
    prevBtn: null,
    nextBtn: null,
    scrollAmount: 300,

    init() {
        this.track = document.getElementById('productsTrack');
        this.prevBtn = document.getElementById('carouselPrev');
        this.nextBtn = document.getElementById('carouselNext');

        if (!this.track) return;

        this.prevBtn?.addEventListener('click', () => this.scroll('prev'));
        this.nextBtn?.addEventListener('click', () => this.scroll('next'));

        // Touch support is native with overflow-x scroll
    },

    scroll(direction) {
        const amount = direction === 'next' ? this.scrollAmount : -this.scrollAmount;
        this.track.scrollBy({ left: amount, behavior: 'smooth' });
    }
};

/**
 * Product Filter Module
 */
const ProductFilter = {
    tabs: null,
    products: null,
    countEl: null,

    init() {
        this.tabs = document.querySelectorAll('.filter-tab');
        this.products = document.querySelectorAll('[data-category]');
        this.countEl = document.getElementById('productCount');

        if (this.tabs.length === 0) return;

        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const filter = tab.dataset.filter;
                this.filter(filter);

                // Update active tab
                this.tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
            });
        });
    },

    filter(category) {
        let visibleCount = 0;

        this.products.forEach(product => {
            const productCategory = product.dataset.category.toLowerCase();

            if (category === 'all' || productCategory.includes(category.toLowerCase())) {
                product.style.display = '';
                product.style.opacity = '0';
                product.style.transform = 'translateY(20px)';

                setTimeout(() => {
                    product.style.opacity = '1';
                    product.style.transform = 'translateY(0)';
                }, 50);

                visibleCount++;
            } else {
                product.style.opacity = '0';
                product.style.transform = 'translateY(20px)';

                setTimeout(() => {
                    product.style.display = 'none';
                }, 300);
            }
        });

        if (this.countEl) {
            this.countEl.textContent = visibleCount;
        }
    }
};

/**
 * Gallery Module (for product pages)
 */
const Gallery = {
    init() {
        // Thumbnail gallery for sold-out page
        document.querySelectorAll('.gallery-thumbs, .veste-thumbs').forEach(thumbsContainer => {
            const thumbs = thumbsContainer.querySelectorAll('.thumb, .veste-thumb');
            const mainImage = thumbsContainer.previousElementSibling?.querySelector('img');

            if (!mainImage) return;

            thumbs.forEach(thumb => {
                thumb.addEventListener('click', () => {
                    const newSrc = thumb.dataset.src;
                    if (newSrc) {
                        mainImage.src = newSrc;

                        // Update active state
                        thumbs.forEach(t => t.classList.remove('active'));
                        thumb.classList.add('active');
                    }
                });
            });
        });

        // Size buttons
        document.querySelectorAll('.sizes, .veste-sizes').forEach(sizesContainer => {
            const buttons = sizesContainer.querySelectorAll('.size-btn');

            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                });
            });
        });
    }
};

/**
 * Smooth Scroll Module
 */
const SmoothScroll = {
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href === '#') return;

                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
};

/**
 * Animations Module (Intersection Observer)
 */
const Animations = {
    init() {
        // Fade up animations
        const fadeElements = document.querySelectorAll('[data-aos]');

        if (fadeElements.length === 0) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.dataset.aosDelay || 0;
                    setTimeout(() => {
                        entry.target.classList.add('aos-animate');
                    }, delay);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        fadeElements.forEach(el => observer.observe(el));

        // Product cards stagger animation
        const productCards = document.querySelectorAll('.product-card, .sneaker-card, .clothing-card, .sold-card');

        const cardObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }, index * 100);
                    cardObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -20px 0px'
        });

        productCards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            cardObserver.observe(card);
        });
    }
};

/**
 * Video Background Handler
 */
const heroVideo = document.getElementById('heroVideo');
if (heroVideo) {
    // Ensure video plays on mobile
    heroVideo.play().catch(() => {
        // Autoplay failed, show fallback or retry
        heroVideo.muted = true;
        heroVideo.play();
    });

    // Reduce video quality on mobile for performance
    if (window.innerWidth < 768) {
        heroVideo.playbackRate = 0.8;
    }
}

/**
 * Quick Navigation Hash Handling
 */
if (window.location.hash) {
    setTimeout(() => {
        const target = document.querySelector(window.location.hash);
        if (target) {
            const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
            window.scrollTo({
                top: target.offsetTop - headerHeight - 20,
                behavior: 'smooth'
            });
        }
    }, 100);
}

/**
 * Console Branding
 */
console.log(
    '%c FITFORCE %c Streetwear & Sportswear Premium ',
    'background: linear-gradient(135deg, #ff3d00 0%, #ff6e40 100%); color: white; font-size: 20px; font-weight: bold; padding: 10px 20px; border-radius: 8px 0 0 8px;',
    'background: #0f0f14; color: white; font-size: 14px; padding: 10px 20px; border-radius: 0 8px 8px 0;'
);
