/**
 * ui.js
 * UI utilities: toast notifications, theme system,
 * search with suggestions, skeleton loaders, pagination.
 */

// ─── Toast Notifications 
let toastQueue = [];
let activeToasts = 0;
const MAX_TOASTS = 3;

const showToast = (message, type = "info", duration = 3000) => {
  // type: "success" | "error" | "warning" | "info"
  const container = document.getElementById("toastContainer");
  if (!container) return;

  if (activeToasts >= MAX_TOASTS) return;
  activeToasts++;

  const icons = { success: "✓", error: "✕", warning: "⚠", info: "ℹ" };
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove(); activeToasts--;">✕</button>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    toast.classList.add("hide");
    setTimeout(() => {
      toast.remove();
      activeToasts--;
    }, 400);
  }, duration);
};

// ─── Theme System 
const THEME_KEY = "shopwave_theme";
const themes = ["light", "dark", "brown"];

const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    const icons = { light: "☀️", dark: "🌙", brown: "🍂" };
    themeBtn.textContent = icons[theme] || "☀️";
    themeBtn.setAttribute("data-current-theme", theme);
  }
};

const initTheme = () => {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(saved);
};

const cycleTheme = () => {
  const current = localStorage.getItem(THEME_KEY) || "light";
  const idx = themes.indexOf(current);
  const next = themes[(idx + 1) % themes.length];
  applyTheme(next);
};

// ─── Hamburger / Mobile Nav 
const initMobileNav = () => {
  const hamburger = document.getElementById("hamburger");
  const mobileNav = document.getElementById("mobileNav");
  const overlay = document.getElementById("navOverlay");

  if (!hamburger || !mobileNav) return;

  const openNav = () => {
    mobileNav.classList.add("open");
    if (overlay) overlay.classList.add("visible");
    hamburger.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  const closeNav = () => {
    mobileNav.classList.remove("open");
    if (overlay) overlay.classList.remove("visible");
    hamburger.classList.remove("active");
    document.body.style.overflow = "";
  };

  hamburger.addEventListener("click", () => {
    mobileNav.classList.contains("open") ? closeNav() : openNav();
  });

  if (overlay) overlay.addEventListener("click", closeNav);
};

// ─── Live Search with Auto-Suggestions 
const initSearch = () => {
  const searchInput = document.getElementById("searchInput");
  const searchSuggestions = document.getElementById("searchSuggestions");

  if (!searchInput || !searchSuggestions) return;

  let debounceTimer;

  searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    const query = searchInput.value.trim();

    if (query.length < 2) {
      searchSuggestions.classList.remove("open");
      searchSuggestions.innerHTML = "";
      return;
    }

    debounceTimer = setTimeout(() => {
      const results = searchProducts(query).slice(0, 6);

      if (results.length === 0) {
        searchSuggestions.innerHTML = `<div class="suggestion-empty">No results for "${query}"</div>`;
      } else {
        searchSuggestions.innerHTML = results
          .map(
            (p) => `
          <div class="suggestion-item" onclick="goToProduct(${p.id})">
            <img src="${p.images[0]}" alt="${p.name}" class="suggestion-img" onerror="this.src='https://via.placeholder.com/40x40'">
            <div class="suggestion-info">
              <span class="suggestion-name">${highlightMatch(p.name, query)}</span>
              <span class="suggestion-cat">${p.category}</span>
            </div>
            <span class="suggestion-price">$${p.price.toFixed(2)}</span>
          </div>
        `
          )
          .join("");
      }

      searchSuggestions.classList.add("open");
    }, 200);
  });

  // Close on click outside
  document.addEventListener("click", (e) => {
    if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
      searchSuggestions.classList.remove("open");
    }
  });

  // Handle enter key
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && searchInput.value.trim()) {
      searchSuggestions.classList.remove("open");
      window.location.href = `shop.html?search=${encodeURIComponent(searchInput.value.trim())}`;
    }
    if (e.key === "Escape") {
      searchSuggestions.classList.remove("open");
    }
  });
};

// ─── Highlight matching text in suggestions 
const highlightMatch = (text, query) => {
  const regex = new RegExp(`(${query})`, "gi");
  return text.replace(regex, `<mark>$1</mark>`);
};

// ─── Navigate to product detail 
const goToProduct = (id) => {
  localStorage.setItem("shopwave_selectedProduct", id);
  window.location.href = `product-details.html?id=${id}`;
};

// ─── Navigate to category 
const goToCategory = (category) => {
  window.location.href = `category.html?category=${encodeURIComponent(category)}`;
};

// ─── Render star rating HTML 
const renderStars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return `
    <div class="stars" title="${rating}/5">
      ${"★".repeat(full)}${half ? "½" : ""}${"☆".repeat(empty)}
    </div>
  `;
};

