
const currentUser = getCurrentUser();
const isAdminPage = window.location.pathname.endsWith("admin.html");

if (
  !currentUser ||
  (isAdminPage && currentUser.role !== "admin") ||
  (!isAdminPage && currentUser.role !== "user")
) {
  window.location.href = "login.html";
} else {
  const items = JSON.parse(localStorage.getItem("items") || "[]");
  const users = JSON.parse(localStorage.getItem("users") || "[]");

  function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  if (!isAdminPage) {
    document.getElementById("welcomeText").textContent =
      "Welcome, " + currentUser.name + "! Here are your reports.";

    const myItems = items.filter(item => item.userId === currentUser.id);

    document.getElementById("totalCount").textContent = myItems.length;
    document.getElementById("lostCount").textContent =
      myItems.filter(item => item.type === "Lost").length;
    document.getElementById("foundCount").textContent =
      myItems.filter(item => item.type === "Found").length;

    const tbody = document.getElementById("myReports");

    if (myItems.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty">You have not submitted any reports yet.</td></tr>';
    } else {
      tbody.innerHTML = myItems.slice().reverse().map(item => `
        <tr>
          <td>${safe(item.title)}</td>
          <td>${safe(item.type)}</td>
          <td>${safe(item.location)}</td>
          <td>${safe(item.date)}</td>
          <td>${safe(item.status || "Open")}</td>
        </tr>
      `).join("");
    }
  }

  if (isAdminPage) {
    document.getElementById("userCount").textContent =
      users.filter(user => user.role === "user").length;

    document.getElementById("adminTotalCount").textContent = items.length;
    document.getElementById("adminLostCount").textContent =
      items.filter(item => item.type === "Lost").length;
    document.getElementById("adminFoundCount").textContent =
      items.filter(item => item.type === "Found").length;

    const reportsBody = document.getElementById("allReports");

    if (items.length === 0) {
      reportsBody.innerHTML = '<tr><td colspan="7" class="empty">No reports submitted yet.</td></tr>';
    } else {
      reportsBody.innerHTML = items.slice().reverse().map(item => `
        <tr>
          <td>${safe(item.title)}</td>
          <td>${safe(item.type)}</td>
          <td>${safe(item.userName || "Unknown")}</td>
          <td>${safe(item.location)}</td>
          <td>${safe(item.date)}</td>
          <td>${safe(item.status || "Open")}</td>
          <td><button class="small-btn" onclick="deleteReport('${safe(item.id)}')">Delete</button></td>
        </tr>
      `).join("");
    }

    const usersBody = document.getElementById("allUsers");
    const normalUsers = users.filter(user => user.role === "user");

    if (normalUsers.length === 0) {
      usersBody.innerHTML = '<tr><td colspan="3" class="empty">No registered users yet.</td></tr>';
    } else {
      usersBody.innerHTML = normalUsers.map(user => `
        <tr>
          <td>${safe(user.name)}</td>
          <td>${safe(user.email)}</td>
          <td>${safe(user.role)}</td>
        </tr>
      `).join("");
    }
  }
}

function deleteReport(id) {
  if (!confirm("Are you sure you want to delete this report?")) return;

  const user = getCurrentUser();
  if (!user || user.role !== "admin") {
    window.location.href = "login.html";
    return;
  }

  const items = JSON.parse(localStorage.getItem("items") || "[]");
  const updatedItems = items.filter(item => item.id !== id);
  localStorage.setItem("items", JSON.stringify(updatedItems));

  window.location.reload();
}
