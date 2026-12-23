const ACCOUNTS_API = "https://pennywise-api.runasp.net/api/accounts";
const accountToken = () => localStorage.getItem("token");
const arabic = () => localStorage.getItem("language") === "Arabic";
const el = (id) => document.getElementById(id);

let accountItems = [];
let editingAccount = null;

async function accountRequest(url, options = {}) {
  const r = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${accountToken()}`,
      ...(options.headers || {}),
    },
  });

  const d = r.status === 204 ? null : await r.json().catch(() => null);

  if (!r.ok) {
    throw new Error(
      d?.message ||
        d?.detail ||
        (d?.errors ? Object.values(d.errors).flat().join(" ") : `Request failed (${r.status})`)
    );
  }

  return d;
}

const accountMoney = (n) =>
  new Intl.NumberFormat(arabic() ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
  }).format(Number(n) || 0);

const safe = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    }[c])
  );

function accountTypeName(t) {
  return (arabic() ? ["نقدي", "بنكي", "محفظة"] : ["Cash", "Bank", "Wallet"])[Number(t)] || "—";
}

function message(s) {
  el("accountsMessage").textContent = s || "";
}

async function refreshAccounts() {
  accountItems = await accountRequest(ACCOUNTS_API);
  renderAccounts();
}

function renderAccounts() {
  const grid = el("accountsGrid");

  if (!accountItems.length) {
    grid.innerHTML = `<div class="accounts-empty">${
      arabic() ? "لا توجد حسابات بعد. أضف أول حساب." : "No accounts yet. Add your first account."
    }</div>`;
    return;
  }

  grid.innerHTML = accountItems
    .map(
      (a) => `
      <article class="account-card">
        <div class="account-card-top">
          <span class="account-icon">
            <i data-lucide="${["banknote", "landmark", "wallet"][Number(a.accountType)] || "wallet"}"></i>
          </span>
          <span class="account-status ${a.isActive ? "" : "inactive"}">
            ${a.isActive ? (arabic() ? "نشط" : "Active") : arabic() ? "متوقف" : "Inactive"}
          </span>
        </div>
        <h3>${safe(a.name)}</h3>
        <div class="account-kind">${accountTypeName(a.accountType)}</div>
        <div class="account-balance">${accountMoney(a.currentBalance)}</div>
        <small>${arabic() ? "الرصيد الافتتاحي" : "Opening balance"}: ${accountMoney(a.openingBalance)}</small>
        <div class="account-actions">
          <button data-action="edit" data-id="${a.id}">${arabic() ? "تعديل" : "Edit"}</button>
          <button data-action="toggle" data-id="${a.id}">${
            a.isActive ? (arabic() ? "إيقاف" : "Deactivate") : arabic() ? "تفعيل" : "Activate"
          }</button>
          <button data-action="delete" data-id="${a.id}">${arabic() ? "حذف" : "Delete"}</button>
        </div>
      </article>
    `
    )
    .join("");

  if (window.lucide) lucide.createIcons();
}

function openAccountModal(account = null) {
  editingAccount = account;
  el("accountForm").reset();
  el("accountFormMessage").textContent = "";
  el("accountModalTitle").textContent = account
    ? arabic()
      ? "تعديل الحساب"
      : "Edit Account"
    : arabic()
      ? "إضافة حساب"
      : "Add Account";
  el("saveAccountBtn").textContent = account
    ? arabic()
      ? "تحديث الحساب"
      : "Update Account"
    : arabic()
      ? "حفظ الحساب"
      : "Save Account";
  el("accountName").value = account?.name || "";
  el("accountType").value = String(account?.accountType ?? 0);
  el("accountActive").checked = account?.isActive ?? true;
  el("openingBalanceGroup").hidden = !!account;
  el("openingBalance").required = !account;
  el("accountModal").classList.add("show");
}

function closeAccountModal() {
  el("accountModal").classList.remove("show");
  editingAccount = null;
}

el("addAccountBtn").addEventListener("click", () => openAccountModal());
el("closeAccountModal").addEventListener("click", closeAccountModal);
el("cancelAccountModal").addEventListener("click", closeAccountModal);

el("accountModal").addEventListener("click", (e) => {
  if (e.target === el("accountModal")) closeAccountModal();
});

el("accountForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = el("accountName").value.trim();
  const accountType = Number(el("accountType").value);
  const payload = editingAccount
    ? {
        Name: name,
        AccountType: accountType,
        IsActive: el("accountActive").checked,
      }
    : {
        Name: name,
        AccountType: accountType,
        OpeningBalance: Number(el("openingBalance").value),
      };

  try {
    await accountRequest(
      editingAccount ? `${ACCOUNTS_API}/${editingAccount.id}` : ACCOUNTS_API,
      {
        method: editingAccount ? "PUT" : "POST",
        body: JSON.stringify(payload),
      }
    );
    closeAccountModal();
    message(arabic() ? "تم حفظ الحساب بنجاح." : "Account saved successfully.");
    await refreshAccounts();
  } catch (err) {
    el("accountFormMessage").textContent = err.message;
  }
});

el("accountsGrid").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;

  const a = accountItems.find((x) => x.id === Number(b.dataset.id));
  if (!a) return;

  try {
    if (b.dataset.action === "edit") {
      openAccountModal(a);
      return;
    }

    if (b.dataset.action === "toggle") {
      await accountRequest(`${ACCOUNTS_API}/${a.id}`, {
        method: "PUT",
        body: JSON.stringify({
          Name: a.name,
          AccountType: a.accountType,
          IsActive: !a.isActive,
        }),
      });
    }

    if (b.dataset.action === "delete") {
      if (!confirm(arabic() ? "هل تريد حذف هذا الحساب؟" : "Delete this account?")) return;

      try {
        await accountRequest(`${ACCOUNTS_API}/${a.id}`, { method: "DELETE" });
      } catch (err) {
        const promptText =
          (arabic()
            ? "لا يمكن حذف حساب يحتوي على معاملات. هل تريد إيقافه بدلًا من ذلك؟\n"
            : "This account has transactions and cannot be deleted. Deactivate it instead?\n") +
          err.message;

        if (confirm(promptText)) {
          await accountRequest(`${ACCOUNTS_API}/${a.id}`, {
            method: "PUT",
            body: JSON.stringify({
              Name: a.name,
              AccountType: a.accountType,
              IsActive: false,
            }),
          });
        } else {
          throw err;
        }
      }
    }

    await refreshAccounts();
  } catch (err) {
    message(err.message);
  }
});

const sidebar = el("sidebar");
const toggle = el("sidebarToggle");
if (sidebar && toggle) {
  toggle.addEventListener("click", () => sidebar.classList.toggle("open"));
}

const user = JSON.parse(localStorage.getItem("user") || "{}");
if (user.fullName) el("profileName").textContent = user.fullName;

(async () => {
  if (!accountToken()) {
    location.href = "login.html";
    return;
  }

  try {
    await refreshAccounts();
  } catch (e) {
    message(e.message);
  }
})();

if (window.lucide) {
  lucide.createIcons();
}