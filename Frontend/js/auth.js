// ===============================
// Login & Register (connected to /api/auth)
// Requires api.js to be loaded first.
// ===============================

function saveSession(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify({
    userId: data.userId,
    fullName: data.fullName,
    email: data.email
  }));
}

function showMessage(element, text, isError) {
  element.textContent = text;
  element.style.color = isError ? "#ff7777" : "#6FB8E6";
}

// Already logged in? Skip the auth pages.
if (PW.getToken()) {
  window.location.replace("dashboard.html");
}

// Login Form
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");
    const submitButton = loginForm.querySelector("button[type='submit']");

    if (!email || !password) {
      showMessage(message, "Please fill in all fields.", true);
      return;
    }

    if (submitButton) submitButton.disabled = true;

    try {
      const data = await PW.apiFetch("/api/auth/login", {
        method: "POST",
        body: { email, password }
      });

      saveSession(data);
      showMessage(message, "Login successful!", false);
      window.location.href = "dashboard.html";
    } catch (error) {
      showMessage(message, error.message || "Invalid email or password.", true);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

// Register Form
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("registerMessage");
    const submitButton = registerForm.querySelector("button[type='submit']");

    if (fullName.length < 2) {
      showMessage(message, "Please enter your full name.", true);
      return;
    }

    if (password.length < 8) {
      showMessage(message, "Password must be at least 8 characters.", true);
      return;
    }

    if (password !== confirmPassword) {
      showMessage(message, "Passwords do not match.", true);
      return;
    }

    if (submitButton) submitButton.disabled = true;

    try {
      // The API returns a token on register, so the user is logged in immediately
      const data = await PW.apiFetch("/api/auth/register", {
        method: "POST",
        body: { fullName, email, password }
      });

      saveSession(data);
      showMessage(message, "Account created successfully!", false);
      window.location.href = "dashboard.html";
    } catch (error) {
      // 409 = email already registered, 400 = password rules (shown as returned by the API)
      showMessage(message, error.message, true);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
