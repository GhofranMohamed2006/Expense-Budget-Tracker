// Language
const currentLanguage = localStorage.getItem("language") || "English";
const isArabic = currentLanguage === "Arabic";

// Dynamic Translations
const budgetTexts = {
  English: {
    overBudget: "Over Budget",
    nearLimit: "Near Limit",
    onTrack: "On Track",
    left: "left",
    over: "over",
    edit: "Edit budget",
    delete: "Delete budget",
    create: "Create New Budget",
    save: "Save Budget",
    editTitle: "Edit Budget",
    update: "Update Budget",
    selectCategory: "Select a category",
    overall: "Overall Budget",
    invalid: "Please enter valid budget information.",
    confirmDelete: "Are you sure you want to delete this budget?",
    loadError: "Could not load budgets."
  },

  Arabic: {
    overBudget: "تجاوز الميزانية",
    nearLimit: "اقترب من الحد",
    onTrack: "ضمن الحد",
    left: "متبقي",
    over: "زيادة",
    edit: "تعديل الميزانية",
    delete: "حذف الميزانية",
    create: "إنشاء ميزانية جديدة",
    save: "حفظ الميزانية",
    editTitle: "تعديل الميزانية",
    update: "تحديث الميزانية",
    selectCategory: "اختر التصنيف",
    overall: "ميزانية عامة",
    invalid: "من فضلك أدخل بيانات ميزانية صحيحة.",
    confirmDelete: "هل أنت متأكد أنك تريد حذف هذه الميزانية؟",
    loadError: "تعذر تحميل الميزانيات."
  }
};
const texts = budgetTexts[currentLanguage] || budgetTexts.English;

// Category Translations
const categoryTranslations = {
  Food: "طعام",
  Shopping: "تسوق",
  Transportation: "مواصلات",
  Entertainment: "ترفيه",
  Bills: "فواتير",
  Rent: "إيجار",
  Health: "صحة",
  Education: "تعليم",
  Other: "أخرى"
};

function displayCategory(category) {
  return isArabic
    ? categoryTranslations[category] || category
    : category;
}

const monthNamesEn = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];
const monthNamesAr = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

// The API stores budgets per month, so this page shows the current month
const now = new Date();
const currentMonth = now.getMonth() + 1;
const currentYear = now.getFullYear();
const monthLabel =
  (isArabic ? monthNamesAr : monthNamesEn)[currentMonth - 1] + " " + currentYear;

// Budgets come from the API
let budgets = [];
let expenseCategories = [];
let editingBudgetId = null;

// DOM Elements
const budgetGrid = document.getElementById("budgetGrid");
const budgetModal = document.getElementById("budgetModal");
const budgetForm = document.getElementById("budgetForm");
const openBudgetModal = document.getElementById("openBudgetModal");
const closeBudgetModal = document.getElementById("closeBudgetModal");
const cancelBudgetModal = document.getElementById("cancelBudgetModal");
const emptyCreateBtn = document.getElementById("emptyCreateBtn");
const budgetFilter = document.getElementById("budgetFilter");
const budgetCategory = document.getElementById("budgetCategory");
const saveBudgetBtn = document.getElementById("saveBudgetBtn");

// The API has no "name" or "period" for a budget (it is category + amount
// for one month), so those two fields are hidden.
["budgetName", "budgetPeriod"].forEach(id => {
  const field = document.getElementById(id);
  if (field) {
    field.required = false;
    if (field.parentElement) field.parentElement.hidden = true;
  }
});

// Format Currency
function formatCurrency(amount) {
  return PW.formatCurrency(amount);
}

// Map an API budget to the shape the UI uses
function normalizeBudget(item) {
  return {
    id: item.id,
    categoryId: item.categoryId,
    category: item.categoryName || "",
    limit: Number(item.amount),
    spent: Number(item.spentAmount)
  };
}

