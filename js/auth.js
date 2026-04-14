/**
 * auth.js
 * Demo authentication system using localStorage.
 * Handles login, logout, registration, and session management.
 */

// ─── Constants 
const AUTH_KEY = "shopwave_user";
const USERS_KEY = "shopwave_users";

// ─── Seed a default user for demo purposes 
const initDefaultUser = () => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  if (!users.find((u) => u.email === "demo@shopwave.com")) {
    users.push({
      id: 1,
      name: "Tomas Demo",
      email: "demo@shopwave.com",
      password: "demo1234",
      avatar: "TD",
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

// ─── Get current logged-in user 
const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
};

// ─── Check if user is logged in 
const isLoggedIn = () => {
  return getCurrentUser() !== null;
};

// ─── Login function 
const loginUser = (email, password) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (user) {
    // Don't store password in session
    const sessionUser = { id: user.id, name: user.name, email: user.email, avatar: user.avatar };
    localStorage.setItem(AUTH_KEY, JSON.stringify(sessionUser));
    return { success: true, user: sessionUser };
  }
  return { success: false, message: "Invalid email or password." };
};

// ─── Register function 
const registerUser = (name, email, password) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");

  if (users.find((u) => u.email === email)) {
    return { success: false, message: "An account with this email already exists." };
  }

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const newUser = {
    id: Date.now(),
    name,
    email,
    password,
    avatar: initials,
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email, avatar: newUser.avatar };
  localStorage.setItem(AUTH_KEY, JSON.stringify(sessionUser));
  return { success: true, user: sessionUser };
};

// ─── Logout function 
const logoutUser = () => {
  localStorage.removeItem(AUTH_KEY);
  // Redirect to login page
  window.location.href = "login.html";
};

// ─── Update navbar UI based on auth state 
const updateAuthUI = () => {
  const user = getCurrentUser();
  const authBtn = document.getElementById("authBtn");
  const userMenu = document.getElementById("userMenu");
  const userNameEl = document.getElementById("userName");

  if (!authBtn) return;

  if (user) {
    authBtn.textContent = user.avatar || user.name.slice(0, 2).toUpperCase();
    authBtn.classList.add("logged-in");
    if (userNameEl) userNameEl.textContent = user.name;
    if (userMenu) userMenu.classList.remove("hidden");
  } else {
    authBtn.textContent = "Sign In";
    authBtn.classList.remove("logged-in");
    if (userMenu) userMenu.classList.add("hidden");
  }
};

// ─── Require auth (redirect to login if not logged in) 
const requireAuth = (redirectBack = false) => {
  if (!isLoggedIn()) {
    const currentPage = window.location.pathname.split("/").pop();
    if (redirectBack) {
      localStorage.setItem("shopwave_redirect", currentPage);
    }
    window.location.href = "login.html";
    return false;
  }
  return true;
};

// ─── Initialize auth on page load 
document.addEventListener("DOMContentLoaded", () => {
  initDefaultUser();
  updateAuthUI();

  // Logout button handler
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logoutUser();
    });
  }

  // Auth button click (sign in / profile toggle)
  const authBtn = document.getElementById("authBtn");
  if (authBtn) {
    authBtn.addEventListener("click", () => {
      if (!isLoggedIn()) {
        window.location.href = "login.html";
      } else {
        const dropdown = document.getElementById("authDropdown");
        if (dropdown) dropdown.classList.toggle("open");
      }
    });
  }

  // Close dropdown when clicking outside
  document.addEventListener("click", (e) => {
    const dropdown = document.getElementById("authDropdown");
    const authBtn = document.getElementById("authBtn");
    if (dropdown && authBtn && !dropdown.contains(e.target) && !authBtn.contains(e.target)) {
      dropdown.classList.remove("open");
    }
  });
});