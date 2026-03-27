// Scroll functionality to hide/show Layer 2
document.addEventListener("DOMContentLoaded", () => {
    // Initialize Cart and Search
    updateCartCount();
    initAddToCartButtons();
    renderCart();
    initSearch();
    const layer2 = document.getElementById("layer2");

    if (layer2) {
        let lastScrollTop = 0;

        window.addEventListener("scroll", () => {
            let scrollTop = window.pageYOffset || document.documentElement.scrollTop;

            // If scrolled down more than 50px, hide Layer 2
            if (scrollTop > 50) {
                layer2.classList.add("hidden");
            } else {
                layer2.classList.remove("hidden");
            }

            lastScrollTop = scrollTop;
        });
    }

    // Location Dropdown Toggle
    const locationBtn = document.getElementById("locationBtn");
    const locationMenu = document.getElementById("locationMenu");

    if (locationBtn && locationMenu) {
        locationBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            locationMenu.classList.toggle("active");
        });

        // Close menu when clicking outside
        document.addEventListener("click", (e) => {
            if (!locationMenu.contains(e.target) && !locationBtn.contains(e.target)) {
                locationMenu.classList.remove("active");
            }
        });

        // Prevent click inside menu from closing it
        locationMenu.addEventListener("click", (e) => {
            e.stopPropagation();
        });
    }
});

// Location Menu Actions
function updateLocationText(text) {
    const locationText = document.getElementById("locationText");
    if (locationText) {
        locationText.innerText = text;
    }
    const locationMenu = document.getElementById("locationMenu");
    if (locationMenu) {
        locationMenu.classList.remove("active");
    }
}

function detectLocation() {
    updateLocationText("Detecting...");

    // Simulate detecting location with sensor/API
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // Success: Mock transforming lat/long to a nice city name
                setTimeout(() => {
                    updateLocationText("New York, NY (Auto)");
                }, 800);
            },
            (error) => {
                // Error fallback
                setTimeout(() => {
                    updateLocationText("San Francisco, CA");
                    alert("Location access denied. Using fallback location.");
                }, 500);
            }
        );
    } else {
        updateLocationText("Location not supported");
    }
}

function setPinCode() {
    const pin = document.getElementById("pinCode").value;
    if (pin && pin.length >= 4) {
        updateLocationText("PIN: " + pin);
        document.getElementById("pinCode").value = "";
    } else {
        alert("Please enter a valid PIN code.");
    }
}

function setManualAddress() {
    const address = document.getElementById("manualAddress").value;
    if (address && address.trim().length > 0) {
        // Truncate if too long
        let displayText = address.length > 15 ? address.substring(0, 15) + "..." : address;
        updateLocationText(displayText);
        document.getElementById("manualAddress").value = "";
    } else {
        alert("Please enter an address.");
    }
}

// --- Cart State Management ---
let cart = JSON.parse(localStorage.getItem('nexshop_cart')) || [];

function saveCart() {
    localStorage.setItem('nexshop_cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElements.forEach(el => {
        el.innerText = totalItems;
    });
}

// Add to Cart Functionality
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();

    // Smooth visual feedback
    alert(`Added ${product.title} to your cart!`);
}

// Attach event listeners to all Add to Cart buttons
function initAddToCartButtons() {
    const buttons = document.querySelectorAll('.add-to-cart-btn');
    buttons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const title = card.querySelector('.product-title').innerText;
            const priceText = card.querySelector('.product-price').innerText;
            const price = parseFloat(priceText.replace('$', '').replace(',', ''));
            const img = card.querySelector('.product-img').src;
            const category = card.querySelector('.product-category').innerText;

            // Generate a simple ID from title
            const id = title.toLowerCase().replace(/[^a-z0-9]/g, '-');

            addToCart({ id, title, price, img, category });
        });
    });
}

// Cart Page Functionality
function renderCart() {
    const container = document.getElementById('cartItemsContainer');
    if (!container) return; // Not on the cart page

    if (cart.length === 0) {
        container.innerHTML = `<div style="text-align: center; padding: 4rem 1rem; color: var(--gray);">
            <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 1rem; color: #d1d5db;"></i>
            <h3>Your cart is empty.</h3>
            <p style="margin-bottom: 2rem;">Looks like you haven't added anything yet.</p>
            <a href="index.html" class="checkout-btn" style="display:inline-block; width: auto; padding: 0.8rem 2rem; text-decoration: none;">Explore Products</a>
        </div>`;
        updateOrderSummary();
        return;
    }

    container.innerHTML = '';
    cart.forEach((item) => {
        const itemHtml = `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.title}" class="cart-item-img">
                <div class="cart-item-info">
                    <h3 class="cart-item-title">${item.title}</h3>
                    <div class="cart-item-category">${item.category}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-actions">
                    <div class="qty-control">
                        <button onclick="updateQuantity('${item.id}', -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart('${item.id}')"><i class="fas fa-trash"></i> Remove</button>
                </div>
            </div>
        `;
        container.innerHTML += itemHtml;
    });

    updateOrderSummary();
}

function updateQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            renderCart();
        }
    }
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
}

function updateOrderSummary() {
    const subtotalEl = document.getElementById('summarySubtotal');
    const shippingEl = document.getElementById('summaryShipping');
    const taxEl = document.getElementById('summaryTax');
    const totalEl = document.getElementById('summaryTotal');
    const itemCountEl = document.getElementById('summaryItemCount');

    if (!subtotalEl) return;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 12.50 : 0;
    const tax = subtotal * 0.08; // 8% tax limit for example
    const total = subtotal + shipping + tax;
    const itemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    subtotalEl.innerText = `$${subtotal.toFixed(2)}`;
    shippingEl.innerText = subtotal > 0 ? `$${shipping.toFixed(2)}` : '$0.00';
    taxEl.innerText = `$${tax.toFixed(2)}`;
    totalEl.innerText = `$${total.toFixed(2)}`;
    if (itemCountEl) itemCountEl.innerText = `(${itemsCount} items)`;

    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn && checkoutBtn.tagName === 'BUTTON') {
        if (cart.length === 0) {
            checkoutBtn.disabled = true;
            checkoutBtn.style.opacity = '0.5';
            checkoutBtn.style.cursor = 'not-allowed';
        } else {
            checkoutBtn.disabled = false;
            checkoutBtn.style.opacity = '1';
            checkoutBtn.style.cursor = 'pointer';
        }
    }
}

// --- Search Functionality ---
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        const productCards = document.querySelectorAll('.product-card');

        productCards.forEach(card => {
            const title = card.querySelector('.product-title').innerText.toLowerCase();
            const category = card.querySelector('.product-category').innerText.toLowerCase();

            if (title.includes(query) || category.includes(query)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });

        // Hide sections title if all cards inside it are hidden
        const sections = document.querySelectorAll('.category-section, .recommendations');
        sections.forEach(section => {
            const cards = section.querySelectorAll('.product-card');
            let hasVisibleCard = false;
            cards.forEach(card => {
                if (card.style.display !== 'none') {
                    hasVisibleCard = true;
                }
            });
            section.style.display = hasVisibleCard ? 'block' : 'none';
        });
    });

    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent form submission which unneeded
        });
    }
}
