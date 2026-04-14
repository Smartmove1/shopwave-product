/**
 * app.js
 * Main application controller.
 * Initializes each page based on the current URL.
 */

// ─── Determine current page ───────────────────────────────────────────────────
const getCurrentPage = () => {
  const path = window.location.pathname.split("/").pop() || "index.html";
  return path;
};

// ─── Helper: get URL params ───────────────────────────────────────────────────
const getURLParam = (name) => {
  return new URLSearchParams(window.location.search).get(name);
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     HOMEPAGE (index.html)
// ─── ─────────────────────────────────────────────────────────────────────────
const initHomePage = () => {
  renderHeroSlider();
  renderCategoryCards();
  renderFeaturedProducts();
  renderTopSellers();
  renderLastViewed();
  initNewsletterForm();
};

const heroSlides = [
  {
    title: "Shop Computers & Accessories",
    subtitle: "Laptops, desktops, monitors, tablets — all in one place.",
    cta: "Shop Electronics",
    category: "Electronics",
    bg: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
  },
  {
    title: "Fashion for Every Season",
    subtitle: "Discover the latest trends in clothing, shoes & accessories.",
    cta: "Shop Fashion",
    category: "Clothes",
    bg: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400",
  },
  {
    title: "Beauty & Self-Care Essentials",
    subtitle: "Premium skincare, makeup, and wellness products.",
    cta: "Shop Beauty",
    category: "Beauty",
    bg: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400",
  },
];

let currentSlide = 0;

const renderHeroSlider = () => {
  const sliderEl = document.getElementById("heroSlider");
  const dotsEl = document.getElementById("heroDots");
  if (!sliderEl) return;

  const renderSlide = (index) => {
    const slide = heroSlides[index];
    sliderEl.style.background = slide.bg;
    sliderEl.innerHTML = `
      <div class="hero-content">
        <h1 class="hero-title">${slide.title}</h1>
        <p class="hero-subtitle">${slide.subtitle}</p>
        <button class="btn btn-primary hero-cta" onclick="goToCategory('${slide.category}')">${slide.cta}</button>
      </div>
      <div class="hero-image">
        <img src="${slide.image}" alt="${slide.title}" loading="eager" onerror="this.style.display='none'">
      </div>
    `;
  };

  const renderDots = () => {
    if (!dotsEl) return;
    dotsEl.innerHTML = heroSlides
      .map((_, i) => `<button class="hero-dot ${i === currentSlide ? "active" : ""}" onclick="goToSlide(${i})"></button>`)
      .join("");
  };

  window.goToSlide = (index) => {
    currentSlide = index;
    renderSlide(index);
    renderDots();
  };

  renderSlide(0);
  renderDots();

  // Auto-advance slides
  setInterval(() => {
    currentSlide = (currentSlide + 1) % heroSlides.length;
    renderSlide(currentSlide);
    renderDots();
  }, 5000);

  // Arrow buttons
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  if (prevBtn) prevBtn.addEventListener("click", () => goToSlide((currentSlide - 1 + heroSlides.length) % heroSlides.length));
  if (nextBtn) nextBtn.addEventListener("click", () => goToSlide((currentSlide + 1) % heroSlides.length));
};

const renderCategoryCards = () => {
  const container = document.getElementById("categoryCards");
  if (!container) return;

  const icons = {
    Electronics: "💻",
    Clothes: "👕",
    Shoes: "👟",
    "Home Appliances": "🏠",
    Toys: "🧸",
    Accessories: "👜",
    Beauty: "💄",
    Others: "📦",
  };

  container.innerHTML = categoryList
    .map(
      (cat) => `
    <div class="category-card" onclick="goToCategory('${cat}')">
      <div class="category-icon">${icons[cat] || "🛍️"}</div>
      <span class="category-name">${cat}</span>
      <span class="category-count">${getProductsByCategory(cat).length} items</span>
    </div>
  `
    )
    .join("");
};

const renderFeaturedProducts = () => {
  const container = document.getElementById("featuredProducts");
  if (!container) return;

  showSkeletons(container, 5);

  setTimeout(() => {
    const featured = productList.slice(0, 10);
    renderProductsSlider(featured, "featuredProducts");
  }, 500);
};

const renderTopSellers = () => {
  const container = document.getElementById("topSellers");
  if (!container) return;

  showSkeletons(container, 5);

  setTimeout(() => {
    const sellers = getTopSellers();
    renderProductsSlider(sellers, "topSellers");
  }, 700);
};

const renderLastViewed = () => {
  const container = document.getElementById("lastViewed");
  const section = document.getElementById("lastViewedSection");
  if (!container) return;

  const viewed = JSON.parse(localStorage.getItem("shopwave_viewed") || "[]");
  if (viewed.length === 0) {
    if (section) section.style.display = "none";
    return;
  }

  const products = viewed
    .map((id) => getProductById(id))
    .filter(Boolean)
    .reverse()
    .slice(0, 5);

  if (products.length === 0) {
    if (section) section.style.display = "none";
    return;
  }

  renderProductsSlider(products, "lastViewed");
};

const renderProductsSlider = (products, containerId) => {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <div class="slider-track">
      ${products.map(buildProductCard).join("")}
    </div>
  `;

  updateWishlistButtons();

  // Enable drag-scroll on slider track
  const track = container.querySelector(".slider-track");
  if (!track) return;

  let isDown = false;
  let startX;
  let scrollLeft;

  track.addEventListener("mousedown", (e) => {
    isDown = true;
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
    track.style.cursor = "grabbing";
  });
  track.addEventListener("mouseleave", () => { isDown = false; track.style.cursor = "grab"; });
  track.addEventListener("mouseup", () => { isDown = false; track.style.cursor = "grab"; });
  track.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 2;
    track.scrollLeft = scrollLeft - walk;
  });
};

const initNewsletterForm = () => {
  const form = document.getElementById("newsletterForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.querySelector("input[type='email']").value;
    if (email) {
      showToast("Thanks for subscribing! 🎉 Check your email for deals.", "success", 4000);
      form.reset();
    }
  });
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     SHOP PAGE (shop.html)
// ─── ─────────────────────────────────────────────────────────────────────────
let shopState = {
  products: [...productList],
  filtered: [...productList],
  page: 1,
  perPage: 20,
  sort: "default",
  category: "all",
  search: "",
  priceMin: 0,
  priceMax: 1000,
};

const initShopPage = () => {
  const searchParam = getURLParam("search");
  const catParam = getURLParam("category");

  if (searchParam) {
    shopState.search = searchParam;
    const searchInput = document.getElementById("searchInput");
    if (searchInput) searchInput.value = searchParam;
  }

  if (catParam) {
    shopState.category = catParam;
  }

  renderShopFilters();
  applyShopFilters();
  initShopControls();
};

const renderShopFilters = () => {
  const catFilter = document.getElementById("categoryFilter");
  if (!catFilter) return;

  catFilter.innerHTML = `<option value="all">All Categories</option>` +
    categoryList.map((c) => `<option value="${c}" ${shopState.category === c ? "selected" : ""}>${c}</option>`).join("");
};

const applyShopFilters = () => {
  let filtered = [...productList];

  // Category filter
  if (shopState.category !== "all") {
    filtered = filtered.filter((p) => p.category === shopState.category);
  }

  // Search filter
  if (shopState.search) {
    const q = shopState.search.toLowerCase();
    filtered = filtered.filter((p) =>
      p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }

  // Price filter
  filtered = filtered.filter(
    (p) => p.price >= shopState.priceMin && p.price <= shopState.priceMax
  );

  // Sorting
  switch (shopState.sort) {
    case "price-asc": filtered.sort((a, b) => a.price - b.price); break;
    case "price-desc": filtered.sort((a, b) => b.price - a.price); break;
    case "rating": filtered.sort((a, b) => b.rating - a.rating); break;
    case "name": filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
    default: break;
  }

  shopState.filtered = filtered;
  shopState.page = 1;
  renderShopGrid();
};

const renderShopGrid = () => {
  const container = document.getElementById("productsGrid");
  const countEl = document.getElementById("productsCount");
  if (!container) return;

  const { items, totalPages, total } = paginateProducts(
    shopState.filtered,
    shopState.page,
    shopState.perPage
  );

  if (countEl) countEl.textContent = `${total} products`;

  renderProductsGrid(items, "productsGrid");

  window.handlePageChange = (page) => {
    shopState.page = page;
    renderShopGrid();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  renderPagination(totalPages, shopState.page, window.handlePageChange);
};

const initShopControls = () => {
  const catFilter = document.getElementById("categoryFilter");
  const sortSelect = document.getElementById("sortSelect");
  const priceMin = document.getElementById("priceMin");
  const priceMax = document.getElementById("priceMax");
  const priceMinVal = document.getElementById("priceMinVal");
  const priceMaxVal = document.getElementById("priceMaxVal");

  if (catFilter) {
    catFilter.addEventListener("change", () => {
      shopState.category = catFilter.value;
      applyShopFilters();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      shopState.sort = sortSelect.value;
      applyShopFilters();
    });
  }

  if (priceMin) {
    priceMin.addEventListener("input", () => {
      shopState.priceMin = parseFloat(priceMin.value);
      if (priceMinVal) priceMinVal.textContent = `$${priceMin.value}`;
      applyShopFilters();
    });
  }

  if (priceMax) {
    priceMax.addEventListener("input", () => {
      shopState.priceMax = parseFloat(priceMax.value);
      if (priceMaxVal) priceMaxVal.textContent = `$${priceMax.value}`;
      applyShopFilters();
    });
  }
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     CATEGORY PAGE (category.html)
// ─── ─────────────────────────────────────────────────────────────────────────
const initCategoryPage = () => {
  const category = getURLParam("category") || "Electronics";
  const titleEl = document.getElementById("categoryTitle");
  const descEl = document.getElementById("categoryDesc");

  if (titleEl) titleEl.textContent = category;
  if (descEl) descEl.textContent = `Explore ${getProductsByCategory(category).length} products in ${category}`;

  // Active tab
  const tabs = document.querySelectorAll(".cat-tab");
  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.category === category);
    tab.addEventListener("click", () => {
      window.location.href = `category.html?category=${encodeURIComponent(tab.dataset.category)}`;
    });
  });

  // Render category tabs
  const tabsContainer = document.getElementById("categoryTabs");
  if (tabsContainer) {
    tabsContainer.innerHTML = categoryList.map((cat) => `
      <button class="cat-tab ${cat === category ? "active" : ""}" onclick="window.location.href='category.html?category=${encodeURIComponent(cat)}'">${cat}</button>
    `).join("");
  }

  const products = getProductsByCategory(category);
  const container = document.getElementById("productsGrid");

  showSkeletons(container, 8);

  setTimeout(() => {
    renderProductsGrid(products, "productsGrid");

    // Show count
    const countEl = document.getElementById("productsCount");
    if (countEl) countEl.textContent = `${products.length} products`;
  }, 400);
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     PRODUCT DETAILS PAGE (product-details.html)
// ─── ─────────────────────────────────────────────────────────────────────────
const initProductDetailsPage = () => {
  const id =
    getURLParam("id") ||
    localStorage.getItem("shopwave_selectedProduct");

  if (!id) {
    window.location.href = "shop.html";
    return;
  }

  const product = getProductById(parseInt(id));

  if (!product) {
    document.getElementById("productDetails").innerHTML = `
      <div class="error-state">
        <h2>Product not found</h2>
        <a href="shop.html" class="btn btn-primary">Back to Shop</a>
      </div>
    `;
    return;
  }

  // Track last viewed
  let viewed = JSON.parse(localStorage.getItem("shopwave_viewed") || "[]");
  viewed = viewed.filter((v) => v !== product.id);
  viewed.push(product.id);
  localStorage.setItem("shopwave_viewed", JSON.stringify(viewed.slice(-20)));

  renderProductDetails(product);
  renderRelatedProducts(product.relatedProducts);
  renderProductReviews(product.reviews, product.rating);
};

const renderProductDetails = (product) => {
  const container = document.getElementById("productDetails");
  if (!container) return;

  document.title = `${product.name} | ShopWave`;

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  container.innerHTML = `
    <div class="pd-layout">
      <!-- Image Gallery -->
      <div class="pd-gallery">
        <div class="pd-main-img-wrap">
          <img id="mainProductImg" src="${product.images[0]}" alt="${product.name}" class="pd-main-img" onerror="this.src='https://via.placeholder.com/500x500?text=No+Image'">
          ${discount > 0 ? `<span class="pd-discount-badge">-${discount}%</span>` : ""}
        </div>
        <div class="pd-thumbs">
          ${product.images
            .map(
              (img, i) => `
            <img 
              src="${img}" 
              alt="View ${i + 1}" 
              class="pd-thumb ${i === 0 ? "active" : ""}"
              onclick="changeMainImage(this, '${img}')"
              onerror="this.style.display='none'"
            >`
            )
            .join("")}
        </div>
      </div>

      <!-- Product Info -->
      <div class="pd-info">
        <p class="pd-category">${product.category}</p>
        <h1 class="pd-title">${product.name}</h1>
        
        <div class="pd-rating-row">
          ${renderStars(product.rating)}
          <span class="pd-rating-val">${product.rating}</span>
          <span class="pd-reviews-count">(${product.reviewCount?.toLocaleString() || "0"} reviews)</span>
        </div>

        <div class="pd-price-row">
          <span class="pd-price">$${product.price.toFixed(2)}</span>
          ${product.originalPrice ? `<span class="pd-original-price">$${product.originalPrice.toFixed(2)}</span>` : ""}
          ${discount > 0 ? `<span class="pd-save-text">Save ${discount}%</span>` : ""}
        </div>

        <p class="pd-description">${product.description}</p>

        <div class="pd-delivery-box">
          <span class="pd-delivery-icon">🚚</span>
          <div>
            <strong>Delivery</strong>
            <p>${product.deliveryInfo}</p>
          </div>
        </div>

        <div class="pd-stock-status ${product.inStock ? "in-stock" : "out-of-stock"}">
          ${product.inStock ? "✓ In Stock" : "✕ Out of Stock"}
        </div>

        <div class="pd-qty-row">
          <label>Quantity:</label>
          <div class="qty-controls">
            <button class="qty-btn" id="qtyMinus" onclick="adjustPDQty(-1)">−</button>
            <span class="qty-display" id="pdQty">1</span>
            <button class="qty-btn" id="qtyPlus" onclick="adjustPDQty(1)">+</button>
          </div>
        </div>

        <div class="pd-actions">
          <button 
            class="btn btn-primary btn-lg ${!product.inStock ? "btn-disabled" : ""}" 
            id="pdAddToCart"
            onclick="pdAddToCart(${product.id})"
            ${!product.inStock ? "disabled" : ""}
          >
            🛒 Add to Cart
          </button>
          <button 
            class="btn btn-outline btn-lg wishlist-btn-pd ${isInWishlist(product.id) ? "wishlisted" : ""}"
            onclick="handlePDWishlist(${product.id}, this)"
            data-wishlist-id="${product.id}"
          >
            ${isInWishlist(product.id) ? "❤️ Wishlisted" : "🤍 Add to Wishlist"}
          </button>
        </div>

        <div class="pd-share-row">
          <span>Share:</span>
          <button class="share-btn" onclick="navigator.clipboard.writeText(window.location.href); showToast('Link copied!', 'success')">📋 Copy Link</button>
        </div>
      </div>
    </div>
  `;

  // Set up qty control
  let currentQty = 1;
  window.adjustPDQty = (delta) => {
    currentQty = Math.max(1, Math.min(99, currentQty + delta));
    document.getElementById("pdQty").textContent = currentQty;
  };

  window.pdAddToCart = (id) => {
    addToCart(id, currentQty);
  };

  window.changeMainImage = (thumbEl, src) => {
    document.getElementById("mainProductImg").src = src;
    document.querySelectorAll(".pd-thumb").forEach((t) => t.classList.remove("active"));
    thumbEl.classList.add("active");
  };

  window.handlePDWishlist = (id, btn) => {
    const added = toggleWishlist(id);
    btn.textContent = added ? "❤️ Wishlisted" : "🤍 Add to Wishlist";
    btn.classList.toggle("wishlisted", added);
  };
};

const renderRelatedProducts = (relatedIds) => {
  const container = document.getElementById("relatedProducts");
  if (!container) return;

  const related = relatedIds
    .map((id) => getProductById(id))
    .filter(Boolean)
    .slice(0, 4);

  if (related.length === 0) {
    container.closest(".section")?.style?.display === "none";
    return;
  }

  container.innerHTML = `<div class="slider-track">${related.map(buildProductCard).join("")}</div>`;
  updateWishlistButtons();
};

const renderProductReviews = (reviews, avgRating) => {
  const container = document.getElementById("reviewsContainer");
  if (!container || !reviews) return;

  container.innerHTML = reviews
    .map(
      (r) => `
    <div class="review-card">
      <div class="review-header">
        <div class="reviewer-avatar">${r.name.slice(0, 2).toUpperCase()}</div>
        <div>
          <strong class="reviewer-name">${r.name}</strong>
          <div class="review-stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
        </div>
      </div>
      <p class="review-comment">${r.comment}</p>
    </div>
  `
    )
    .join("");
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     LOGIN PAGE (login.html)
// ─── ─────────────────────────────────────────────────────────────────────────
const initLoginPage = () => {
  // If already logged in, redirect home
  if (isLoggedIn()) {
    window.location.href = "index.html";
    return;
  }

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const showRegister = document.getElementById("showRegister");
  const showLogin = document.getElementById("showLogin");
  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");

  const switchTab = (tab) => {
    if (tab === "login") {
      loginForm?.classList.add("active");
      registerForm?.classList.remove("active");
      tabLogin?.classList.add("active");
      tabRegister?.classList.remove("active");
    } else {
      loginForm?.classList.remove("active");
      registerForm?.classList.add("active");
      tabLogin?.classList.remove("active");
      tabRegister?.classList.add("active");
    }
  };

  if (showRegister) showRegister.addEventListener("click", (e) => { e.preventDefault(); switchTab("register"); });
  if (showLogin) showLogin.addEventListener("click", (e) => { e.preventDefault(); switchTab("login"); });
  if (tabLogin) tabLogin.addEventListener("click", () => switchTab("login"));
  if (tabRegister) tabRegister.addEventListener("click", () => switchTab("register"));

  // Login submission
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;
      const result = loginUser(email, password);

      if (result.success) {
        showToast(`Welcome back, ${result.user.name}! 👋`, "success");
        setTimeout(() => {
          const redirect = localStorage.getItem("shopwave_redirect") || "index.html";
          localStorage.removeItem("shopwave_redirect");
          window.location.href = redirect;
        }, 1000);
      } else {
        showToast(result.message, "error");
        const errorEl = document.getElementById("loginError");
        if (errorEl) { errorEl.textContent = result.message; errorEl.style.display = "block"; }
      }
    });
  }

  // Register submission
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;
      const confirm = document.getElementById("regConfirm").value;

      const errorEl = document.getElementById("registerError");

      if (password !== confirm) {
        if (errorEl) { errorEl.textContent = "Passwords do not match."; errorEl.style.display = "block"; }
        return;
      }

      if (password.length < 6) {
        if (errorEl) { errorEl.textContent = "Password must be at least 6 characters."; errorEl.style.display = "block"; }
        return;
      }

      const result = registerUser(name, email, password);
      if (result.success) {
        showToast(`Account created! Welcome, ${result.user.name}! 🎉`, "success");
        setTimeout(() => {
          const redirect = localStorage.getItem("shopwave_redirect") || "index.html";
          localStorage.removeItem("shopwave_redirect");
          window.location.href = redirect;
        }, 1000);
      } else {
        if (errorEl) { errorEl.textContent = result.message; errorEl.style.display = "block"; }
        showToast(result.message, "error");
      }
    });
  }

  // Demo login shortcut
  const demoBtn = document.getElementById("demoLoginBtn");
  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      document.getElementById("loginEmail").value = "demo@shopwave.com";
      document.getElementById("loginPassword").value = "demo1234";
    });
  }
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     CHECKOUT PAGE (checkout.html)
// ─── ─────────────────────────────────────────────────────────────────────────
const initCheckoutPage = () => {
  if (!requireAuth(true)) return;

  const cartItems = getCart();
  if (cartItems.length === 0) {
    window.location.href = "cart.html";
    return;
  }

  const { subtotal, shipping, tax, total, itemCount } = getCartTotals();
  const user = getCurrentUser();

  const summaryEl = document.getElementById("checkoutSummary");
  if (summaryEl) {
    summaryEl.innerHTML = `
      <h3>Order Summary (${itemCount} items)</h3>
      ${cartItems.map((item) => `
        <div class="checkout-item">
          <img src="${item.image}" alt="${item.name}" class="checkout-item-img" onerror="this.src='https://via.placeholder.com/50'">
          <div class="checkout-item-info">
            <p>${item.name}</p>
            <small>Qty: ${item.quantity}</small>
          </div>
          <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join("")}
      <div class="checkout-totals">
        <div class="checkout-row"><span>Subtotal</span><span>$${subtotal}</span></div>
        <div class="checkout-row"><span>Shipping</span><span>${shipping === "0.00" ? "FREE" : "$" + shipping}</span></div>
        <div class="checkout-row"><span>Tax (8%)</span><span>$${tax}</span></div>
        <div class="checkout-row total"><span><strong>Total</strong></span><span><strong>$${total}</strong></span></div>
      </div>
    `;
  }

  // Pre-fill user name if logged in
  if (user) {
    const nameEl = document.getElementById("checkoutName");
    const emailEl = document.getElementById("checkoutEmail");
    if (nameEl) nameEl.value = user.name;
    if (emailEl) emailEl.value = user.email;
  }

  // Handle form submit
  const checkoutForm = document.getElementById("checkoutForm");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      // Simulate order placement
      clearCart();
      showToast("🎉 Order placed successfully! Thank you for shopping with ShopWave.", "success", 5000);
      setTimeout(() => { window.location.href = "index.html"; }, 2500);
    });
  }
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     CART PAGE (cart.html)
// ─── ─────────────────────────────────────────────────────────────────────────
const initCartPage = () => {
  // renderCartPage() is already called by cart.js DOMContentLoaded
  // Handle checkout button
  const checkoutBtn = document.getElementById("proceedCheckoutBtn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      if (!isLoggedIn()) {
        showToast("Please sign in to proceed to checkout.", "warning");
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
        return;
      }
      window.location.href = "checkout.html";
    });
  }
};

// ─── ─────────────────────────────────────────────────────────────────────────
//     ROUTER: Initialize appropriate page
// ─── ─────────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const page = getCurrentPage();

  if (page === "index.html" || page === "" || page === "/") {
    initHomePage();
  } else if (page === "shop.html") {
    initShopPage();
  } else if (page === "category.html") {
    initCategoryPage();
  } else if (page === "product-details.html") {
    initProductDetailsPage();
  } else if (page === "login.html") {
    initLoginPage();
  } else if (page === "cart.html") {
    initCartPage();
  } else if (page === "checkout.html") {
    initCheckoutPage();
  }
});