async function loadBudgets() {
  const rows = await PW.apiFetch(
    "/api/budgetsapi?month=" + currentMonth + "&year=" + currentYear
  );
  budgets = rows.map(normalizeBudget);
}

async function loadCategories() {
  const rows = await PW.apiFetch("/api/categories?type=Expense");
  expenseCategories = rows;
  budgetCategory.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = texts.selectCategory;
  budgetCategory.appendChild(placeholder);
  rows.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = displayCategory(item.name);
    budgetCategory.appendChild(option);
  });
}

// Get Budget Status
function getBudgetStatus(budget) {
  const percentage = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
  if (percentage >= 100) {
    return {
      percentage,
      status: "over",
      label: texts.overBudget,
      progressClass: "progress-over",
      statusClass: "status-over"
    };
  }
  if (percentage >= 80) {
    return {
      percentage,
      status: "warning",
      label: texts.nearLimit,
      progressClass: "progress-warning",
      statusClass: "status-warning"
    };
  }
  return {
    percentage,
    status: "safe",
    label: texts.onTrack,
    progressClass: "progress-safe",
    statusClass: "status-safe"
  };
}

// Update Summary Cards
function updateSummary() {
  const totalBudget = budgets.reduce(
    (sum, budget) => sum + budget.limit, 0
  );
  const totalSpent = budgets.reduce(
    (sum, budget) => sum + budget.spent, 0
  );
  const remaining = totalBudget - totalSpent;
  document.getElementById("totalBudget").textContent =
    formatCurrency(totalBudget);
  document.getElementById("totalSpent").textContent =
    formatCurrency(totalSpent);
  document.getElementById("totalRemaining").textContent =
    formatCurrency(remaining);
  document.getElementById("totalRemaining").style.color =
    remaining < 0 ? "#E87979" : "";
  document.getElementById("budgetCount").textContent =
    budgets.length;
}

// Display Budget Cards
function displayBudgets(data = budgets) {
  budgetGrid.innerHTML = "";
  const emptyState = document.getElementById("budgetEmptyState");
  if (data.length === 0) {
    emptyState.hidden = false;
    lucide.createIcons();
    return;
  }
  emptyState.hidden = true;
  data.forEach(function (budget) {
    const result = getBudgetStatus(budget);
    const remaining = budget.limit - budget.spent;
    // Prevent progress bar from exceeding 100%
    const progressWidth = Math.min(result.percentage, 100);
    const title = budget.category
      ? displayCategory(budget.category)
      : texts.overall;
    const card = document.createElement("article");
    card.className = "budget-card";
    card.innerHTML = `
      <div class="budget-card-header">
        <div class="budget-info">
          <div class="budget-icon">
            <i data-lucide="wallet"></i>
          </div>
          <div>
            <h3>${PW.escapeHTML(title)}</h3>
            <p>${PW.escapeHTML(monthLabel)}</p>
          </div>
        </div>
        <div class="budget-actions">
          <button
            class="edit-budget"
            data-id="${budget.id}"
            aria-label="${texts.edit}"
            title="${texts.edit}"
          >
            <i data-lucide="pencil"></i>
          </button>
          <button
            class="delete-budget"
            data-id="${budget.id}"
            aria-label="${texts.delete}"
            title="${texts.delete}"
          >
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
      <div class="budget-amounts">
        <strong>${formatCurrency(budget.spent)}</strong>
        <span>of ${formatCurrency(budget.limit)}</span>
      </div>
      <div class="progress-track">
        <div
          class="progress-fill ${result.progressClass}"
          style="width: ${progressWidth}%"
        ></div>
      </div>
      <div class="budget-footer">
        <span class="budget-status ${result.statusClass}">
          ${result.label} · ${Math.round(result.percentage)}%
        </span>
        <span class="budget-remaining">
          ${
            remaining >= 0
              ? formatCurrency(remaining) + " " + texts.left
              : formatCurrency(Math.abs(remaining)) + " " + texts.over
          }
        </span>
      </div>
    `;
    budgetGrid.appendChild(card);
  });
  lucide.createIcons();
}

