// Aura Cart and Checkout State Management

document.addEventListener('DOMContentLoaded', () => {
  initCart();
});

// Global state variables
let appliedDiscountRate = 0; // e.g. 0.1 for 10% off

function initCart() {
  // Navigation elements
  const btnCart = document.getElementById('btn-cart');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartDrawerBackdrop = document.getElementById('cart-drawer-backdrop');
  const cartDrawerClose = document.getElementById('cart-drawer-close');
  const cartDrawerCloseBtn = document.querySelector('.cart-drawer-close-btn');

  // Toggle Cart Drawer
  if (btnCart && cartDrawer && cartDrawerBackdrop) {
    btnCart.addEventListener('click', (e) => {
      // If we are on the cart page itself, allow default link navigation to index / products, 
      // do not show the slide drawer
      if (window.location.pathname.includes('cart.html')) {
        return;
      }
      e.preventDefault();
      openCartDrawer();
    });

    cartDrawerClose?.addEventListener('click', closeCartDrawer);
    cartDrawerCloseBtn?.addEventListener('click', closeCartDrawer);
    cartDrawerBackdrop?.addEventListener('click', closeCartDrawer);
  }

  // Handle Event Bus additions from other pages
  window.addEventListener('aura-add-to-cart', (e) => {
    const { productId, quantity, color, size } = e.detail;
    addToCart(productId, quantity, color, size);
    
    // Automatically slide drawer open for high-converting UX feedback
    if (!window.location.pathname.includes('cart.html')) {
      openCartDrawer();
    }
  });

  // Global document click delegate for Add-to-Cart and Wishlist buttons
  document.addEventListener('click', (e) => {
    // 1. Add to Cart triggers
    const cartBtn = e.target.closest('.btn-add-to-cart');
    if (cartBtn) {
      e.preventDefault();
      e.stopPropagation();
      const pId = parseInt(cartBtn.dataset.productId || cartBtn.dataset.id, 10);
      if (!isNaN(pId)) {
        addToCart(pId, 1, 'Standard', 'Standard');
        if (!window.location.pathname.includes('cart.html')) {
          openCartDrawer();
        }
      }
    }

    // 2. Wishlist toggles
    const wishlistBtn = e.target.closest('.btn-wishlist') || e.target.closest('.product-wishlist');
    if (wishlistBtn) {
      e.preventDefault();
      e.stopPropagation();
      wishlistBtn.classList.toggle('active');
    }
  });

  // Run initial state displays
  updateAllCartDisplays();
  initCartPage();
}

// --- Cart Drawer Open/Close Helper Methods ---
function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (drawer && backdrop) {
    drawer.classList.add('active');
    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock scrolling
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (drawer && backdrop) {
    drawer.classList.remove('active');
    backdrop.classList.remove('active');
    document.body.style.overflow = ''; // Unlock scrolling
  }
}

// --- LocalStorage State Management ---
function getCart() {
  const items = localStorage.getItem('aura_cart');
  return items ? JSON.parse(items) : [];
}

function saveCart(cart) {
  localStorage.setItem('aura_cart', JSON.stringify(cart));
  updateAllCartDisplays();
}

function addToCart(productId, quantity = 1, color = 'Standard', size = 'Standard') {
  const cart = getCart();
  const existingItem = cart.find(item => 
    item.id === productId && 
    item.color === color && 
    item.size === size
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    if (existingItem.quantity > 99) existingItem.quantity = 99; // Cap limit
  } else {
    cart.push({ id: productId, quantity, color, size });
  }

  saveCart(cart);
}

function updateCartQty(productId, color, size, quantity) {
  const cart = getCart();
  const target = cart.find(item => 
    item.id === productId && 
    item.color === color && 
    item.size === size
  );

  if (target) {
    target.quantity = parseInt(quantity, 10);
    if (target.quantity < 1) target.quantity = 1;
    if (target.quantity > 99) target.quantity = 99;
    saveCart(cart);
  }
}

function removeFromCart(productId, color, size) {
  const cart = getCart();
  const filtered = cart.filter(item => 
    !(item.id === productId && item.color === color && item.size === size)
  );
  saveCart(cart);
}

