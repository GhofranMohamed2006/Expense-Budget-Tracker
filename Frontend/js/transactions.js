// Localization
const currentLanguage = localStorage.getItem("language") || "English";
const isArabic = currentLanguage === "Arabic";
const transactionTexts = {
  English: {
    noNotes: "No additional notes",
    income: "Income",
    expense: "Expense",
    transfer: "Transfer",
    edit: "Edit transaction",
    delete: "Delete transaction",
    addTitle: "Add Transaction",
    save: "Save Transaction",
    editTitle: "Edit Transaction",
    update: "Update Transaction",
    selectCategory: "Select Category",
    invalidDetails: "Please enter valid transaction details.",
    confirmDelete: "Are you sure you want to delete this transaction?",
    loadError: "Could not load your transactions."
  },
  Arabic: {
    noNotes: "لا توجد ملاحظات إضافية",
    income: "دخل",
    expense: "مصروف",
    transfer: "تحويل",
    edit: "تعديل المعاملة",
    delete: "حذف المعاملة",
    addTitle: "إضافة معاملة",
    save: "حفظ المعاملة",
    editTitle: "تعديل المعاملة",
    update: "تحديث المعاملة",
    selectCategory: "اختر التصنيف",
    invalidDetails: "من فضلك أدخل بيانات معاملة صحيحة.",
    confirmDelete: "هل أنت متأكد أنك تريد حذف هذه المعاملة؟",
    loadError: "تعذر تحميل المعاملات."
  }
};

const categoryTranslations = {
  Salary: "الراتب",
  Freelance: "عمل حر",
  Food: "طعام",
  Shopping: "تسوق",
  Transportation: "مواصلات",
  Entertainment: "ترفيه",
  Health: "صحة",
  Education: "تعليم",
  Bills: "فواتير",
  Rent: "إيجار",
  Other: "أخرى"
};
function transactionText(key) {
  return transactionTexts[currentLanguage]?.[key] ||
    transactionTexts.English[key] ||
    key;
}
function displayCategory(category) {
  if (!isArabic) return category;
  return categoryTranslations[category] || category;
}

// Data (loaded from the API)
let transactions = [];
let categories = [];

// DOM Elements
const tableBody = document.getElementById("transactionsTableBody");
const emptyState = document.getElementById("emptyState");
const modal = document.getElementById("transactionModal");
const transactionForm = document.getElementById("transactionForm");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");
const typeSelect = document.getElementById("transactionType");
const categorySelect = document.getElementById("transactionCategory");
const saveBtn = document.getElementById("saveTransactionBtn");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
let editingId = null;

// The backend has no "note" field (only Description), so the note box is hidden
const noteInput = document.getElementById("transactionNote");
if (noteInput && noteInput.parentElement) noteInput.parentElement.hidden = true;

// Format Currency
function formatCurrency(amount) {
  return PW.formatCurrency(amount);
}

// Format Date (input is always YYYY-MM-DD)
function formatDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Map an API transaction to the shape the UI uses
function normalizeTransaction(item) {
  return {
    id: item.id,
    description: item.description || "",
    category: item.categoryName || "—",
    categoryId: item.categoryId,
    type: PW.typeKey(item.type),
    amount: Number(item.amount),
    date: String(item.transactionDate).slice(0, 10),
    note: item.accountName || ""
  };
}

// ---- API ----
async function loadTransactions() {
  // The API caps pageSize at 100, so read page by page
  const all = [];
  for (let page = 1; page <= 50; page++) {
    const rows = await PW.apiFetch(
      "/api/transactions?pageNumber=" + page + "&pageSize=100"
    );
    all.push(...rows);
    if (rows.length < 100) break;
  }
  transactions = all.map(normalizeTransaction);
}

async function loadCategories() {
  categories = await PW.apiFetch("/api/categories");
  fillCategoryFilter();
  fillCategorySelect();
}