// Filter Budgets
function filterBudgets() {
  const selectedStatus = budgetFilter.value;
  if (selectedStatus === "all") {
    displayBudgets(budgets);
    return;
  }
  const filteredBudgets = budgets.filter(function (budget) {
    return getBudgetStatus(budget).status === selectedStatus;
  });
  displayBudgets(filteredBudgets);
}

// Open and Close Modal
function openModal() {
  budgetForm.reset();
  editingBudgetId = null;
  budgetCategory.disabled = false;
  document.getElementById("modalTitle").textContent =
    texts.create;
  saveBudgetBtn.textContent =
    texts.save;
  budgetModal.classList.add("show");
}
function closeModal() {
  budgetModal.classList.remove("show");
  budgetForm.reset();
  budgetCategory.disabled = false;
  editingBudgetId = null;
}
openBudgetModal.addEventListener("click", openModal);
emptyCreateBtn.addEventListener("click", openModal);
closeBudgetModal.addEventListener("click", closeModal);
cancelBudgetModal.addEventListener("click", closeModal);
budgetModal.addEventListener("click", function (event) {
  if (event.target === budgetModal) {
    closeModal();
  }
});

// Add or Update Budget
budgetForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const categoryId = Number(budgetCategory.value);
  const limit = Number(document.getElementById("budgetLimit").value);
  if (
    (editingBudgetId === null && !categoryId) ||
    !Number.isFinite(limit) ||
    limit <= 0
  ) {
    alert(texts.invalid);
    return;
  }

  saveBudgetBtn.disabled = true;
  try {
    if (editingBudgetId !== null) {
      // Only the amount can be edited
      await PW.apiFetch("/api/budgetsapi/" + editingBudgetId, {
        method: "PUT",
        body: { amount: limit }
      });
    } else {
      await PW.apiFetch("/api/budgetsapi", {
        method: "POST",
        body: {
          categoryId,
          amount: limit,
          month: currentMonth,
          year: currentYear
        }
      });
    }
    await loadBudgets();
    updateSummary();
    filterBudgets();
    closeModal();
  } catch (error) {
    alert(error.message);
  } finally {
    saveBudgetBtn.disabled = false;
  }
});

// Edit Budget
function editBudget(id) {
  const budget = budgets.find(item => item.id === id);
  if (!budget) return;
  editingBudgetId = id;
  budgetCategory.value = budget.categoryId ? String(budget.categoryId) : "";
  budgetCategory.disabled = true; // category cannot change after creation
  document.getElementById("budgetLimit").value = budget.limit;
  document.getElementById("modalTitle").textContent =
    texts.editTitle;
  saveBudgetBtn.textContent =
    texts.update;
  budgetModal.classList.add("show");
}

// Delete Budget
async function deleteBudget(id) {
  const confirmed = confirm(texts.confirmDelete);
  if (!confirmed) return;
  try {
    await PW.apiFetch("/api/budgetsapi/" + id, { method: "DELETE" });
    await loadBudgets();
    updateSummary();
    filterBudgets();
  } catch (error) {
    alert(error.message);
  }
}

// Event Delegation
budgetGrid.addEventListener("click", function (event) {
  const editButton = event.target.closest(".edit-budget");
  const deleteButton = event.target.closest(".delete-budget");
  if (editButton) {
    editBudget(Number(editButton.dataset.id));
  }
  if (deleteButton) {
    deleteBudget(Number(deleteButton.dataset.id));
  }
});

budgetFilter.addEventListener("change", filterBudgets);

// Sidebar
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebar = document.getElementById("sidebar");
if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });
}

// Initialize
async function init() {
  try {
    await Promise.all([loadCategories(), loadBudgets()]);
  } catch (error) {
    alert(texts.loadError + " " + error.message);
  }
  updateSummary();
  filterBudgets();
  lucide.createIcons();
}
init();
