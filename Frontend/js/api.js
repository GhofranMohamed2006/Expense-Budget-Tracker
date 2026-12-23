// ===============================
// Pennywise API client (shared by every page)
// Everything lives under the global `PW` object so it can never
// collide with the const/let names used inside each page script.
// ===============================
(function () {
  // Change this ONE line (or set window.PENNYWISE_API_BASE before this
  // script loads) when the backend is deployed somewhere else.
  const API_BASE = (window.PENNYWISE_API_BASE || "https://pennywise-api.runasp.net").replace(/\/$/, "");
  const PUBLIC_PAGES = ["", "index.html", "login.html", "register.html"];

  // Backend enums are numbers unless JsonStringEnumConverter is enabled.
  // These helpers accept BOTH forms so the frontend works either way.
  const TYPE_NAMES = ["income", "expense", "transfer"];
  const TYPE_IDS = { income: 0, expense: 1, transfer: 2 };

  function typeKey(value) {
    if (typeof value === "number") return TYPE_NAMES[value] || "expense";
    return String(value || "").toLowerCase();
  }

  // CategoryType: Income = 0, Expense = 1  ->  "Income" | "Expense"
  function catTypeName(value) {
    return value === 0 || String(value).toLowerCase() === "income" ? "Income" : "Expense";
  }

  class ApiError extends Error {
    constructor(status, message, data) {
      super(message);
      this.status = status;
      this.data = data;
    }
  }

  function getToken() {
    return localStorage.getItem("token");
  }

  function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
}

function updateUserProfile() {
  const user = getCurrentUser();
  const fullName = user.fullName || user.email || "User";

  document.querySelectorAll(".user-info h4").forEach(element => {
    element.textContent = fullName;
  });

  document.querySelectorAll(".user-avatar").forEach(element => {
    const initials = fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0])
      .join("")
      .toUpperCase();

    element.textContent = initials || "U";
  });
}

  function loginUrl() {
    return location.pathname.includes("/pages/") ? "login.html" : "pages/login.html";
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    location.href = loginUrl();
  }

  function requireAuth() {
    if (!getToken()) location.replace(loginUrl());
  }

  // Turns ProblemDetails / ValidationProblemDetails / { message } into one string
  function extractMessage(data, status) {
    if (data && typeof data === "object") {
      if (data.errors && typeof data.errors === "object") {
        const all = Object.values(data.errors).flat();
        if (all.length) return all.join(" ");
      }
      if (data.detail) return data.detail;
      if (data.message) return data.message;
      if (data.title) return data.title;
    }
    if (typeof data === "string" && data) return data;
    return "Request failed (" + status + ").";
  }

  async function apiFetch(path, options = {}) {
    const headers = { Accept: "application/json" };
    const token = getToken();
    if (token) headers.Authorization = "Bearer " + token;
    if (options.body !== undefined) headers["Content-Type"] = "application/json";

    let response;
    try {
      response = await fetch(API_BASE + path, {
        method: options.method || "GET",
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined
      });
    } catch (error) {
      throw new ApiError(
        0,
        "Cannot reach the server. Make sure the API is running and its HTTPS certificate is trusted."
      );
    }

    if (response.status === 204) return null;

    const text = await response.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch { data = text; }
    }

    if (!response.ok) {
      // Expired / invalid token -> back to login (but not for a failed login itself)
      if (response.status === 401 && token) logout();
      throw new ApiError(response.status, extractMessage(data, response.status), data);
    }
    return data;
  }

  // A transaction must belong to an account, but the UI has no accounts screen.
  // So we use the first active account and create "Main Account" for new users.
  let cachedAccountId = null;
  async function getDefaultAccountId() {
    if (cachedAccountId) return cachedAccountId;
    const accounts = await apiFetch("/api/accounts");
    let account = accounts.find(item => item.isActive);
    if (!account) {
      account = await apiFetch("/api/accounts", {
        method: "POST",
        body: { name: "Main Account", accountType: 0, openingBalance: 0 }
      });
    }
    cachedAccountId = account.id;
    return cachedAccountId;
  }

  // Category icons are UI-only (the backend does not store them),
  // so the chosen icon is remembered per category id in the browser.
  const DEFAULT_ICONS = {
    food: "utensils", shopping: "shopping-bag", transportation: "car",
    health: "heart-pulse", education: "graduation-cap", entertainment: "gamepad-2",
    salary: "briefcase", freelance: "wallet", bills: "receipt", rent: "house", other: "circle-dollar-sign"
  };

  function readIconMap() {
    try { return JSON.parse(localStorage.getItem("pennywiseCategoryIcons")) || {}; }
    catch { return {}; }
  }
  function categoryIcon(category) {
    return readIconMap()[category.id] ||
      DEFAULT_ICONS[String(category.name).toLowerCase()] || "tag";
  }
  function saveCategoryIcon(id, icon) {
    const map = readIconMap();
    map[id] = icon;
    localStorage.setItem("pennywiseCategoryIcons", JSON.stringify(map));
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[ch]);
  }

  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-EG", {
      style: "currency", currency: "EGP", minimumFractionDigits: 2
    }).format(amount || 0);
  }

  window.PW = {
    API_BASE, TYPE_IDS, ApiError,
    typeKey, catTypeName, getToken, logout, requireAuth,
    getCurrentUser, updateUserProfile,
    apiFetch, getDefaultAccountId,
    categoryIcon, saveCategoryIcon, escapeHTML, formatCurrency
  };

  // "Log Out" links must clear the session, not just navigate
  document.addEventListener("click", function (event) {
    const link = event.target.closest(".logout-link");
    if (!link) return;
    event.preventDefault();
    logout();
  });

  // Every page except landing / login / register needs a logged-in user
  const page = location.pathname.split("/").pop();
  if (!PUBLIC_PAGES.includes(page)) requireAuth();
    // Update header name and avatar on every protected page
  updateUserProfile();
})();