// ─── Build a product card HTML 
const buildProductCard = (product) => {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-card-img-wrap">
        ${product.badge ? `<span class="product-badge ${product.badge === 'Best Seller' ? 'badge-orange' : 'badge-green'}">${product.badge}</span>` : ""}
        ${discount > 0 ? `<span class="product-discount">-${discount}%</span>` : ""}
        <img 
          src="${product.images[0]}" 
          alt="${product.name}" 
          class="product-card-img" 
          loading="lazy"
          onerror="this.src='https://via.placeholder.com/280x280?text=${encodeURIComponent(product.category)}'"
          onclick="goToProduct(${product.id})"
        >
        <button 
          class="wishlist-btn ${isInWishlist(product.id) ? "wishlisted" : ""}" 
          data-wishlist-id="${product.id}"
          onclick="handleWishlistClick(event, ${product.id})"
          title="${isInWishlist(product.id) ? "Remove from wishlist" : "Add to wishlist"}"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="${isInWishlist(product.id) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>
      <div class="product-card-body" onclick="goToProduct(${product.id})">
        <p class="product-card-category">${product.category}</p>
        <h3 class="product-card-name">${product.name}</h3>
        <div class="product-card-rating">
          ${renderStars(product.rating)}
          <span class="rating-count">(${product.reviewCount?.toLocaleString() || "0"})</span>
        </div>
        <div class="product-card-price-row">
          <span class="product-card-price">$${product.price.toFixed(2)}</span>
          ${product.originalPrice ? `<span class="product-card-original">$${product.originalPrice.toFixed(2)}</span>` : ""}
        </div>
        ${!product.inStock ? `<span class="out-of-stock-label">Out of Stock</span>` : ""}
      </div>
      <div class="product-card-footer">
        <button 
          class="btn btn-cart ${!product.inStock ? "btn-disabled" : ""}" 
          onclick="handleAddToCart(event, ${product.id})"
          ${!product.inStock ? "disabled" : ""}
        >
          ${product.inStock ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </div>
  `;
};

// ─── Wishlist button click handler 
const handleWishlistClick = (e, productId) => {
  e.stopPropagation();
  const added = toggleWishlist(productId);
  const btn = e.currentTarget;
  if (added) {
    btn.classList.add("wishlisted");
  } else {
    btn.classList.remove("wishlisted");
  }
  // animate heart
  btn.classList.add("pop");
  setTimeout(() => btn.classList.remove("pop"), 400);
};

// ─── Add to cart handler 
const handleAddToCart = (e, productId) => {
  e.stopPropagation();
  addToCart(productId);
};

// ─── Skeleton Loading 
const buildSkeletonCard = () => `
  <div class="product-card skeleton-card">
    <div class="skeleton skeleton-img"></div>
    <div class="skeleton skeleton-text short"></div>
    <div class="skeleton skeleton-text"></div>
    <div class="skeleton skeleton-text medium"></div>
    <div class="skeleton skeleton-text short"></div>
  </div>
`;

const showSkeletons = (container, count = 8) => {
  if (!container) return;
  container.innerHTML = Array(count).fill(buildSkeletonCard()).join("");
};

// ─── Render products grid 
const renderProductsGrid = (products, containerId, options = {}) => {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your filters or search term.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = products.map(buildProductCard).join("");
  updateWishlistButtons();
};

// ─── Pagination 
const paginateProducts = (products, page, perPage = 20) => {
  const start = (page - 1) * perPage;
  return {
    items: products.slice(start, start + perPage),
    totalPages: Math.ceil(products.length / perPage),
    currentPage: page,
    total: products.length,
  };
};

const renderPagination = (totalPages, currentPage, onPageChange) => {
  const container = document.getElementById("pagination");
  if (!container || totalPages <= 1) {
    if (container) container.innerHTML = "";
    return;
  }

  let html = `<div class="pagination">`;
  html += `<button class="page-btn ${currentPage === 1 ? "disabled" : ""}" onclick="${currentPage > 1 ? `handlePageChange(${currentPage - 1})` : ""}">‹ Prev</button>`;

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
      html += `<button class="page-btn ${i === currentPage ? "active" : ""}" onclick="handlePageChange(${i})">${i}</button>`;
    } else if (i === currentPage - 3 || i === currentPage + 3) {
      html += `<span class="page-ellipsis">…</span>`;
    }
  }

  html += `<button class="page-btn ${currentPage === totalPages ? "disabled" : ""}" onclick="${currentPage < totalPages ? `handlePageChange(${currentPage + 1})` : ""}">Next ›</button>`;
  html += `</div>`;
  container.innerHTML = html;
};

// ─── Sticky Navbar on scroll 
const initStickyNav = () => {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  let lastScrollY = 0;

  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > 80) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
    if (currentScrollY > lastScrollY && currentScrollY > 200) {
      navbar.classList.add("nav-hidden");
    } else {
      navbar.classList.remove("nav-hidden");
    }
    lastScrollY = currentScrollY;
  });
};

// ─── Scroll to top button 
const initScrollTop = () => {
  const btn = document.getElementById("scrollTopBtn");
  if (!btn) return;

  window.addEventListener("scroll", () => {
    btn.style.opacity = window.scrollY > 400 ? "1" : "0";
    btn.style.pointerEvents = window.scrollY > 400 ? "auto" : "none";
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

// ─── Initialize UI components 
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initSearch();
  initMobileNav();
  initStickyNav();
  initScrollTop();

  // Theme toggle button
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", cycleTheme);
  }
});