const API_BASE = "https://pennywise-api.runasp.net/api";
const token = () => localStorage.getItem("token");
const language = () => localStorage.getItem("language") || "English";
const isArabic = () => language() === "Arabic";
const $ = (id) => document.getElementById(id);

let transactions = [];
let accounts = [];
let categories = [];
let editingId = null;

const modal = $("transactionModal");
const form = $("transactionForm");
const tbody = $("transactionsTableBody");

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token()}`,
      ...(options.headers || {}),
    },
  });

  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        isArabic()
          ? "انتهت الجلسة. سجّل الدخول مرة أخرى."
          : "Session expired. Please log in again."
      );
    }
    throw new Error(
      data?.detail ||
        data?.message ||
        (data?.errors ? Object.values(data.errors).flat().join(" ") : `Request failed (${response.status})`)
    );
  }

  return data;
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    }[c])
  );
}

function money(v) {
  return new Intl.NumberFormat(isArabic() ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
  }).format(Number(v) || 0);
}

function dateOnly(v) {
  return v
    ? new Date(v).toLocaleDateString(isArabic() ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";
}

function typeName(t) {
  return ["Income", "Expense", "Transfer"][Number(t)] || String(t);
}

function showError(message) {
  $("modalMessage").textContent = message;
}

function fillSelect(select, items, placeholder, selected) {
  select.innerHTML =
    `<option value="">${esc(placeholder)}</option>` +
    items
      .map(
        (x) =>
          `<option value="${x.id}" ${String(x.id) === String(selected) ? "selected" : ""}>${esc(x.name)}</option>`
      )
      .join("");
}

async function loadLookups() {
  [accounts, categories] = await Promise.all([api("/accounts"), api("/categories")]);
  accounts = accounts.filter((a) => a.isActive);

  fillSelect($("sourceAccount"), accounts, isArabic() ? "اختر حسابًا" : "Select account");
  fillSelect($("destinationAccount"), accounts, isArabic() ? "اختر حسابًا" : "Select account");
  fillSelect($("transactionCategory"), categories, isArabic() ? "اختر الفئة" : "Select category");

  $("categoryFilter").innerHTML =
    `<option value="all">${isArabic() ? "كل الفئات" : "All Categories"}</option>` +
    categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
}

async function loadTransactions() {
  transactions = await api("/transactions?pageNumber=1&pageSize=100");
  render();
}

function render() {
  const income = transactions
    .filter((t) => Number(t.type) === 0)
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => Number(t.type) === 1)
    .reduce((s, t) => s + t.amount, 0);

  $("incomeTotal").textContent = money(income);
  $("expenseTotal").textContent = money(expense);
  $("netBalance").textContent = money(income - expense);
  $("transactionCount").textContent = transactions.length;

  const q = $("searchInput").value.trim().toLowerCase();
  const type = $("typeFilter").value;
  const cat = $("categoryFilter").value;

  const rows = transactions.filter(
    (t) =>
      (!q ||
        `${t.description || ""} ${t.accountName || ""} ${t.categoryName || ""} ${t.transferToAccountName || ""}`
          .toLowerCase()
          .includes(q)) &&
      (type === "all" || Number(t.type) === Number(type)) &&
      (cat === "all" || String(t.categoryId) === cat)
  );

  tbody.innerHTML = rows
    .map((t) => {
      const typ = Number(t.type);
      const sign = typ === 0 ? "+" : typ === 1 ? "−" : "↔";
      const category = typ === 2 ? (isArabic() ? "تحويل" : "Transfer") : t.categoryName || "—";
      const detail = typ === 2 ? `${t.accountName} → ${t.transferToAccountName}` : t.accountName;
      const typeClass = typ === 0 ? "income" : typ === 1 ? "expense" : "transfer";
      const amountClass = typ === 0 ? "income-amount" : typ === 1 ? "expense-amount" : "";
      const typeLabel = isArabic() ? ["دخل", "مصروف", "تحويل"][typ] : typeName(typ);

      return `
        <tr>
          <td>
            <span class="transaction-description">${esc(t.description || "—")}</span>
            <span class="transaction-note">${esc(detail)}</span>
          </td>
          <td>
            <span class="category-badge">${esc(category)}</span>
          </td>
          <td>
            <span class="type-badge type-${typeClass}">${esc(typeLabel)}</span>
          </td>
          <td>${dateOnly(t.transactionDate)}</td>
          <td class="${amountClass}">${sign} ${money(t.amount)}</td>
          <td>
            <div class="action-buttons">
              <button class="action-btn edit-btn" data-action="edit" data-id="${t.id}" title="Edit">
                <i data-lucide="pencil"></i>
              </button>
              <button class="action-btn delete-btn" data-action="delete" data-id="${t.id}" title="Delete">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  $("emptyState").hidden = rows.length !== 0;
  if (window.lucide) lucide.createIcons();
}

