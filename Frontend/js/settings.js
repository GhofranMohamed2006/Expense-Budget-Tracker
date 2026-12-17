// Settings Elements
const settingsForm = document.getElementById("settingsForm");
const settingsMessage = document.getElementById("settingsMessage");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const currency = document.getElementById("currency");
const language = document.getElementById("language");
const theme = document.getElementById("theme");
const budgetNotifications = document.getElementById("budgetNotifications");
const transactionNotifications = document.getElementById("transactionNotifications");
const reportNotifications = document.getElementById("reportNotifications");
const currentPassword = document.getElementById("currentPassword");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");
const API_URL = "https://localhost:51342/api/settings";

// Show Message
function showMessage(message, type) {
  settingsMessage.textContent = message;
  settingsMessage.style.color =
    type === "success"
      ? "var(--color-secondary)"
      : "#ff8585";
}

// Load Settings from Backend
async function loadSettings() {
  const token = localStorage.getItem("token");
  if (!token) {
    showMessage("Please login first.", "error");
    return;
  }
  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      showMessage("Session expired. Please login again.", "error");
      return;
    }
    if (!response.ok) {
      throw new Error("Failed to load settings.");
    }
    language.value = data.language;
    theme.value = data.theme;
    budgetNotifications.checked = data.budgetNotifications;
    transactionNotifications.checked = data.transactionNotifications;
    reportNotifications.checked = data.reportNotifications;
    // Load Profile Data from Login
    const user = JSON.parse(localStorage.getItem("user")) || {};
    fullName.value = user.fullName || "";
    email.value = user.email || "";
    // Currency is EGP only
    currency.value = "EGP";
    applyTheme(data.theme);
    applyLanguage(data.language);
    localStorage.setItem("language", data.language);
  } catch (error) {
    showMessage(error.message, "error");
  }
}

// Save Settings to Backend
settingsForm.addEventListener("submit", async function(event) {
  event.preventDefault();
  // Validate Password Fields
  if (
    currentPassword.value ||
    newPassword.value ||
    confirmPassword.value
  ) {
    if (
      !currentPassword.value ||
      !newPassword.value ||
      !confirmPassword.value
    ) {
      showMessage("Please complete all password fields.", "error");
      return;
    }
    if (newPassword.value !== confirmPassword.value) {
      showMessage("New passwords do not match.", "error");
      return;
    }
    if (newPassword.value.length < 8) {
      showMessage("Password must be at least 8 characters.", "error");
      return;
    }
    showMessage("Password changes are not implemented yet.", "error");
    return;
  }
  const token = localStorage.getItem("token");
  if (!token) {
    showMessage("Please login first.", "error");
    return;
  }
  const settings = {
    language: language.value,
    theme: theme.value,
    budgetNotifications: budgetNotifications.checked,
    transactionNotifications: transactionNotifications.checked,
    reportNotifications: reportNotifications.checked
  };
  try {
    const response = await fetch(API_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(settings)
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      showMessage("Session expired. Please login again.", "error");
      return;
    }
    if (!response.ok) {
      const errorMessage = data.errors
        ? Object.values(data.errors).flat().join(" ")
        : "Failed to save settings.";
      throw new Error(errorMessage);
    }
    applyTheme(data.theme);
    applyLanguage(data.language);
    localStorage.setItem("language", data.language);
    showMessage("Settings saved successfully!", "success");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

// Reset Settings
// Reload the saved settings from Backend
settingsForm.addEventListener("reset", function(event) {
  event.preventDefault();
  currentPassword.value = "";
  newPassword.value = "";
  confirmPassword.value = "";
  loadSettings();
  showMessage("Settings restored.", "success");
});

// Preview Theme
theme.addEventListener("change", function() {
  applyTheme(theme.value);
});

// Sidebar Toggle
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
if (menuToggle && sidebar) {
  menuToggle.addEventListener("click", function() {
    sidebar.classList.toggle("open");
  });
}

// Initialize
loadSettings();
if (window.lucide) {
  lucide.createIcons();
}