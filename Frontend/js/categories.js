// Language
const currentLanguage = localStorage.getItem("language") || "English";
const isArabic = currentLanguage === "Arabic";

// Dynamic Translations
const categoryTexts = {
  English: {
    income: "Income",
    expense: "Expense",
    edit: "Edit category",
    delete: "Delete category",
    addTitle: "Add New Category",
    save: "Save Category",
    editTitle: "Edit Category",
    update: "Update Category",
    confirmDelete: "Are you sure you want to delete this category?",
    loadError: "Could not load categories."
  },

  Arabic: {
    income: "دخل",
    expense: "مصروف",
    edit: "تعديل التصنيف",
    delete: "حذف التصنيف",
    addTitle: "إضافة تصنيف جديد",
    save: "حفظ التصنيف",
    editTitle: "تعديل التصنيف",
    update: "تحديث التصنيف",
    confirmDelete: "هل أنت متأكد أنك تريد حذف هذا التصنيف؟",
    loadError: "تعذر تحميل التصنيفات."
  }
};

const texts = categoryTexts[currentLanguage] || categoryTexts.English;

// Default Category Name Translations
const categoryNameTranslations = {
  Food: "طعام",
  Shopping: "تسوق",
  Transportation: "مواصلات",
  Health: "صحة",
  Education: "تعليم",
  Entertainment: "ترفيه",
  Salary: "راتب",
  Freelance: "عمل حر",
  Bills: "فواتير",
  Rent: "إيجار",
  Other: "أخرى"
};

function displayCategoryName(name) {
  return isArabic
    ? categoryNameTranslations[name] || name
    : name;
}

function displayCategoryType(type) {
  if (!isArabic) return type;

  return type === "Income" ? texts.income : texts.expense;
}

// Categories come from the API (default ones + the user's own)
let categories = [];
let editingCategoryId = null;

// DOM Elements
const categoriesGrid = document.getElementById("categoriesGrid");
const categoryModal = document.getElementById("categoryModal");
const categoryForm = document.getElementById("categoryForm");
const categoryFilter = document.getElementById("categoryFilter");
const saveCategoryBtn = document.getElementById("saveCategoryBtn");

// Map an API category to the shape the UI uses
function normalizeCategory(item) {
  return {
    id: item.id,
    name: item.name,
    type: PW.catTypeName(item.type),
    isDefault: item.isDefault,
    icon: PW.categoryIcon(item)
  };
}

async function loadCategories() {
  const rows = await PW.apiFetch("/api/categories");
  categories = rows.map(normalizeCategory);
}

// Update Summary
function updateSummary() {
  document.getElementById("totalCategories").textContent =
    categories.length;

  document.getElementById("incomeCategories").textContent =
    categories.filter(category => category.type === "Income").length;

  document.getElementById("expenseCategories").textContent =
    categories.filter(category => category.type === "Expense").length;
}

// Display Categories
function displayCategories(data = categories) {
  categoriesGrid.innerHTML = "";

  const emptyState = document.getElementById("categoryEmpty");

  if (data.length === 0) {
    emptyState.hidden = false;
    lucide.createIcons();
    return;
  }

  emptyState.hidden = true;

  data.forEach(category => {
    const card = document.createElement("article");
    card.className = "category-card";

    // Default (system) categories are read-only on the server
    const actions = category.isDefault ? "" : `
        <div class="category-card-actions">
          <button
            class="edit-category"
            data-id="${category.id}"
            aria-label="${texts.edit}"
            title="${texts.edit}"
          >
            <i data-lucide="pencil"></i>
          </button>

          <button
            class="delete-category"
            data-id="${category.id}"
            aria-label="${texts.delete}"
            title="${texts.delete}"
          >
            <i data-lucide="trash-2"></i>
          </button>
        </div>`;

    card.innerHTML = `
      <div class="category-card-top">

        <div class="category-card-icon">
          <i data-lucide="${PW.escapeHTML(category.icon)}"></i>
        </div>
        ${actions}
      </div>

      <h3>${PW.escapeHTML(displayCategoryName(category.name))}</h3>

      <span class="category-type ${category.type.toLowerCase()}">
        ${displayCategoryType(category.type)}
      </span>
    `;

    categoriesGrid.appendChild(card);
  });

  lucide.createIcons();
}

