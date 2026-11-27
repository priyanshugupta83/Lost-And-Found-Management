
const welcomePage = document.getElementById("welcomePage");
const portalPage = document.getElementById("portalPage");

const itemForm = document.getElementById("itemForm");
const itemsList = document.getElementById("itemsList");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

function getItems() {
  return JSON.parse(localStorage.getItem("items") || "[]");
}

function saveItems(items) {
  localStorage.setItem("items", JSON.stringify(items));
}

function updateHomePage() {
  const user = getCurrentUser();

  const loginLink = document.getElementById("loginLink");
  const registerLink = document.getElementById("registerLink");
  const dashboardLink = document.getElementById("dashboardLink");
  const logoutBtn = document.getElementById("logoutBtn");
  const howLink = document.getElementById("howLink");

  if (user) {
    welcomePage.classList.add("hidden");
    portalPage.classList.remove("hidden");

    loginLink.classList.add("hidden");
    registerLink.classList.add("hidden");
    dashboardLink.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");

    dashboardLink.href =
      user.role === "admin" ? "admin.html" : "dashboard.html";

    document.getElementById("portalUserName").textContent = user.name;
  } else {
    welcomePage.classList.remove("hidden");
    portalPage.classList.add("hidden");

    loginLink.classList.remove("hidden");
    registerLink.classList.remove("hidden");
    dashboardLink.classList.add("hidden");
    logoutBtn.classList.add("hidden");
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function showItems() {
  if (!itemsList || !getCurrentUser()) return;

  const search = searchInput.value.toLowerCase().trim();
  const filter = filterType.value;

  const filteredItems = getItems().filter(item => {
    const matchesSearch =
      item.title.toLowerCase().includes(search) ||
      item.location.toLowerCase().includes(search) ||
      item.description.toLowerCase().includes(search);

    const matchesType = filter === "All" || item.type === filter;

    return matchesSearch && matchesType;
  });

  if (filteredItems.length === 0) {
    itemsList.innerHTML =
      '<p class="empty">No reports found. Try another search.</p>';
    return;
  }

  itemsList.innerHTML = filteredItems.slice().reverse().map(item => `
    <article class="item-card">
      <span class="item-tag ${item.type === "Found" ? "found" : ""}">
        ${escapeHTML(item.type)}
      </span>
      <h3>${escapeHTML(item.title)}</h3>
      <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
      <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>
      <p>${escapeHTML(item.description)}</p>
      <p><strong>Status:</strong> ${escapeHTML(item.status || "Open")}</p>
    </article>
  `).join("");
}

if (itemForm) {
  itemForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const user = getCurrentUser();

    if (!user) {
      window.location.href = "login.html";
      return;
    }

    const newItem = {
      id: "item_" + Date.now(),
      userId: user.id,
      userName: user.name,
      type: document.getElementById("itemType").value,
      title: document.getElementById("itemTitle").value.trim(),
      location: document.getElementById("itemLocation").value.trim(),
      date: document.getElementById("itemDate").value,
      description: document.getElementById("itemDescription").value.trim(),
      status: "Open"
    };

    const items = getItems();
    items.push(newItem);
    saveItems(items);

    itemForm.reset();

    const message = document.getElementById("formMessage");
    message.textContent = "Your report has been submitted successfully.";
    message.className = "message success";

    showItems();
  });
}

if (searchInput) {
  searchInput.addEventListener("input", showItems);
}

if (filterType) {
  filterType.addEventListener("change", showItems);
}

updateHomePage();
showItems();