// --- Refresh Badge Counts and Drawer lists dynamically ---
function updateAllCartDisplays() {
  const cart = getCart();
  
  // 1. Navigation Header Badge Counter
  const badgeCounts = document.querySelectorAll('.nav-action-btn .badge-count');
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  badgeCounts.forEach(badge => {
    badge.textContent = totalQty;
    // Show/Hide badge depending on counts
    if (totalQty > 0) {
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  });

  // 2. Cart Drawer display list
  const drawerCount = document.getElementById('cart-drawer-count');
  const drawerEmpty = document.getElementById('cart-drawer-empty');
  const drawerItems = document.getElementById('cart-drawer-items');
  const drawerFooter = document.getElementById('cart-drawer-footer');
  const drawerSubtotal = document.getElementById('cart-drawer-subtotal');

  if (drawerCount) drawerCount.textContent = totalQty;

  if (cart.length === 0) {
    if (drawerEmpty) drawerEmpty.style.display = 'flex';
    if (drawerItems) drawerItems.innerHTML = '';
    if (drawerFooter) drawerFooter.style.display = 'none';
  } else {
    if (drawerEmpty) drawerEmpty.style.display = 'none';
    if (drawerFooter) drawerFooter.style.display = 'block';
    
    if (drawerItems) {
      drawerItems.innerHTML = '';
      let subtotal = 0;

      cart.forEach(item => {
        const product = PRODUCTS_DATA.find(p => p.id === item.id);
        if (!product) return;

        const totalItemPrice = product.price * item.quantity;
        subtotal += totalItemPrice;

        const itemNode = document.createElement('div');
        itemNode.className = 'cart-drawer-item';
        itemNode.innerHTML = `
          <img src="${product.image}" alt="${product.name}" class="cart-drawer-item-img">
          <div class="cart-drawer-item-info">
            <h3 class="cart-drawer-item-name">
              <a href="product.html?id=${product.id}">${product.name}</a>
            </h3>
            <span class="cart-drawer-item-meta">${item.color} / ${item.size}</span>
            <div class="cart-drawer-item-actions">
              <span class="cart-drawer-item-qty">Qty: ${item.quantity}</span>
              <button class="cart-drawer-item-remove" data-id="${item.id}" data-color="${item.color}" data-size="${item.size}">
                Remove
              </button>
            </div>
          </div>
          <span class="cart-drawer-item-price">$${totalItemPrice.toFixed(2)}</span>
        `;

        drawerItems.appendChild(itemNode);
      });

      if (drawerSubtotal) drawerSubtotal.textContent = `$${subtotal.toFixed(2)}`;

      // Attach Drawer Remove Listeners
      drawerItems.querySelectorAll('.cart-drawer-item-remove').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = parseInt(btn.dataset.id, 10);
          const color = btn.dataset.color;
          const size = btn.dataset.size;
          removeFromCart(id, color, size);
        });
      });
    }
  }

  // Refresh cart page calculations if active
  if (window.location.pathname.includes('cart.html')) {
    updateCartPageList();
  }
}

// --- Cart Page Specific Initializations ---
function initCartPage() {
  const cartLayout = document.getElementById('cart-layout');
  if (!cartLayout) return; // Verify we are on cart.html

  // 1. Promo Code submissions
  const btnApplyPromo = document.getElementById('btn-apply-promo');
  const promoInput = document.getElementById('promo-input');
  const promoMessage = document.getElementById('promo-message');

  btnApplyPromo?.addEventListener('click', () => {
    const promo = promoInput.value.trim().toUpperCase();
    promoMessage.className = 'promo-message';
    
    if (promo === 'AURA10') {
      appliedDiscountRate = 0.10; // 10% off
      promoMessage.textContent = 'Coupon AURA10 applied! 10% off subtotal.';
      promoMessage.classList.add('success');
    } else if (promo === '') {
      appliedDiscountRate = 0;
      promoMessage.textContent = 'Please enter a promo code.';
      promoMessage.classList.add('error');
    } else {
      appliedDiscountRate = 0;
      promoMessage.textContent = 'Invalid promo code.';
      promoMessage.classList.add('error');
    }

    updateCartPageList();
  });

  // 2. Checkout Modal Actions
  const btnCheckout = document.getElementById('btn-checkout');
  const modalBackdrop = document.getElementById('checkout-modal-backdrop');
  const modal = document.getElementById('checkout-modal');
  const btnModalClose = document.getElementById('btn-modal-close');

  btnCheckout?.addEventListener('click', () => {
    const cart = getCart();
    if (cart.length === 0) return;

    // Show dynamic success checkout modal
    modalBackdrop?.classList.add('active');
    modal?.classList.add('active');
  });

  // Close modal and clear cart to simulate successful transactions
  const completeCheckoutFlow = () => {
    modalBackdrop?.classList.remove('active');
    modal?.classList.remove('active');
    
    // Clear state
    localStorage.removeItem('aura_cart');
    appliedDiscountRate = 0;
    if (promoInput) promoInput.value = '';
    if (promoMessage) promoMessage.textContent = '';
    
    updateAllCartDisplays();
    // Redirect to index home
    window.location.href = 'index.html';
  };

  btnModalClose?.addEventListener('click', completeCheckoutFlow);
  modalBackdrop?.addEventListener('click', completeCheckoutFlow);
}

