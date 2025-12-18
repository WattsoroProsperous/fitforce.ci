/**
 * FITFORCE - Premium E-commerce
 * Professional JavaScript
 */

// ============================================
// Configuration
// ============================================
const CONFIG = {
    whatsappNumber: '2250700000000',
    currency: 'FCFA',
    storageKey: 'fitforce-cart'
};

// ============================================
// State Management
// ============================================
const state = {
    cart: JSON.parse(localStorage.getItem(CONFIG.storageKey)) || [],
    currentProduct: null,
    currentImageIndex: 0,
    selectedSize: null
};

// ============================================
// DOM Ready
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initHeader();
    initMobileMenu();
    initProducts();
    initModal();
    initCart();
    initSlider();
    initScrollAnimations();
});

// ============================================
// Loader
// ============================================
function initLoader() {
    const loader = document.getElementById('loader');
    if (!loader) return;

    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
            document.body.style.overflow = '';
        }, 2000);
    });

    // Fallback - hide loader after 4s max
    setTimeout(() => {
        if (loader && !loader.classList.contains('hidden')) {
            loader.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }, 4000);
}

// ============================================
// Header
// ============================================
function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;

    // Check if we're on a page other than index (these have scrolled class by default)
    const isInternalPage = header.classList.contains('scrolled');

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        // Add scrolled class (only for index page)
        if (!isInternalPage) {
            if (currentScroll > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        // Header always stays visible at top
        header.style.transform = 'translateY(0)';
    });
}

// ============================================
// Mobile Menu
// ============================================
function initMobileMenu() {
    const toggle = document.getElementById('menuToggle');
    const menu = document.getElementById('mobileMenu');
    const close = document.getElementById('menuClose');
    const links = menu?.querySelectorAll('.mobile-nav-link');

    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        menu.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    close?.addEventListener('click', closeMobileMenu);

    links?.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('active')) {
            closeMobileMenu();
        }
    });
}

function closeMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    if (menu) {
        menu.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ============================================
// Products
// ============================================
function initProducts() {
    const products = document.querySelectorAll('[data-product]');

    products.forEach(product => {
        // Quick view button (both .action-btn.quick-view and .product-action:first-child)
        const quickView = product.querySelector('.quick-view, .product-action:first-child');
        quickView?.addEventListener('click', (e) => {
            e.stopPropagation();
            openProductModal(product);
        });

        // Add to cart button (both .action-btn.add-cart and .product-action:last-child)
        const addToCartBtn = product.querySelector('.add-cart, .product-action:last-child');
        addToCartBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            // Quick add to cart without modal
            quickAddToCart(product);
        });

        // Click on product card (not buttons)
        product.addEventListener('click', (e) => {
            if (!e.target.closest('.action-btn') && !e.target.closest('.product-action')) {
                openProductModal(product);
            }
        });
    });
}

// Quick add to cart from product card
function quickAddToCart(productEl) {
    const name = productEl.dataset.product;
    const price = parseInt(productEl.dataset.price);
    const category = productEl.dataset.category || '';
    const sizes = productEl.dataset.sizes ? productEl.dataset.sizes.split(',') : [];
    const images = productEl.dataset.images ? productEl.dataset.images.split('|') : [];

    const item = {
        id: Date.now(),
        name: name,
        price: price,
        size: sizes[0] || 'Unique',
        image: images[0] || '',
        quantity: 1
    };

    addToCart(item);
    showToast(`${name} ajouté au panier`);
}

// ============================================
// Product Modal
// ============================================
function initModal() {
    const modal = document.getElementById('productModal');
    const closeBtn = document.getElementById('modalClose');
    const backdrop = modal?.querySelector('.modal-backdrop');
    const addBtn = document.getElementById('modalAddCart');
    const whatsappBtn = document.getElementById('modalWhatsapp');

    if (!modal) return;

    // Close modal
    closeBtn?.addEventListener('click', closeProductModal);
    backdrop?.addEventListener('click', closeProductModal);

    // Add to cart from modal
    addBtn?.addEventListener('click', addCurrentProductToCart);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('active')) return;

        if (e.key === 'Escape') closeProductModal();
        if (e.key === 'ArrowLeft') navigateGallery(-1);
        if (e.key === 'ArrowRight') navigateGallery(1);
    });
}

