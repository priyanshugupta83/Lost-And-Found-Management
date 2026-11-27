
// Demo project authentication using browser localStorage

const ADMIN_EMAIL = "admin@lostfound.com";
const ADMIN_PASSWORD = "Admin123!";

function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser") || "null");
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

// Create demo admin account once
(function setupAdmin() {
  const users = getUsers();
  const exists = users.some(user => user.email === ADMIN_EMAIL);

  if (!exists) {
    users.push({
      id: "admin",
      name: "Administrator",
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "admin"
    });
    saveUsers(users);
  }
})();

// Registration
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("authMessage");

    if (password.length < 6) {
      message.textContent = "Password must be at least 6 characters.";
      message.className = "message error";
      return;
    }

    if (password !== confirmPassword) {
      message.textContent = "Passwords do not match.";
      message.className = "message error";
      return;
    }

    const users = getUsers();

    if (users.some(user => user.email === email)) {
      message.textContent = "This email is already registered.";
      message.className = "message error";
      return;
    }

    const newUser = {
      id: "user_" + Date.now(),
      name,
      email,
      password,
      role: "user"
    };

    users.push(newUser);
    saveUsers(users);

    message.textContent = "Registration successful! Redirecting to login...";
    message.className = "message success";

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1000);
  });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("authMessage");

    const user = getUsers().find(
      item => item.email === email && item.password === password
    );

    if (!user) {
      message.textContent = "Invalid email or password.";
      message.className = "message error";
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }));

    message.textContent = "Login successful!";
    message.className = "message success";

    setTimeout(() => {
      window.location.href = user.role === "admin"
        ? "admin.html"
        : "dashboard.html";
    }, 500);
  });
}

// Update common navigation links
document.addEventListener("DOMContentLoaded", function() {
  const user = getCurrentUser();

  const loginLink = document.getElementById("loginLink");
  const registerLink = document.getElementById("registerLink");
  const dashboardLink = document.getElementById("dashboardLink");
  const logoutBtn = document.getElementById("logoutBtn");

  if (user) {
    if (loginLink) loginLink.classList.add("hidden");
    if (registerLink) registerLink.classList.add("hidden");
    if (dashboardLink) {
      dashboardLink.classList.remove("hidden");
      dashboardLink.href = user.role === "admin" ? "admin.html" : "dashboard.html";
    }
    if (logoutBtn) logoutBtn.classList.remove("hidden");
  }
});
