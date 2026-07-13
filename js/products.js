// Aura Shop Catalog Page Interactions
document.addEventListener('DOMContentLoaded', () => {
  initShop();
  initProductDetail();
});

function initShop() {
  // DOM Elements
  const productsGrid = document.getElementById('shop-products-grid');
  const paginationEl = document.getElementById('shop-pagination');
  const countDisplay = document.getElementById('count-display');
  const sortSelect = document.getElementById('shop-sort');
  const priceRange = document.getElementById('price-range');
  const priceDisplay = document.getElementById('price-display');
  const clearFiltersBtn = document.getElementById('btn-clear-filters');
  const categoryContainer = document.getElementById('category-filter-options');
  const checkboxes = categoryContainer ? categoryContainer.querySelectorAll('input[type="checkbox"]') : [];
  const emptyState = document.getElementById('shop-empty-state');
  
  // Mobile Filter Drawer Elements
  const mobileFilterTrigger = document.getElementById('mobile-filter-trigger');
  const sidebar = document.getElementById('shop-sidebar');
  const sidebarClose = document.getElementById('sidebar-close');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');

  if (!productsGrid) return; // Verify we are on products.html

  // State Management
  let currentPage = 1;
  const itemsPerPage = 6;
  let activeFilters = {
    categories: [],
    maxPrice: 500
  };
  let activeSort = 'popularity';
  let badgeFilter = null; // Reads 'sale', 'new', 'featured' from query params
  let searchQuery = null;  // Reads search keywords

  // --- Parse URL Parameters ---
  const parseQueryParams = () => {
    const urlParams = new URLSearchParams(window.location.search);
    
    // 1. Search Query
    if (urlParams.has('search')) {
      searchQuery = urlParams.get('search').trim().toLowerCase();
      // If search query is present, visually display it in the header
      const shopHeaderDesc = document.querySelector('.shop-header p');
      if (shopHeaderDesc) {
        shopHeaderDesc.innerHTML = `Showing results for "<span class="fw-semibold text-primary">${urlParams.get('search')}</span>"`;
      }
    }

    // 2. Pre-filter by badge
    if (urlParams.has('filter')) {
      badgeFilter = urlParams.get('filter').toLowerCase();
      const shopHeaderTitle = document.querySelector('.shop-header h1');
      if (shopHeaderTitle) {
        if (badgeFilter === 'sale') shopHeaderTitle.textContent = 'Special Offers';
        if (badgeFilter === 'new') shopHeaderTitle.textContent = 'New Arrivals';
        if (badgeFilter === 'featured') shopHeaderTitle.textContent = 'Trending & Popular';
      }
    }

    // 3. Pre-filter by category checkbox
    if (urlParams.has('category')) {
      const categoryParam = urlParams.get('category').toLowerCase();
      checkboxes.forEach(box => {
        if (box.value === categoryParam) {
          box.checked = true;
          activeFilters.categories.push(categoryParam);
        }
      });
    }
  };

  // --- Mobile Drawer Toggles ---
  const openSidebar = () => {
    sidebar?.classList.add('active');
    sidebarBackdrop?.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeSidebar = () => {
    sidebar?.classList.remove('active');
    sidebarBackdrop?.classList.remove('active');
    document.body.style.overflow = '';
  };

  mobileFilterTrigger?.addEventListener('click', openSidebar);
  sidebarClose?.addEventListener('click', closeSidebar);
  sidebarBackdrop?.addEventListener('click', closeSidebar);

  // --- Core Filter & Sort Processing ---
  const getProcessedProducts = () => {
    let list = [...PRODUCTS_DATA];

    // 1. Apply Search Query
    if (searchQuery) {
      list = list.filter(p => 
        p.name.toLowerCase().includes(searchQuery) || 
        p.brand.toLowerCase().includes(searchQuery) ||
        p.description.toLowerCase().includes(searchQuery)
      );
    }

    // 2. Apply Special Badge Filters
    if (badgeFilter) {
      if (badgeFilter === 'sale') {
        list = list.filter(p => p.badge?.toLowerCase() === 'sale' || p.originalPrice > 0);
      } else if (badgeFilter === 'new') {
        list = list.filter(p => p.badge?.toLowerCase() === 'new');
      } else if (badgeFilter === 'featured') {
        list = list.filter(p => p.badge?.toLowerCase() === 'trending' || p.badge?.toLowerCase() === 'popular');
      }
    }

    // 3. Apply Categories
    if (activeFilters.categories.length > 0) {
      list = list.filter(p => activeFilters.categories.includes(p.category));
    }

    // 4. Apply Price Threshold
    list = list.filter(p => p.price <= activeFilters.maxPrice);

    // 5. Apply Sorting
    if (activeSort === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (activeSort === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (activeSort === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      // 'popularity': Default order matching mock array order + review count
      list.sort((a, b) => b.reviews - a.reviews);
    }

    return list;
  };

  // --- Render Product Cards ---
  const renderProducts = (products) => {
    productsGrid.innerHTML = '';

    if (products.length === 0) {
      emptyState.style.display = 'block';
      paginationEl.style.display = 'none';
      countDisplay.textContent = '0';
      return;
    }

    emptyState.style.display = 'none';
    paginationEl.style.display = 'flex';
    countDisplay.textContent = products.length;

    // Paginate items
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedItems = products.slice(startIndex, endIndex);

    paginatedItems.forEach(product => {
      // Generate stars markup
      let starsHTML = '';
      const fullStars = Math.floor(product.rating);
      for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
          starsHTML += '<span class="star filled">★</span>';
        } else {
          starsHTML += '<span class="star">★</span>';
        }
      }

      // Discount tag calculations
      let badgeHTML = '';
      if (product.badge) {
        let badgeClass = 'badge-primary';
        if (product.badge === 'Sale') badgeClass = 'badge-accent';
        if (product.badge === 'New') badgeClass = 'badge-success';
        badgeHTML = `<span class="badge ${badgeClass} product-badge">${product.badge}</span>`;
      }

      const originalPriceHTML = product.originalPrice 
        ? `<span class="product-price-original">$${product.originalPrice.toFixed(2)}</span>` 
        : '';

      const card = document.createElement('article');
      card.className = 'product-card animate-on-scroll';
      card.innerHTML = `
        <div class="product-media-wrapper">
          ${badgeHTML}
          <img src="${product.image}" alt="${product.name}" class="product-image">
          <button class="product-wishlist" aria-label="Add to wishlist" data-product-id="${product.id}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          <a href="product.html?id=${product.id}" class="btn btn-outline btn-quick-view">Quick View</a>
        </div>
        <div class="product-details">
          <span class="product-brand">${product.brand}</span>
          <h3 class="product-title">
            <a href="product.html?id=${product.id}">${product.name}</a>
          </h3>
          <div class="product-rating">
            <div class="stars">${starsHTML}</div>
            <span class="reviews-count">(${product.reviews})</span>
          </div>
          <div class="product-price-row">
            <div class="product-price-block">
              <span class="product-price">$${product.price.toFixed(2)}</span>
              ${originalPriceHTML}
            </div>
            <button class="btn btn-primary btn-add-to-cart" aria-label="Add to Cart" data-product-id="${product.id}">
              Add
            </button>
          </div>
        </div>
      `;

      productsGrid.appendChild(card);
    });

    // Attach card action listeners
    attachCardListeners();
  };

  // --- Render Pagination ---
  const renderPagination = (totalItems) => {
    paginationEl.innerHTML = '';
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return;

    // Previous Button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn';
    prevBtn.innerHTML = '‹';
    prevBtn.disabled = currentPage === 1;
    prevBtn.ariaLabel = 'Previous page';
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        updateShopView();
      }
    });
    paginationEl.appendChild(prevBtn);

    // Number Buttons
    for (let i = 1; i <= totalPages; i++) {
      const pageBtn = document.createElement('button');
      pageBtn.className = `page-btn ${currentPage === i ? 'active' : ''}`;
      pageBtn.textContent = i;
      pageBtn.ariaLabel = `Page ${i}`;
      pageBtn.addEventListener('click', () => {
        currentPage = i;
        updateShopView();
      });
      paginationEl.appendChild(pageBtn);
    }

    // Next Button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn';
    nextBtn.innerHTML = '›';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.ariaLabel = 'Next page';
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage++;
        updateShopView();
      }
    });
    paginationEl.appendChild(nextBtn);
  };

  // --- Sync State and Re-render ---
  const updateShopView = () => {
    const filtered = getProcessedProducts();
    renderProducts(filtered);
    renderPagination(filtered.length);
    
    // Smooth scroll back to shop header top when switching views/pages
    const shopHeader = document.querySelector('.shop-header');
    if (shopHeader && window.scrollY > shopHeader.offsetTop) {
      window.scrollTo({
        top: shopHeader.offsetTop - 100,
        behavior: 'smooth'
      });
    }
  };

  // --- Attach Wishlist & Cart Click Listeners ---
  const attachCardListeners = () => {
    // 1. Wishlist Toggles
    productsGrid.querySelectorAll('.product-wishlist').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        btn.classList.toggle('active');
      });
    });

    // 2. Add To Cart triggers
    productsGrid.querySelectorAll('.btn-add-to-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pId = parseInt(btn.dataset.productId, 10);
        
        // Dispatch custom event to trigger Cart Drawer additions in main/cart systems
        const cartEvent = new CustomEvent('aura-add-to-cart', {
          detail: { productId: pId, quantity: 1 }
        });
        window.dispatchEvent(cartEvent);
      });
    });
  };

  // --- Filter Interaction Listeners ---
  
  // Category Checkboxes
  checkboxes.forEach(box => {
    box.addEventListener('change', () => {
      const val = box.value;
      if (box.checked) {
        activeFilters.categories.push(val);
      } else {
        activeFilters.categories = activeFilters.categories.filter(c => c !== val);
      }
      currentPage = 1;
      updateShopView();
    });
  });

  // Price Range slider
  if (priceRange) {
    priceRange.addEventListener('input', () => {
      const val = parseFloat(priceRange.value);
      priceDisplay.textContent = `Max: $${val}`;
      activeFilters.maxPrice = val;
      currentPage = 1;
      updateShopView();
    });
  }

  // Sort dropdown Selection
  sortSelect?.addEventListener('change', () => {
    activeSort = sortSelect.value;
    currentPage = 1;
    updateShopView();
  });

  // Clear Filters Button click
  clearFiltersBtn?.addEventListener('click', () => {
    // Reset Checkboxes
    checkboxes.forEach(box => box.checked = false);
    activeFilters.categories = [];

    // Reset Price
    if (priceRange) {
      priceRange.value = 500;
      priceDisplay.textContent = 'Max: $500';
      activeFilters.maxPrice = 500;
    }

    // Reset parameters
    currentPage = 1;
    badgeFilter = null;
    searchQuery = null;
    
    // Clear URL parameters to reflect resets
    window.history.replaceState({}, document.title, window.location.pathname);
    
    // Restore default header
    const shopHeaderTitle = document.querySelector('.shop-header h1');
    const shopHeaderDesc = document.querySelector('.shop-header p');
    if (shopHeaderTitle) shopHeaderTitle.textContent = 'Our Collection';
    if (shopHeaderDesc) shopHeaderDesc.textContent = 'Filter and sort through premium design-forward products.';

    closeSidebar();
    updateShopView();
  });

  // Run initializations
  parseQueryParams();
  updateShopView();
}