// Filter Categories
function filterCategories() {
  const selectedType = categoryFilter.value;

  const filtered = selectedType === "all"
    ? categories
    : categories.filter(category => category.type === selectedType);

  displayCategories(filtered);
}

// Modal Functions
function openCategoryModal() {
  categoryForm.reset();
  editingCategoryId = null;

  document.getElementById("categoryModalTitle").textContent =
    texts.addTitle;

  saveCategoryBtn.textContent = texts.save;

  categoryModal.classList.add("show");
}

function closeCategoryModal() {
  categoryModal.classList.remove("show");
  categoryForm.reset();
  editingCategoryId = null;
}

document.getElementById("openCategoryModal")
  .addEventListener("click", openCategoryModal);

document.getElementById("closeCategoryModal")
  .addEventListener("click", closeCategoryModal);

document.getElementById("cancelCategoryModal")
  .addEventListener("click", closeCategoryModal);

categoryModal.addEventListener("click", event => {
  if (event.target === categoryModal) {
    closeCategoryModal();
  }
});

// Add / Update Category
categoryForm.addEventListener("submit", async event => {
  event.preventDefault();

  const name = document.getElementById("categoryName").value.trim();
  const type = document.getElementById("categoryType").value;
  const icon = document.getElementById("categoryIcon").value;

  if (!name) return;

  saveCategoryBtn.disabled = true;

  try {
    const body = { name, type: type === "Income" ? 0 : 1 };

    if (editingCategoryId !== null) {
      await PW.apiFetch("/api/categories/" + editingCategoryId, {
        method: "PUT",
        body
      });
      PW.saveCategoryIcon(editingCategoryId, icon);
    } else {
      const created = await PW.apiFetch("/api/categories", {
        method: "POST",
        body
      });
      PW.saveCategoryIcon(created.id, icon);
    }

    await loadCategories();
    updateSummary();
    filterCategories();
    closeCategoryModal();
  } catch (error) {
    // e.g. "A category with this name already exists."
    alert(error.message);
  } finally {
    saveCategoryBtn.disabled = false;
  }
});

// Edit Category
function editCategory(id) {
  const category = categories.find(item => item.id === id);

  if (!category || category.isDefault) return;

  editingCategoryId = id;

  document.getElementById("categoryName").value = category.name;
  document.getElementById("categoryType").value = category.type;
  document.getElementById("categoryIcon").value = category.icon;

  document.getElementById("categoryModalTitle").textContent =
    texts.editTitle;

  saveCategoryBtn.textContent = texts.update;

  categoryModal.classList.add("show");
}

// Delete Category
async function deleteCategory(id) {
  const confirmed = confirm(texts.confirmDelete);

  if (!confirmed) return;

  try {
    await PW.apiFetch("/api/categories/" + id, { method: "DELETE" });

    await loadCategories();
    updateSummary();
    filterCategories();
  } catch (error) {
    // e.g. "Cannot delete a category that is being used by transactions or budgets."
    alert(error.message);
  }
}

// Event Delegation
categoriesGrid.addEventListener("click", event => {
  const editButton = event.target.closest(".edit-category");
  const deleteButton = event.target.closest(".delete-category");

  if (editButton) {
    editCategory(Number(editButton.dataset.id));
  }

  if (deleteButton) {
    deleteCategory(Number(deleteButton.dataset.id));
  }
});

// Sidebar
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebar = document.getElementById("sidebar");

if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}

// Initialize
async function init() {
  try {
    await loadCategories();
  } catch (error) {
    alert(texts.loadError + " " + error.message);
  }
  updateSummary();
  displayCategories();
  categoryFilter.addEventListener("change", filterCategories);
  lucide.createIcons();
}
init();