// --- Cart Page Dynamic Item Renderer ---
function updateCartPageList() {
  const listContainer = document.getElementById('cart-items-list');
  const emptyState = document.getElementById('cart-empty-state');
  const summaryCard = document.getElementById('cart-summary-card');

  if (!listContainer) return;

  const cart = getCart();

  if (cart.length === 0) {
    emptyState.style.display = 'block';
    listContainer.innerHTML = '';
    if (summaryCard) summaryCard.style.display = 'none';
    
    // Subtotals reset
    setSummaryValues(0, 0, 0, 0);
    return;
  }

  emptyState.style.display = 'none';
  if (summaryCard) summaryCard.style.display = 'block';
  listContainer.innerHTML = '';

  let subtotal = 0;

  cart.forEach(item => {
    const product = PRODUCTS_DATA.find(p => p.id === item.id);
    if (!product) return;

    const itemTotal = product.price * item.quantity;
    subtotal += itemTotal;

    const row = document.createElement('article');
    row.className = 'cart-item-row';
    row.innerHTML = `
      <div class="cart-item-product">
        <img src="${product.image}" alt="${product.name}" class="cart-item-img">
        <div class="cart-item-info">
          <h3 class="cart-item-name">
            <a href="product.html?id=${product.id}">${product.name}</a>
          </h3>
          <span class="cart-item-meta">${item.color} / ${item.size}</span>
          <span class="cart-item-price">$${product.price.toFixed(2)}</span>
        </div>
      </div>

      <div class="cart-item-actions-cell">
        <!-- Quantity Selector controls -->
        <div class="cart-item-qty-selector flex items-center">
          <button class="cart-item-qty-btn qty-minus" data-id="${item.id}" data-color="${item.color}" data-size="${item.size}">−</button>
          <input type="number" class="cart-item-qty-input" value="${item.quantity}" readonly aria-label="Product Quantity">
          <button class="cart-item-qty-btn qty-plus" data-id="${item.id}" data-color="${item.color}" data-size="${item.size}">+</button>
        </div>

        <div class="cart-item-total-cell">$${itemTotal.toFixed(2)}</div>
        
        <button class="cart-item-remove-btn" aria-label="Remove item" data-id="${item.id}" data-color="${item.color}" data-size="${item.size}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
    `;

    listContainer.appendChild(row);
  });

  // Calculate final totals
  const discountAmount = subtotal * appliedDiscountRate;
  const discountedSubtotal = subtotal - discountAmount;
  
  // Shipping: free on orders over $200, otherwise $15 flat
  const shippingCost = discountedSubtotal > 200 || discountedSubtotal === 0 ? 0 : 15.00;
  
  // Estimated Tax: 8%
  const estimatedTax = discountedSubtotal * 0.08;
  const finalTotal = discountedSubtotal + shippingCost + estimatedTax;

  setSummaryValues(discountedSubtotal, shippingCost, estimatedTax, finalTotal);
  attachCartPageListeners(listContainer);
}

// --- Set pricing values helper ---
function setSummaryValues(subtotal, shipping, tax, total) {
  const subtotalEl = document.getElementById('cart-subtotal');
  const shippingEl = document.getElementById('cart-shipping');
  const taxEl = document.getElementById('cart-tax');
  const totalEl = document.getElementById('cart-total');

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (shippingEl) {
    shippingEl.textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
    if (shipping === 0) shippingEl.style.color = '#10B981'; // Green for Free
    else shippingEl.style.color = '';
  }
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// --- Bind quantity adjustment click listeners for Cart page items ---
function attachCartPageListeners(container) {
  // Quantity Minus clicks
  container.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id, 10);
      const color = btn.dataset.color;
      const size = btn.dataset.size;
      const cart = getCart();
      const item = cart.find(i => i.id === id && i.color === color && i.size === size);
      
      if (item && item.quantity > 1) {
        updateCartQty(id, color, size, item.quantity - 1);
      }
    });
  });

  // Quantity Plus clicks
  container.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id, 10);
      const color = btn.dataset.color;
      const size = btn.dataset.size;
      const cart = getCart();
      const item = cart.find(i => i.id === id && i.color === color && i.size === size);

      if (item && item.quantity < 99) {
        updateCartQty(id, color, size, item.quantity + 1);
      }
    });
  });

  // Remove buttons
  container.querySelectorAll('.cart-item-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id, 10);
      const color = btn.dataset.color;
      const size = btn.dataset.size;
      removeFromCart(id, color, size);
    });
  });
}
