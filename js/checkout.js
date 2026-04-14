/**
 * checkout-page.js
 * Handles the multi-step checkout flow:
 *   Step 1 → Shipping Info
 *   Step 2 → Payment Details
 *   Step 3 → Review & Place Order
 *   Step 4 → Success screen
 */

// ─── Current step state 
let currentStep = "shipping";
let discount = 0;
let selectedShipping = 0;

// ─── Render order items in the right sidebar 
const renderCheckoutSidebarItems = () => {
  const container = document.getElementById("checkoutOrderItems");
  if (!container) return;

  const cartItems = getCart();
  if (cartItems.length === 0) {
    window.location.href = "cart.html";
    return;
  }

  container.innerHTML = cartItems
    .map(
      (item) => `
    <div style="display:flex; gap:0.75rem; align-items:center; padding:0.6rem 0; border-bottom:1px solid var(--border);">
      <img src="${item.image}" alt="${item.name}"
        style="width:52px; height:52px; object-fit:cover; border-radius:var(--radius-sm); flex-shrink:0;"
        onerror="this.src='https://via.placeholder.com/52x52?text=?'">
      <div style="flex:1; min-width:0;">
        <p style="font-size:0.83rem; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.name}</p>
        <p style="font-size:0.78rem; color:var(--text-muted);">Qty: ${item.quantity}</p>
      </div>
      <span style="font-size:0.88rem; font-weight:700; flex-shrink:0;">$${(item.price * item.quantity).toFixed(2)}</span>
    </div>
  `
    )
    .join("");

  updateCheckoutTotals();
};

// ─── Update totals panel 
const updateCheckoutTotals = () => {
  const { subtotal, tax } = getCartTotals();
  const sub = parseFloat(subtotal);
  const discountedSub = sub - discount;
  const ship = selectedShipping;
  const taxAmt = parseFloat((discountedSub * 0.08).toFixed(2));
  const total = (discountedSub + ship + taxAmt).toFixed(2);

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set("coSubtotal", `$${sub.toFixed(2)}`);
  set("coShipping", ship === 0 ? "FREE" : `$${ship.toFixed(2)}`);
  set("coTax", `$${taxAmt.toFixed(2)}`);
  set("coTotal", `$${total}`);

  const discountRow = document.getElementById("coDiscountRow");
  if (discountRow) {
    discountRow.style.display = discount > 0 ? "flex" : "none";
    const discountEl = document.getElementById("coDiscount");
    if (discountEl) discountEl.textContent = `-$${discount.toFixed(2)}`;
  }
};

// ─── Update step indicators 
const updateStepIndicators = (step) => {
  const steps = ["stepShipping", "stepPayment", "stepConfirm"];
  const lines = ["linePayment", "lineConfirm"];
  const order = ["shipping", "payment", "confirm", "success"];
  const currentIndex = order.indexOf(step);

  steps.forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("active", "done");
    if (i < currentIndex) el.classList.add("done");
    else if (i === currentIndex) el.classList.add("active");
  });

  lines.forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("done", i < currentIndex - 1);
  });
};