function syncTypeFields() {
  const transfer = $("transactionType").value === "2";
  $("destinationGroup").hidden = !transfer;
  $("destinationAccount").required = transfer;
  $("categoryGroup").hidden = transfer;
  $("transactionCategory").required = !transfer;
}

function openAdd() {
  editingId = null;
  form.reset();
  $("modalTitle").textContent = isArabic() ? "إضافة معاملة" : "Add Transaction";
  $("saveTransactionBtn").textContent = isArabic() ? "حفظ المعاملة" : "Save Transaction";
  $("transactionType").disabled = false;
  $("sourceAccount").disabled = false;
  $("destinationGroup").hidden = true;
  $("categoryGroup").hidden = false;
  $("transactionDate").value = new Date().toISOString().slice(0, 10);
  showError("");
  modal.classList.add("active");
  syncTypeFields();
}

function closeModal() {
  modal.classList.remove("active");
  form.reset();
  editingId = null;
  $("transactionType").disabled = false;
  $("sourceAccount").disabled = false;
  showError("");
}

$("openModalBtn").addEventListener("click", openAdd);
$("closeModalBtn").addEventListener("click", closeModal);
$("cancelModalBtn").addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

$("transactionType").addEventListener("change", syncTypeFields);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError("");

  const type = Number($("transactionType").value);
  const payload = {
    Amount: Number($("amount").value),
    TransactionDate: $("transactionDate").value,
    Description: $("description").value.trim() || null,
  };

  if (editingId !== null) {
    payload.CategoryId = type === 2 ? null : Number($("transactionCategory").value) || null;
  } else {
    payload.AccountId = Number($("sourceAccount").value);
    payload.Type = type;
    payload.CategoryId = type === 2 ? null : Number($("transactionCategory").value) || null;
    payload.TransferToAccountId = type === 2 ? Number($("destinationAccount").value) : null;
  }

  const invalidTransfer =
    !editingId &&
    type === 2 &&
    (!payload.TransferToAccountId || payload.TransferToAccountId === payload.AccountId);

  if (
    !payload.Amount ||
    payload.Amount <= 0 ||
    !payload.TransactionDate ||
    (!editingId && !payload.AccountId) ||
    (!editingId && type !== 2 && !payload.CategoryId) ||
    invalidTransfer
  ) {
    showError(
      isArabic()
        ? "راجع البيانات المطلوبة وتأكد من اختيار حسابين مختلفين للتحويل."
        : "Check required fields. A transfer must use two different accounts."
    );
    return;
  }

  try {
    await api(editingId !== null ? `/transactions/${editingId}` : "/transactions", {
      method: editingId !== null ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });
    closeModal();
    await loadTransactions();
  } catch (err) {
    showError(err.message);
  }
});

tbody.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;

  const t = transactions.find((x) => x.id === Number(b.dataset.id));
  if (!t) return;

  if (b.dataset.action === "delete") {
    if (!confirm(isArabic() ? "هل أنت متأكد من حذف المعاملة؟" : "Delete this transaction?")) return;

    try {
      await api(`/transactions/${t.id}`, { method: "DELETE" });
      await loadTransactions();
    } catch (err) {
      alert(err.message);
    }
    return;
  }

  editingId = t.id;
  $("description").value = t.description || "";
  $("amount").value = t.amount;
  $("transactionType").value = String(t.type);
  $("transactionDate").value = String(t.transactionDate).slice(0, 10);

  await loadLookups();
  fillSelect(
    $("transactionCategory"),
    categories,
    isArabic() ? "اختر الفئة" : "Select category",
    t.categoryId
  );

  $("transactionType").disabled = true;
  $("sourceAccount").disabled = true;
  $("sourceAccount").value = t.accountId;
  $("destinationGroup").hidden = true;
  $("categoryGroup").hidden = Number(t.type) === 2;
  $("transactionCategory").required = Number(t.type) !== 2;

  $("modalTitle").textContent = isArabic() ? "تعديل المعاملة" : "Edit Transaction";
  $("saveTransactionBtn").textContent = isArabic() ? "تحديث المعاملة" : "Update Transaction";
  showError("");
  modal.classList.add("active");
});

["searchInput", "typeFilter", "categoryFilter"].forEach((id) =>
  $(id).addEventListener(id === "searchInput" ? "input" : "change", render)
);

const sidebar = $("sidebar");
const toggle = $("sidebarToggle");
if (sidebar && toggle) {
  toggle.addEventListener("click", () => sidebar.classList.toggle("open"));
}

(async () => {
  if (!token()) {
    window.location.href = "login.html";
    return;
  }

  try {
    await loadLookups();
    await loadTransactions();
  } catch (e) {
    showError(e.message);
    alert(e.message);
  }
})();

if (new URLSearchParams(location.search).get("add") === "true") {
  setTimeout(openAdd, 250);
}