function initProductDetail() {
  const container = document.getElementById('product-detail-container');
  const errorContainer = document.getElementById('product-error-container');

  if (!container || !errorContainer) return; // Verify we are on product.html

  // 1. Parse Product ID
  const urlParams = new URLSearchParams(window.location.search);
  let pId = parseInt(urlParams.get('id'), 10);
  
  // Default fallback if no valid ID provided
  if (isNaN(pId)) {
    pId = 1; 
  }

  // 2. Fetch Product Data
  const product = PRODUCTS_DATA.find(p => p.id === pId);

  if (!product) {
    container.style.display = 'none';
    errorContainer.style.display = 'block';
    return;
  }

  // Show container
  container.style.display = 'block';
  errorContainer.style.display = 'none';

  // 3. Inject Text Metadata
  const breadcrumbCurrent = document.getElementById('breadcrumb-current');
  const brandEl = document.getElementById('detail-brand');
  const titleEl = document.getElementById('detail-title');
  const descriptionEl = document.getElementById('detail-description');
  const priceEl = document.getElementById('detail-price');
  const priceOriginalEl = document.getElementById('detail-price-original');
  const discountBadgeEl = document.getElementById('detail-discount-badge');
  const reviewsCountEl = document.getElementById('detail-reviews-count');
  const starsEl = document.getElementById('detail-stars');
  const specsTableBody = document.querySelector('#detail-specs-table tbody');

  if (breadcrumbCurrent) breadcrumbCurrent.textContent = product.name;
  if (brandEl) brandEl.textContent = product.brand;
  if (titleEl) titleEl.textContent = product.name;
  if (descriptionEl) descriptionEl.textContent = product.description;
  if (priceEl) priceEl.textContent = `$${product.price.toFixed(2)}`;

  // Discount Pricing Tags
  if (product.originalPrice) {
    if (priceOriginalEl) {
      priceOriginalEl.textContent = `$${product.originalPrice.toFixed(2)}`;
      priceOriginalEl.style.display = 'inline';
    }
    if (discountBadgeEl) {
      discountBadgeEl.textContent = product.badge || 'Sale';
      discountBadgeEl.style.display = 'inline';
    }
  } else {
    if (priceOriginalEl) priceOriginalEl.style.display = 'none';
    if (discountBadgeEl) discountBadgeEl.style.display = 'none';
  }

  // Stars Builder
  if (starsEl) {
    let starsHTML = '';
    const fullStars = Math.floor(product.rating);
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        starsHTML += '<span class="star filled">★</span>';
      } else {
        starsHTML += '<span class="star">★</span>';
      }
    }
    starsEl.innerHTML = starsHTML;
  }
  if (reviewsCountEl) reviewsCountEl.textContent = `(${product.reviews} reviews)`;

  // Specifications Table Rows
  if (specsTableBody) {
    specsTableBody.innerHTML = '';
    Object.entries(product.specifications || {}).forEach(([key, val]) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${key}</td>
        <td>${val}</td>
      `;
      specsTableBody.appendChild(row);
    });
  }

  // 4. Image Gallery Setup
  const mainImg = document.getElementById('main-product-image');
  const thumbnailsContainer = document.getElementById('gallery-thumbnails');

  if (mainImg) mainImg.src = product.image;

  if (thumbnailsContainer) {
    thumbnailsContainer.innerHTML = '';
    
    // Generate 3 unique visual gallery items using Unsplash sat/hue manipulations
    const galleryItems = [
      product.image,
      product.image + '&sat=-30',
      product.image + '&sat=-60&hue=15'
    ];

    galleryItems.forEach((imgSrc, idx) => {
      const btn = document.createElement('button');
      btn.className = `thumb-btn ${idx === 0 ? 'active' : ''}`;
      btn.type = 'button';
      btn.ariaLabel = `View thumbnail image ${idx + 1}`;
      btn.innerHTML = `<img src="${imgSrc}" alt="${product.name} detail view ${idx + 1}">`;
      
      btn.addEventListener('click', () => {
        // Remove active class from all other thumbnails
        thumbnailsContainer.querySelectorAll('.thumb-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (mainImg) mainImg.src = imgSrc;
      });

      thumbnailsContainer.appendChild(btn);
    });
  }

  // 5. Options Selectors (Radio inputs listeners)
  const colorLabels = document.querySelectorAll('#color-options-container .color-option-btn');
  const selectedColorSpan = document.getElementById('selected-color');
  
  colorLabels.forEach(label => {
    const input = label.querySelector('input');
    input?.addEventListener('change', () => {
      // Clear active style and apply to selected
      colorLabels.forEach(l => l.classList.remove('active'));
      label.classList.add('active');
      if (selectedColorSpan) selectedColorSpan.textContent = input.value;
    });
  });

  const sizeLabels = document.querySelectorAll('#size-options-container .size-option-btn');
  const selectedSizeSpan = document.getElementById('selected-size');

  sizeLabels.forEach(label => {
    const input = label.querySelector('input');
    input?.addEventListener('change', () => {
      // Clear active style and apply to selected
      sizeLabels.forEach(l => l.classList.remove('active'));
      label.classList.add('active');
      if (selectedSizeSpan) selectedSizeSpan.textContent = input.value;
    });
  });

  // 6. Quantity +/- Logic
  const qtyInput = document.getElementById('qty-input');
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');

  qtyMinus?.addEventListener('click', () => {
    let currentQty = parseInt(qtyInput.value, 10);
    if (currentQty > 1) {
      qtyInput.value = currentQty - 1;
    }
  });

  qtyPlus?.addEventListener('click', () => {
    let currentQty = parseInt(qtyInput.value, 10);
    if (currentQty < 99) {
      qtyInput.value = currentQty + 1;
    }
  });

  // 7. Wishlist Heart Toggle
  const wishlistBtn = document.getElementById('detail-wishlist');
  wishlistBtn?.addEventListener('click', () => {
    wishlistBtn.classList.toggle('active');
  });

  // 8. Add to Cart form submission
  const optionsForm = document.getElementById('product-options-form');
  optionsForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const qty = parseInt(qtyInput?.value || '1', 10);
    const color = optionsForm.querySelector('input[name="color"]:checked')?.value || 'Standard';
    const size = optionsForm.querySelector('input[name="size"]:checked')?.value || 'Standard';

    // Dispatch custom event to sync with cart systems
    const cartEvent = new CustomEvent('aura-add-to-cart', {
      detail: {
        productId: product.id,
        quantity: qty,
        color: color,
        size: size
      }
    });
    window.dispatchEvent(cartEvent);

    // Dynamic Visual Feedback (temporary button indicator transition)
    const submitBtn = document.getElementById('btn-add-to-cart-detail');
    if (submitBtn) {
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Added to Cart!';
      submitBtn.style.backgroundColor = '#10B981'; // Green
      submitBtn.style.borderColor = '#10B981';
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.backgroundColor = '';
        submitBtn.style.borderColor = '';
        submitBtn.disabled = false;
      }, 2000);
    }
  });
}