function openProductModal(productEl) {
    const modal = document.getElementById('productModal');
    if (!modal) return;

    // Extract product data - handle both JSON array format and pipe-separated format
    const name = productEl.dataset.product;
    const price = parseInt(productEl.dataset.price);
    const category = productEl.dataset.category || productEl.dataset.categoryLabel || '';
    const description = productEl.dataset.desc || '';

    // Handle sizes - could be JSON array or comma-separated
    let sizes = [];
    try {
        sizes = JSON.parse(productEl.dataset.sizes || '[]');
    } catch (e) {
        sizes = productEl.dataset.sizes ? productEl.dataset.sizes.split(',') : [];
    }

    // Handle images - could be JSON array or pipe-separated
    let images = [];
    try {
        images = JSON.parse(productEl.dataset.images || '[]');
    } catch (e) {
        images = productEl.dataset.images ? productEl.dataset.images.split('|') : [];
    }

    // Store current product
    state.currentProduct = { name, price, category, description, sizes, images };
    state.currentImageIndex = 0;
    state.selectedSize = sizes[0] || null;

    // Populate modal - use correct IDs from HTML
    const titleEl = document.getElementById('modalTitle');
    const priceEl = document.getElementById('modalPrice');
    const categoryEl = document.getElementById('modalCategory');
    const descEl = document.getElementById('modalDesc');

    if (titleEl) titleEl.textContent = name;
    if (priceEl) priceEl.textContent = formatPrice(price);
    if (categoryEl) categoryEl.textContent = category;
    if (descEl) descEl.textContent = description;

    // Main image
    const mainImage = document.getElementById('modalMainImage');
    if (mainImage && images.length > 0) {
        mainImage.src = images[0];
        mainImage.alt = name;
    }

    // Thumbnails
    const thumbsContainer = document.getElementById('modalThumbs');
    if (thumbsContainer) {
        thumbsContainer.innerHTML = images.map((img, index) => `
            <div class="modal-thumb ${index === 0 ? 'active' : ''}" onclick="selectThumbnail(${index})">
                <img src="${img}" alt="${name} - ${index + 1}">
            </div>
        `).join('');
    }

    // Sizes
    const sizesContainer = document.getElementById('modalSizes');
    if (sizesContainer) {
        if (sizes.length > 0) {
            sizesContainer.innerHTML = sizes.map((size, index) => `
                <button class="size-btn ${index === 0 ? 'active' : ''}" onclick="selectSize('${size}', this)">${size}</button>
            `).join('');
        } else {
            sizesContainer.innerHTML = '<span style="color: var(--gray-500);">Taille unique</span>';
        }
    }

    // Update WhatsApp link
    const whatsappBtn = document.getElementById('modalWhatsapp');
    if (whatsappBtn) {
        const message = encodeURIComponent(`Bonjour! Je suis intéressé par: ${name} - ${formatPrice(price)}`);
        whatsappBtn.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${message}`;
    }

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProductModal() {
    const modal = document.getElementById('productModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function selectThumbnail(index) {
    if (!state.currentProduct) return;

    state.currentImageIndex = index;
    const mainImage = document.getElementById('modalMainImage');
    const thumbs = document.querySelectorAll('.modal-thumb');

    if (mainImage) {
        mainImage.src = state.currentProduct.images[index];
    }

    thumbs.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
}

function navigateGallery(direction) {
    if (!state.currentProduct || state.currentProduct.images.length === 0) return;

    const total = state.currentProduct.images.length;
    let newIndex = state.currentImageIndex + direction;

    if (newIndex < 0) newIndex = total - 1;
    if (newIndex >= total) newIndex = 0;

    selectThumbnail(newIndex);
}

function selectSize(size, btn) {
    state.selectedSize = size;

    document.querySelectorAll('.size-btn').forEach(b => {
        b.classList.remove('active');
    });
    btn.classList.add('active');
}

// ============================================
// Cart
// ============================================
function initCart() {
    const cartToggle = document.getElementById('cartToggle');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartClose = document.getElementById('cartClose');
    const cartOverlay = document.getElementById('cartOverlay');

    cartToggle?.addEventListener('click', openCart);
    cartClose?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);

    // Update cart count on load
    updateCartCount();

    // Keyboard
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cartSidebar?.classList.contains('active')) {
            closeCart();
        }
    });
}

function openCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');

    sidebar?.classList.add('active');
    overlay?.classList.add('active');
    document.body.style.overflow = 'hidden';

    renderCart();
}

function closeCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');

    sidebar?.classList.remove('active');
    overlay?.classList.remove('active');
    document.body.style.overflow = '';
}

function addCurrentProductToCart() {
    if (!state.currentProduct) return;

    // Check if size is required and selected
    if (state.currentProduct.sizes.length > 0 && !state.selectedSize) {
        const sizesContainer = document.getElementById('modalSizes');
        if (sizesContainer) {
            sizesContainer.style.animation = 'shake 0.5s ease';
            setTimeout(() => sizesContainer.style.animation = '', 500);
        }
        showToast('Veuillez sélectionner une taille', 'error');
        return;
    }

    const item = {
        id: Date.now(),
        name: state.currentProduct.name,
        price: state.currentProduct.price,
        image: state.currentProduct.images[0] || '',
        size: state.selectedSize || 'Unique',
        qty: 1
    };

    addToCart(item);
    closeProductModal();
    showToast('Produit ajouté au panier');
}

function addToCart(item) {
    // Check if item exists
    const existingIndex = state.cart.findIndex(
        i => i.name === item.name && i.size === item.size
    );

    if (existingIndex > -1) {
        state.cart[existingIndex].qty += 1;
    } else {
        state.cart.push(item);
    }

    saveCart();
    updateCartCount();
}

function removeFromCart(index) {
    state.cart.splice(index, 1);
    saveCart();
    updateCartCount();
    renderCart();
}

function updateCartItemQty(index, change) {
    // Support both qty and quantity properties
    if (state.cart[index].qty !== undefined) {
        state.cart[index].qty += change;
        if (state.cart[index].qty <= 0) {
            removeFromCart(index);
            return;
        }
    } else {
        state.cart[index].quantity = (state.cart[index].quantity || 1) + change;
        if (state.cart[index].quantity <= 0) {
            removeFromCart(index);
            return;
        }
    }

    saveCart();
    updateCartCount();
    renderCart();
}

function saveCart() {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state.cart));
}

function updateCartCount() {
    // Support both ID variants
    const countEl = document.getElementById('cartCount') || document.getElementById('cartBadge');
    if (countEl) {
        const total = state.cart.reduce((sum, item) => sum + (item.qty || item.quantity || 1), 0);
        countEl.textContent = total;
        countEl.style.display = total > 0 ? 'flex' : 'none';
    }
}

function renderCart() {
    // Support both ID variants
    const container = document.getElementById('cartItems') || document.getElementById('cartBody');
    const totalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn') || document.getElementById('cartCheckout');

    if (!container) return;

    if (state.cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                <p>Votre panier est vide</p>
                <button class="btn btn-primary" onclick="closeCart()">Continuer mes achats</button>
            </div>
        `;
        if (totalEl) totalEl.textContent = formatPrice(0);
        if (checkoutBtn) checkoutBtn.style.display = 'none';
        return;
    }

    container.innerHTML = state.cart.map((item, index) => {
        const qty = item.qty || item.quantity || 1;
        return `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <p class="cart-item-meta">Taille: ${item.size}</p>
                    <p class="cart-item-price">${formatPrice(item.price)}</p>
                    <div class="cart-item-qty">
                        <button class="qty-btn" onclick="updateCartItemQty(${index}, -1)">−</button>
                        <span>${qty}</span>
                        <button class="qty-btn" onclick="updateCartItemQty(${index}, 1)">+</button>
                    </div>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${index})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
    }).join('');

    // Update total
    const total = state.cart.reduce((sum, item) => sum + (item.price * (item.qty || item.quantity || 1)), 0);
    if (totalEl) totalEl.textContent = formatPrice(total);

    // Update checkout button with WhatsApp link
    if (checkoutBtn) {
        checkoutBtn.style.display = 'block';
        checkoutBtn.onclick = checkoutViaWhatsApp;
    }
}

function checkoutViaWhatsApp() {
    if (state.cart.length === 0) return;

    const total = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const items = state.cart.map(item =>
        `• ${item.name} (Taille: ${item.size}) x${item.qty} - ${formatPrice(item.price * item.qty)}`
    ).join('\n');

    const message = encodeURIComponent(
        `🛒 *Nouvelle commande FITFORCE*\n\n${items}\n\n*Total: ${formatPrice(total)}*\n\nMerci!`
    );

    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${message}`, '_blank');
}

// ============================================
// WhatsApp Direct
// ============================================
function openWhatsApp() {
    if (!state.currentProduct) return;

    const { name, price } = state.currentProduct;
    const sizeText = state.selectedSize ? ` (Taille: ${state.selectedSize})` : '';

    const message = encodeURIComponent(
        `Bonjour FITFORCE! 👋\n\nJe suis intéressé(e) par:\n*${name}*${sizeText}\nPrix: ${formatPrice(price)}\n\nMerci!`
    );

    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${message}`, '_blank');
}

// ============================================
// Slider
// ============================================
function initSlider() {
    const sliderContainer = document.getElementById('sneakersSlider');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');

    if (!sliderContainer) return;

    const slider = sliderContainer.querySelector('.slider-track');
    if (!slider) return;

    const scrollAmount = 260; // Card width + gap

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            slider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        });
    }

    // Update button states on scroll
    if (prevBtn && nextBtn) {
        slider.addEventListener('scroll', () => {
            prevBtn.style.opacity = slider.scrollLeft <= 0 ? '0.5' : '1';
            nextBtn.style.opacity = slider.scrollLeft >= slider.scrollWidth - slider.clientWidth - 10 ? '0.5' : '1';
        });
    }
}

// ============================================
// Scroll Animations
// ============================================
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.product-card, .category-card, .feature-card, .section-header');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animate-in');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Add animate-in styles
    const style = document.createElement('style');
    style.textContent = `
        .animate-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// Toast Notifications
// ============================================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    // Find the message element - could be span or #toastMessage
    const toastMessage = document.getElementById('toastMessage') || toast.querySelector('span');
    if (toastMessage) {
        toastMessage.textContent = message;
    }

    // Update icon color based on type
    const icon = toast.querySelector('i, svg');
    if (icon) {
        icon.style.color = type === 'error' ? '#ef4444' : '#22c55e';
    }

    toast.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// ============================================
// Utilities
// ============================================
function formatPrice(price) {
    return new Intl.NumberFormat('fr-FR').format(price) + ' ' + CONFIG.currency;
}

// ============================================
// Smooth Scroll
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;

        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const headerHeight = document.getElementById('header')?.offsetHeight || 0;
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });

            // Close mobile menu if open
            closeMobileMenu();
        }
    });
});

// ============================================
// Global functions for inline onclick handlers
// ============================================
window.selectThumbnail = selectThumbnail;
window.selectSize = selectSize;
window.removeFromCart = removeFromCart;
window.updateCartItemQty = updateCartItemQty;
window.closeCart = closeCart;
window.checkoutViaWhatsApp = checkoutViaWhatsApp;
