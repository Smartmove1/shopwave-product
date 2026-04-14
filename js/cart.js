/**
 * cart.js
 * Cart management: add, remove, update quantities.
 * Persists data in localStorage.
 */

// ─── Constants 
const CART_KEY = "shopwave_cart";
const WISHLIST_KEY = "shopwave_wishlist";

// ─── Get cart from localStorage 
const getCart = () => {
  return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
};

// ─── Save cart to localStorage 
const saveCart = (cartItems) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  updateCartBadge();
};

// ─── Add product to cart 
const addToCart = (productId, quantity = 1) => {
  if (!isLoggedIn()) {
    showToast("Please sign in to add items to cart.", "warning");
    setTimeout(() => {
      localStorage.setItem("shopwave_redirect", window.location.pathname.split("/").pop());
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  const product = getProductById(productId);
  if (!product) return;

  const cartItems = getCart();
  const existingItem = cartItems.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cartItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      category: product.category,
      quantity,
    });
  }

  saveCart(cartItems);
  showToast(`"${product.name}" added to cart! 🛒`, "success");
  updateCartBadge();
};

// ─── Remove item from cart 
const removeFromCart = (productId) => {
  let cartItems = getCart();
  cartItems = cartItems.filter((item) => item.id !== productId);
  saveCart(cartItems);
  renderCartPage();
};

// ─── Update item quantity 
const updateCartQuantity = (productId, newQuantity) => {
  const cartItems = getCart();
  const item = cartItems.find((i) => i.id === productId);
  if (!item) return;

  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  item.quantity = newQuantity;
  saveCart(cartItems);
  renderCartPage();
};

// ─── Clear entire cart 
const clearCart = () => {
  saveCart([]);
};

// ─── Get cart totals 
const getCartTotals = () => {
  const cartItems = getCart();
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const shipping = subtotal >= 35 ? 0 : 5.99;
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const total = parseFloat((subtotal + shipping + tax).toFixed(2));

  return { subtotal: subtotal.toFixed(2), shipping: shipping.toFixed(2), tax, total, itemCount };
};

// ─── Update cart badge in navbar 
const updateCartBadge = () => {
  const { itemCount } = getCartTotals();
  const badges = document.querySelectorAll(".cart-badge");
  badges.forEach((badge) => {
    badge.textContent = itemCount;
    badge.style.display = itemCount > 0 ? "flex" : "none";
  });
};

// ─── Render cart page 
const renderCartPage = () => {
  const container = document.getElementById("cartItemsContainer");
  const summaryEl = document.getElementById("cartSummary");
  if (!container) return;

  const cartItems = getCart();

  if (cartItems.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <a href="shop.html" class="btn btn-primary">Continue Shopping</a>
      </div>
    `;
    if (summaryEl) summaryEl.style.display = "none";
    return;
  }

  if (summaryEl) summaryEl.style.display = "block";

  container.innerHTML = cartItems
    .map(
      (item) => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/100x100?text=No+Image'">
      </div>
      <div class="cart-item-info">
        <h3 class="cart-item-name">${item.name}</h3>
        <p class="cart-item-category">${item.category}</p>
        <p class="cart-item-price">$${item.price.toFixed(2)}</p>
      </div>
      <div class="cart-item-controls">
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">−</button>
          <span class="qty-display">${item.quantity}</span>
          <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
        </div>
        <p class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</p>
        <button class="cart-remove-btn" onclick="removeFromCart(${item.id})" title="Remove item">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
    </div>
  `
    )
    .join("");

  // Update summary
  const { subtotal, shipping, tax, total, itemCount } = getCartTotals();
  const subtotalEl = document.getElementById("summarySubtotal");
  const shippingEl = document.getElementById("summaryShipping");
  const taxEl = document.getElementById("summaryTax");
  const totalEl = document.getElementById("summaryTotal");
  const countEl = document.getElementById("cartItemCount");

  if (subtotalEl) subtotalEl.textContent = `$${subtotal}`;
  if (shippingEl) shippingEl.textContent = shipping === "0.00" ? "FREE" : `$${shipping}`;
  if (taxEl) taxEl.textContent = `$${tax}`;
  if (totalEl) totalEl.textContent = `$${total}`;
  if (countEl) countEl.textContent = `${itemCount} item${itemCount !== 1 ? "s" : ""}`;
};

// ─── Wishlist system 
const getWishlist = () => {
  return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
};

const toggleWishlist = (productId) => {
  if (!isLoggedIn()) {
    showToast("Please sign in to save to your wishlist.", "warning");
    return;
  }

  let wishlist = getWishlist();
  const index = wishlist.indexOf(productId);

  if (index > -1) {
    wishlist.splice(index, 1);
    showToast("Removed from wishlist.", "info");
  } else {
    wishlist.push(productId);
    showToast("Added to wishlist! ❤️", "success");
  }

  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  updateWishlistButtons();
  return index === -1; // true if added, false if removed
};

const isInWishlist = (productId) => {
  return getWishlist().includes(productId);
};

const updateWishlistButtons = () => {
  const wishlistBtns = document.querySelectorAll("[data-wishlist-id]");
  wishlistBtns.forEach((btn) => {
    const id = parseInt(btn.dataset.wishlistId);
    if (isInWishlist(id)) {
      btn.classList.add("wishlisted");
      btn.title = "Remove from wishlist";
    } else {
      btn.classList.remove("wishlisted");
      btn.title = "Add to wishlist";
    }
  });
};

// ─── Initialize cart on page load 
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderCartPage();
  updateWishlistButtons();
});