// ─── Show a panel by ID 
const showPanel = (panelId) => {
  const panels = ["panelShipping", "panelPayment", "panelConfirm", "panelSuccess"];
  panels.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = id === panelId ? "block" : "none";
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// ─── STEP 1 → STEP 2: Validate shipping then go to payment 
const goToPayment = () => {
  const firstName = document.getElementById("firstName")?.value.trim();
  const lastName = document.getElementById("lastName")?.value.trim();
  const email = document.getElementById("shippingEmail")?.value.trim();
  const address = document.getElementById("shippingAddress")?.value.trim();
  const city = document.getElementById("shippingCity")?.value.trim();
  const zip = document.getElementById("shippingZip")?.value.trim();

  if (!firstName || !lastName) {
    showToast("Please enter your full name.", "warning"); return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast("Please enter a valid email address.", "warning"); return;
  }
  if (!address) {
    showToast("Please enter your street address.", "warning"); return;
  }
  if (!city) {
    showToast("Please enter your city.", "warning"); return;
  }
  if (!zip) {
    showToast("Please enter your ZIP / postal code.", "warning"); return;
  }

  // Get selected shipping cost
  const method = document.querySelector('input[name="shippingMethod"]:checked')?.value || "standard";
  if (method === "express") selectedShipping = 9.99;
  else if (method === "overnight") selectedShipping = 24.99;
  else selectedShipping = 0;

  updateCheckoutTotals();

  currentStep = "payment";
  updateStepIndicators("payment");
  showPanel("panelPayment");
};

// ─── STEP 2 → STEP 1: Back to shipping 
const goToShipping = () => {
  currentStep = "shipping";
  updateStepIndicators("shipping");
  showPanel("panelShipping");
};

// ─── STEP 2 → STEP 3: Validate payment then show review 
const goToConfirm = () => {
  const method = document.querySelector(".payment-method-btn.active")?.textContent.trim() || "";

  if (method.includes("Card") || method.includes("card")) {
    const cardNum = document.getElementById("cardNumber")?.value.replace(/\s/g, "");
    const cardName = document.getElementById("cardName")?.value.trim();
    const expiry = document.getElementById("cardExpiry")?.value.trim();
    const cvv = document.getElementById("cardCVV")?.value.trim();

    if (!cardNum || cardNum.length < 12) {
      showToast("Please enter a valid card number.", "warning"); return;
    }
    if (!cardName) {
      showToast("Please enter the name on the card.", "warning"); return;
    }
    if (!expiry || expiry.length < 5) {
      showToast("Please enter a valid expiry date (MM/YY).", "warning"); return;
    }
    if (!cvv || cvv.length < 3) {
      showToast("Please enter a valid CVV.", "warning"); return;
    }
  }

  renderConfirmPanel();
  currentStep = "confirm";
  updateStepIndicators("confirm");
  showPanel("panelConfirm");
};

// ─── Render confirm panel content 
const renderConfirmPanel = () => {
  // Shipping address summary
  const firstName = document.getElementById("firstName")?.value.trim();
  const lastName = document.getElementById("lastName")?.value.trim();
  const address = document.getElementById("shippingAddress")?.value.trim();
  const city = document.getElementById("shippingCity")?.value.trim();
  const state = document.getElementById("shippingState")?.value.trim();
  const zip = document.getElementById("shippingZip")?.value.trim();
  const country = document.getElementById("shippingCountry")?.value || "US";

  const addrEl = document.getElementById("confirmShippingAddr");
  if (addrEl) {
    addrEl.innerHTML = `${firstName} ${lastName}<br>${address}<br>${city}${state ? ", " + state : ""} ${zip}<br>${country}`;
  }

  // Payment summary
  const cardNum = document.getElementById("cardNumber")?.value;
  const payBtn = document.querySelector(".payment-method-btn.active")?.textContent.trim() || "Card";
  const payEl = document.getElementById("confirmPaymentInfo");
  if (payEl) {
    if (cardNum) {
      const last4 = cardNum.replace(/\s/g, "").slice(-4);
      payEl.textContent = `${payBtn.includes("Card") ? "Credit/Debit Card" : payBtn} ending in ${last4}`;
    } else {
      payEl.textContent = payBtn;
    }
  }

  // Order items in confirm
  const cartItems = getCart();
  const confirmItems = document.getElementById("confirmOrderItems");
  if (confirmItems) {
    confirmItems.innerHTML = `
      <div style="margin-bottom:1.25rem; max-height:220px; overflow-y:auto; border:1px solid var(--border); border-radius:var(--radius-md); padding:0.75rem;">
        ${cartItems.map((item) => `
          <div style="display:flex; gap:0.75rem; align-items:center; padding:0.5rem 0; border-bottom:1px solid var(--border);">
            <img src="${item.image}" alt="${item.name}"
              style="width:44px; height:44px; object-fit:cover; border-radius:var(--radius-sm);"
              onerror="this.src='https://via.placeholder.com/44x44?text=?'">
            <div style="flex:1;">
              <p style="font-size:0.85rem; font-weight:600;">${item.name}</p>
              <p style="font-size:0.78rem; color:var(--text-muted);">Qty: ${item.quantity} × $${item.price.toFixed(2)}</p>
            </div>
            <span style="font-weight:700; font-size:0.9rem;">$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `).join("")}
      </div>
    `;
  }
};

// ─── Place the order 
const placeOrder = () => {
  const agreed = document.getElementById("agreeOrder")?.checked;
  if (!agreed) {
    showToast("Please agree to the Terms of Service before placing your order.", "warning");
    return;
  }

  const btn = document.getElementById("placeOrderBtn");
  if (btn) {
    btn.textContent = "Placing order…";
    btn.disabled = true;
  }

  setTimeout(() => {
    // Generate order ID
    const orderId = "SW-" + Date.now().toString(36).toUpperCase();
    const orderIdEl = document.getElementById("successOrderId");
    if (orderIdEl) orderIdEl.textContent = `Order #${orderId}`;

    // Clear the cart
    clearCart();

    // Hide summary sidebar
    const summary = document.getElementById("checkoutSummary");
    if (summary) summary.style.display = "none";

    // Show success panel
    showPanel("panelSuccess");
    updateStepIndicators("success");

    showToast("🎉 Order placed successfully! Thank you for shopping with ShopWave.", "success", 5000);
  }, 1200);
};

// ─── Apply coupon code 
const applyCoupon = () => {
  const code = document.getElementById("couponCode")?.value.trim().toUpperCase();
  const msgEl = document.getElementById("couponMsg");

  const coupons = {
    "SAVE10": 0.10,
    "WAVE20": 0.20,
    "SHOP15": 0.15,
    "FIRST5": 0.05,
  };

  if (!code) {
    if (msgEl) { msgEl.textContent = "Please enter a coupon code."; msgEl.style.color = "var(--red)"; }
    return;
  }

  if (coupons[code]) {
    const { subtotal } = getCartTotals();
    const pct = coupons[code];
    discount = parseFloat((parseFloat(subtotal) * pct).toFixed(2));
    updateCheckoutTotals();
    if (msgEl) {
      msgEl.textContent = `✓ Code "${code}" applied! You saved $${discount.toFixed(2)} (${Math.round(pct * 100)}% off).`;
      msgEl.style.color = "var(--green)";
    }
    showToast(`Coupon applied! ${Math.round(pct * 100)}% discount added 🎉`, "success");
  } else {
    discount = 0;
    updateCheckoutTotals();
    if (msgEl) { msgEl.textContent = `Code "${code}" is not valid or has expired.`; msgEl.style.color = "var(--red)"; }
    showToast("Invalid coupon code.", "error");
  }
};

// ─── Payment method selector 
const selectPaymentMethod = (method, btn) => {
  document.querySelectorAll(".payment-method-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  const cardForm = document.getElementById("cardForm");
  const paypalForm = document.getElementById("paypalForm");
  const appleForm = document.getElementById("applePayForm");

  if (cardForm) cardForm.style.display = method === "card" ? "block" : "none";
  if (paypalForm) paypalForm.style.display = method === "paypal" ? "block" : "none";
  if (appleForm) appleForm.style.display = method === "apple" ? "block" : "none";
};

// ─── Live card preview updates 
const initCardPreview = () => {
  const cardNumber = document.getElementById("cardNumber");
  const cardName = document.getElementById("cardName");
  const cardExpiry = document.getElementById("cardExpiry");

  if (cardNumber) {
    cardNumber.addEventListener("input", (e) => {
      // Format as 1234 5678 9012 3456
      let val = e.target.value.replace(/\D/g, "").slice(0, 16);
      e.target.value = val.replace(/(.{4})/g, "$1 ").trim();
      const display = document.getElementById("cardNumDisplay");
      if (display) {
        const padded = val.padEnd(16, "•");
        display.textContent = padded.replace(/(.{4})/g, "$1 ").trim();
      }
    });
  }

  if (cardName) {
    cardName.addEventListener("input", (e) => {
      const display = document.getElementById("cardHolderDisplay");
      if (display) display.textContent = e.target.value.toUpperCase() || "YOUR NAME";
    });
  }

  if (cardExpiry) {
    cardExpiry.addEventListener("input", (e) => {
      let val = e.target.value.replace(/\D/g, "").slice(0, 4);
      if (val.length >= 3) val = val.slice(0, 2) + "/" + val.slice(2);
      e.target.value = val;
      const display = document.getElementById("cardExpireDisplay");
      if (display) display.textContent = val || "MM/YY";
    });
  }
};

// ─── Shipping method price change 
const initShippingMethodChange = () => {
  document.querySelectorAll('input[name="shippingMethod"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const method = radio.value;
      if (method === "express") selectedShipping = 9.99;
      else if (method === "overnight") selectedShipping = 24.99;
      else selectedShipping = 0;
      updateCheckoutTotals();
    });
  });
};

// ─── Initialize checkout page 
document.addEventListener("DOMContentLoaded", () => {
  // Redirect if not logged in
  if (!isLoggedIn()) {
    localStorage.setItem("shopwave_redirect", "checkout.html");
    showToast("Please sign in to checkout.", "warning");
    setTimeout(() => { window.location.href = "login.html"; }, 1200);
    return;
  }

  // Redirect if cart empty
  const cartItems = getCart();
  if (cartItems.length === 0) {
    showToast("Your cart is empty.", "info");
    setTimeout(() => { window.location.href = "cart.html"; }, 1000);
    return;
  }

  // Pre-fill user info
  const user = getCurrentUser();
  if (user) {
    const emailEl = document.getElementById("shippingEmail");
    const firstEl = document.getElementById("firstName");
    const lastEl = document.getElementById("lastName");
    if (emailEl) emailEl.value = user.email;
    if (firstEl && user.name) {
      const parts = user.name.split(" ");
      firstEl.value = parts[0] || "";
      if (lastEl && parts.length > 1) lastEl.value = parts.slice(1).join(" ");
    }
  }

  renderCheckoutSidebarItems();
  initCardPreview();
  initShippingMethodChange();
  updateStepIndicators("shipping");
  showPanel("panelShipping");
});