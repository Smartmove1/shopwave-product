/**
 * login-page.js
 * Handles login/register page interactions.
 * Loaded only on login.html.
 */

// ─── Switch between Sign In and Register tabs 
const switchTab = (tab) => {
  const signinForm = document.getElementById("signinForm");
  const registerForm = document.getElementById("registerForm");
  const tabSignIn = document.getElementById("tabSignIn");
  const tabRegister = document.getElementById("tabRegister");

  if (tab === "signin") {
    signinForm.style.display = "block";
    registerForm.style.display = "none";
    tabSignIn.classList.add("active");
    tabRegister.classList.remove("active");
  } else {
    signinForm.style.display = "none";
    registerForm.style.display = "block";
    tabSignIn.classList.remove("active");
    tabRegister.classList.add("active");
  }
};

// ─── Toggle password visibility 
const togglePassword = (inputId, btn) => {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  btn.textContent = isHidden ? "🙈" : "👁";
};

// ─── Handle Sign In submission 
const handleSignIn = () => {
  const email = document.getElementById("loginEmail")?.value.trim();
  const password = document.getElementById("loginPassword")?.value;
  const btn = document.getElementById("signInBtn");

  // Basic validation
  if (!email || !password) {
    showToast("Please enter your email and password.", "warning");
    return;
  }

  // Show loading state
  btn.textContent = "Signing in…";
  btn.disabled = true;

  // Small delay for UX
  setTimeout(() => {
    const result = loginUser(email, password);
    if (result.success) {
      showToast(`Welcome back, ${result.user.name}! 🎉`, "success");
      // Redirect to previous page or homepage
      const redirect = localStorage.getItem("shopwave_redirect");
      localStorage.removeItem("shopwave_redirect");
      setTimeout(() => {
        window.location.href = redirect || "index.html";
      }, 1000);
    } else {
      showToast(result.message || "Invalid credentials. Try demo@shopwave.com / demo1234", "error");
      btn.textContent = "Sign In";
      btn.disabled = false;
    }
  }, 600);
};

// ─── Handle Register submission 
const handleRegister = () => {
  const name = document.getElementById("regName")?.value.trim();
  const email = document.getElementById("regEmail")?.value.trim();
  const password = document.getElementById("regPassword")?.value;
  const confirm = document.getElementById("regPasswordConfirm")?.value;
  const agreed = document.getElementById("agreeTerms")?.checked;
  const btn = document.getElementById("registerBtn");

  // Validation
  if (!name || !email || !password) {
    showToast("Please fill in all fields.", "warning");
    return;
  }
  if (name.length < 2) {
    showToast("Name must be at least 2 characters.", "warning");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast("Please enter a valid email address.", "warning");
    return;
  }
  if (password.length < 6) {
    showToast("Password must be at least 6 characters.", "warning");
    return;
  }
  if (password !== confirm) {
    showToast("Passwords do not match.", "warning");
    return;
  }
  if (!agreed) {
    showToast("Please agree to the Terms of Service.", "warning");
    return;
  }

  btn.textContent = "Creating account…";
  btn.disabled = true;

  setTimeout(() => {
    const result = registerUser(name, email, password);
    if (result.success) {
      showToast(`Account created! Welcome, ${result.user.name}! 🎊`, "success");
      const redirect = localStorage.getItem("shopwave_redirect");
      localStorage.removeItem("shopwave_redirect");
      setTimeout(() => {
        window.location.href = redirect || "index.html";
      }, 1200);
    } else {
      showToast(result.message, "error");
      btn.textContent = "Create Account";
      btn.disabled = false;
    }
  }, 700);
};

// ─── Redirect if already logged in 
document.addEventListener("DOMContentLoaded", () => {
  if (isLoggedIn()) {
    const user = getCurrentUser();
    showToast(`You're already signed in as ${user.name}.`, "info");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1500);
  }

  // Allow Enter key on login form
  const loginPassword = document.getElementById("loginPassword");
  if (loginPassword) {
    loginPassword.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handleSignIn();
    });
  }

  const regConfirm = document.getElementById("regPasswordConfirm");
  if (regConfirm) {
    regConfirm.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handleRegister();
    });
  }
});