function fillCategoryFilter() {
  const names = [...new Set(categories.map(item => item.name))];
  const allOption = categoryFilter.querySelector('option[value="all"]');
  categoryFilter.innerHTML = "";
  if (allOption) categoryFilter.appendChild(allOption);
  names.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = displayCategory(name);
    categoryFilter.appendChild(option);
  });
}

// Category list depends on the selected type (income / expense)
function fillCategorySelect(selectedId = "") {
  const wanted = typeSelect.value === "income" ? "Income" : "Expense";
  categorySelect.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = transactionText("selectCategory");
  categorySelect.appendChild(placeholder);
  categories
    .filter(item => PW.catTypeName(item.type) === wanted)
    .forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = displayCategory(item.name);
      categorySelect.appendChild(option);
    });
  categorySelect.value = selectedId ? String(selectedId) : "";
}

// Update Summary
function updateSummary() {
  const totalIncome = transactions
    .filter(transaction => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const totalExpenses = transactions
    .filter(transaction => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const netBalance = totalIncome - totalExpenses;
  document.getElementById("incomeTotal").textContent =
    formatCurrency(totalIncome);
  document.getElementById("expenseTotal").textContent =
    formatCurrency(totalExpenses);
  document.getElementById("netBalance").textContent =
    formatCurrency(netBalance);
  document.getElementById("transactionCount").textContent =
    transactions.length;
}

// Display Transactions
function displayTransactions(data) {
  tableBody.innerHTML = "";
  if (data.length === 0) {
    emptyState.hidden = false;
    lucide.createIcons();
    return;
  }
  emptyState.hidden = true;
  data.forEach(transaction => {
    const row = document.createElement("tr");
    const amountClass =
      transaction.type === "income" ? "income-amount" : "expense-amount";
    const amountSign =
      transaction.type === "income" ? "+" : transaction.type === "expense" ? "-" : "";
    const translatedType = transactionText(transaction.type);
    // Transfers cannot change category, so they are not editable here
    const editButton = transaction.type === "transfer" ? "" : `
          <button
            class="action-btn edit-btn"
            data-action="edit"
            data-id="${transaction.id}"
            aria-label="${transactionText("edit")}"
            title="${transactionText("edit")}"
          >
            <i data-lucide="pencil"></i>
          </button>`;
    row.innerHTML = `
      <td>
        <span class="transaction-description">
          ${PW.escapeHTML(transaction.description)}
        </span>
        <span class="transaction-note">
          ${PW.escapeHTML(transaction.note || transactionText("noNotes"))}
        </span>
      </td>
      <td>
        <span class="category-badge">
          ${PW.escapeHTML(displayCategory(transaction.category))}
        </span>
      </td>
      <td>
        <span class="type-badge type-${transaction.type}">
          ${translatedType}
        </span>
      </td>
      <td>${formatDate(transaction.date)}</td>
      <td class="${amountClass}">
        ${amountSign} ${formatCurrency(transaction.amount)}
      </td>
      <td>
        <div class="action-buttons">
          ${editButton}
          <button
            class="action-btn delete-btn"
            data-action="delete"
            data-id="${transaction.id}"
            aria-label="${transactionText("delete")}"
            title="${transactionText("delete")}"
          >
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });
  lucide.createIcons();
}

// Search and Filter
function filterTransactions() {
  const searchValue = searchInput.value.toLowerCase().trim();
  const selectedType = typeFilter.value;
  const selectedCategory = categoryFilter.value;
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch =
      transaction.description.toLowerCase().includes(searchValue) ||
      transaction.category.toLowerCase().includes(searchValue) ||
      displayCategory(transaction.category).toLowerCase().includes(searchValue);
    const matchesType =
      selectedType === "all" ||
      transaction.type === selectedType;
    const matchesCategory =
      selectedCategory === "all" ||
      transaction.category === selectedCategory;
    return matchesSearch && matchesType && matchesCategory;
  });
  displayTransactions(filteredTransactions);
}

// Open Modal
function openModal() {
  modal.classList.add("active");
  modalMessage.textContent = "";
}

// Close Modal
function closeModal() {
  modal.classList.remove("active");
  transactionForm.reset();
  typeSelect.disabled = false;
  fillCategorySelect();
  editingId = null;
  modalTitle.textContent = transactionText("addTitle");
  saveBtn.textContent = transactionText("save");
  modalMessage.textContent = "";
}

// Add Button
openModalBtn.addEventListener("click", function () {
  editingId = null;
  transactionForm.reset();
  typeSelect.disabled = false;
  fillCategorySelect();
  modalTitle.textContent = transactionText("addTitle");
  saveBtn.textContent = transactionText("save");
  openModal();
});

// Changing the type reloads the matching categories
typeSelect.addEventListener("change", function () {
  fillCategorySelect();
});

// Close Buttons
closeModalBtn.addEventListener("click", closeModal);
cancelModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", function (event) {
  if (event.target === modal) {
    closeModal();
  }
});

// Open Add Transaction Modal from Dashboard
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("add") === "true") {
  openModal();
}

// Add / Edit Transaction
transactionForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const description =
    document.getElementById("description").value.trim();
  const amount =
    Number(document.getElementById("amount").value);
  const type = typeSelect.value;
  const categoryId = Number(categorySelect.value);
  const date =
    document.getElementById("transactionDate").value;
  if (
    !description ||
    !categoryId ||
    !date ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    modalMessage.textContent = transactionText("invalidDetails");
    return;
  }

  saveBtn.disabled = true;
  try {
    if (editingId !== null) {
      // The API only allows changing category, amount, date and description
      await PW.apiFetch("/api/transactions/" + editingId, {
        method: "PUT",
        body: {
          categoryId,
          amount,
          transactionDate: date + "T00:00:00",
          description
        }
      });
    } else {
      const accountId = await PW.getDefaultAccountId();
      await PW.apiFetch("/api/transactions", {
        method: "POST",
        body: {
          accountId,
          categoryId,
          type: PW.TYPE_IDS[type],
          amount,
          transactionDate: date + "T00:00:00",
          description
        }
      });
    }
    await loadTransactions();
    updateSummary();
    filterTransactions();
    closeModal();
  } catch (error) {
    modalMessage.textContent = error.message;
  } finally {
    saveBtn.disabled = false;
  }
});

// Edit / Delete
tableBody.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  if (action === "edit") {
    editTransaction(id);
  }
  if (action === "delete") {
    deleteTransaction(id);
  }
});

// Edit Transaction
function editTransaction(id) {
  const transaction = transactions.find(item => item.id === id);
  if (!transaction) return;
  editingId = id;
  document.getElementById("description").value = transaction.description;
  document.getElementById("amount").value = transaction.amount;
  typeSelect.value = transaction.type;
  typeSelect.disabled = true; // type cannot be changed after creation
  fillCategorySelect(transaction.categoryId);
  document.getElementById("transactionDate").value = transaction.date;
  modalTitle.textContent = transactionText("editTitle");
  saveBtn.textContent = transactionText("update");
  openModal();
}

// Delete Transaction
async function deleteTransaction(id) {
  const confirmed = confirm(transactionText("confirmDelete"));
  if (!confirmed) return;
  try {
    await PW.apiFetch("/api/transactions/" + id, { method: "DELETE" });
    await loadTransactions();
    updateSummary();
    filterTransactions();
  } catch (error) {
    alert(error.message);
  }
}

// Search Events
searchInput.addEventListener("input", filterTransactions);
typeFilter.addEventListener("change", filterTransactions);
categoryFilter.addEventListener("change", filterTransactions);

// Sidebar
if (sidebar && sidebarToggle) {
  sidebarToggle.addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });
}

// Initial Render
async function init() {
  try {
    await Promise.all([loadCategories(), loadTransactions()]);
  } catch (error) {
    emptyState.hidden = false;
    alert(transactionText("loadError") + " " + error.message);
  }
  updateSummary();
  filterTransactions();
  lucide.createIcons();
}
init();
