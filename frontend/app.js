// Configuration
const API_BASE_URL = "http://localhost:3000/api/v1";
let authToken = localStorage.getItem("authToken");

// ============ AUTHENTICATION ============

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showMessage("Email and password required", "error");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      authToken = data.token;
      localStorage.setItem("authToken", authToken);
      showMessage("✓ Login successful!", "success");
      displayToken(authToken);
      loadUsers();
    } else {
      showMessage(data.error || "Login failed", "error");
    }
  } catch (error) {
    showMessage("Error: " + error.message, "error");
  }
}

async function register() {
  const email = prompt("Enter email:");
  if (!email) return;

  const password = prompt("Enter password (min 6 chars):");
  if (!password) return;

  const confirmPassword = prompt("Confirm password:");
  if (confirmPassword !== password) {
    showMessage("Passwords do not match", "error");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, confirmPassword })
    });

    const data = await response.json();

    if (response.ok) {
      showMessage("✓ Registration successful! Please login.", "success");
      document.getElementById("email").value = email;
      document.getElementById("password").value = password;
    } else {
      showMessage(data.error || "Registration failed", "error");
    }
  } catch (error) {
    showMessage("Error: " + error.message, "error");
  }
}

function logout() {
  authToken = null;
  localStorage.removeItem("authToken");
  document.getElementById("tokenDisplay").style.display = "none";
  document.getElementById("email").value = "";
  document.getElementById("password").value = "";
  showMessage("✓ Logged out successfully", "success");
  loadUsers();
}

function displayToken(token) {
  document.getElementById("tokenDisplay").style.display = "block";
  document.getElementById("tokenValue").textContent = token;
}

function copyToken() {
  const token = document.getElementById("tokenValue").textContent;
  navigator.clipboard.writeText(token).then(() => {
    showMessage("✓ Token copied to clipboard!", "success");
  });
}

// ============ USER OPERATIONS ============

async function loadUsers() {
  const usersList = document.getElementById("usersList");
  usersList.innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading users...</p></div>';

  try {
    const response = await fetch(`${API_BASE_URL}/users?page=1&limit=10`);
    const data = await response.json();

    if (response.ok && data.data && data.data.length > 0) {
      usersList.innerHTML = `
        <p style="color: #666; margin: 10px 0; font-size: 14px;">
          Showing ${data.data.length} of ${data.pagination.total} users
        </p>
        ${data.data.map(user => `
          <div class="user-card">
            <div class="user-info">
              <h3>${escapeHtml(user.name || 'N/A')}</h3>
              <p>📧 ${escapeHtml(user.email)}</p>
              <p>🕐 Created: ${new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            <div class="user-actions">
              <button onclick="deleteUser(${user.id})">Delete</button>
            </div>
          </div>
        `).join("")}
      `;
    } else {
      usersList.innerHTML = "<div class=\"empty\">No users found. Create one to get started!</div>";
    }
  } catch (error) {
    usersList.innerHTML = `<div class="error">Error loading users: ${error.message}</div>`;
  }
}

async function createUser() {
  const name = document.getElementById("newName").value;
  const email = document.getElementById("newEmail").value;

  if (!name || !email) {
    showMessage("Name and email required", "error");
    return;
  }

  if (!authToken) {
    showMessage("Please login first to create users", "error");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${authToken}`
      },
      body: JSON.stringify({ name, email })
    });

    const data = await response.json();

    if (response.ok) {
      showMessage("✓ User created successfully!", "success");
      document.getElementById("newName").value = "";
      document.getElementById("newEmail").value = "";
      loadUsers();
    } else {
      showMessage(data.error || "Error creating user", "error");
    }
  } catch (error) {
    showMessage("Error: " + error.message, "error");
  }
}

async function deleteUser(userId) {
  if (!authToken) {
    showMessage("Please login first", "error");
    return;
  }

  if (!confirm("Are you sure you want to delete this user?")) return;

  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${authToken}` }
    });

    if (response.ok) {
      showMessage("✓ User deleted successfully!", "success");
      loadUsers();
    } else {
      const data = await response.json();
      showMessage(data.error || "Error deleting user", "error");
    }
  } catch (error) {
    showMessage("Error: " + error.message, "error");
  }
}

// ============ UTILITIES ============

function showMessage(text, type) {
  const messageDiv = document.getElementById("message");
  messageDiv.className = type;
  messageDiv.textContent = text;
  messageDiv.style.display = "block";

  setTimeout(() => {
    messageDiv.textContent = "";
    messageDiv.style.display = "none";
  }, 4000);
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ============ PAGE INITIALIZATION ============

window.addEventListener("load", () => {
  console.log("App loaded");
  console.log("API Base URL:", API_BASE_URL);
  console.log("Authenticated:", !!authToken);

  loadUsers();
  if (authToken) {
    displayToken(authToken);
    showMessage("✓ You are logged in", "success");
  }
});
