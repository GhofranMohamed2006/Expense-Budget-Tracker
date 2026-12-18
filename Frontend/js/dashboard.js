// Current Language
const currentLanguage = localStorage.getItem("language") || "English";
const isArabic = currentLanguage === "Arabic";

// Theme colors for charts
const themeColor = name =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Chart translations
const chartTexts = {
  English: {
    income: "Income",
    expenses: "Expenses",
    noData: "No expenses yet",
    noTransactions: "No transactions yet",
    loadError: "Could not load the dashboard."
  },
  Arabic: {
    income: "الدخل",
    expenses: "المصروفات",
    noData: "لا توجد مصروفات بعد",
    noTransactions: "لا توجد معاملات بعد",
    loadError: "تعذر تحميل لوحة التحكم."
  }
};

const chartLanguage = chartTexts[currentLanguage] || chartTexts.English;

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
  return isArabic ? categoryNameTranslations[name] || name : name;
}

// Lucide Icons
lucide.createIcons();

// Sidebar Toggle
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");

if (sidebar && sidebarToggle) {
  sidebarToggle.addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });
}

// Add Transaction Button
const addTransactionBtn = document.getElementById("addTransactionBtn");

if (addTransactionBtn) {
  addTransactionBtn.addEventListener("click", function () {
    window.location.href = "transactions.html?add=true";
  });
}

// Chart period (select value -> API period name)
const PERIODS = { week: "Last7Days", month: "ThisMonth", year: "ThisYear" };
const chartPeriodSelect = document.getElementById("chartPeriod");

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

// ---- Summary cards ----
async function loadCards() {
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();

  const [accounts, summary, budgets] = await Promise.all([
    PW.apiFetch("/api/accounts"),
    PW.apiFetch("/api/reports/summary?period=ThisMonth"),
    PW.apiFetch("/api/budgetsapi?month=" + month + "&year=" + year)
  ]);

  const balance = accounts
    .filter(account => account.isActive)
    .reduce((sum, account) => sum + Number(account.currentBalance), 0);
  const monthlyBudget = budgets.reduce(
    (sum, budget) => sum + Number(budget.amount), 0
  );

  setText("totalBalance", PW.formatCurrency(balance));
  setText("totalIncome", PW.formatCurrency(summary.totalIncome));
  setText("totalExpenses", PW.formatCurrency(summary.totalExpenses));
  setText("monthlyBudget", PW.formatCurrency(monthlyBudget));
}

// ---- Recent transactions ----
async function loadRecentTransactions() {
  const tbody = document.getElementById("transactionsList");
  if (!tbody) return;

  const rows = await PW.apiFetch("/api/transactions?pageNumber=1&pageSize=5");
  tbody.innerHTML = "";

  if (rows.length === 0) {
    tbody.innerHTML =
      `<tr><td colspan="4">${chartLanguage.noTransactions}</td></tr>`;
    return;
  }

  rows.forEach(item => {
    const type = PW.typeKey(item.type);
    const sign = type === "income" ? "+" : type === "expense" ? "-" : "";
    const amountClass = type === "income" ? "income-amount" : "expense-amount";
    const date = new Date(String(item.transactionDate).slice(0, 10) + "T00:00:00")
      .toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${PW.escapeHTML(item.description || "")}</td>
      <td>${PW.escapeHTML(displayCategoryName(item.categoryName || "—"))}</td>
      <td>${date}</td>
      <td class="${amountClass}">${sign} ${PW.formatCurrency(item.amount)}</td>
    `;
    tbody.appendChild(row);
  });
}

// ---- Budget Overview ----
async function loadBudgetOverview() {
  const container = document.getElementById("budgetOverviewList");
  if (!container) return;

  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();

  const budgets = await PW.apiFetch(
    `/api/budgetsapi?month=${month}&year=${year}`
  );

  // Exclude the overall budget
  const categoryBudgets = budgets.filter(budget => budget.categoryId !== null);

  if (categoryBudgets.length === 0) {
    container.innerHTML = `
      <p class="empty-state">
        ${isArabic ? "لا توجد ميزانيات لهذا الشهر بعد" : "No budgets for this month yet"}
      </p>
    `;
    return;
  }

  container.innerHTML = "";

  categoryBudgets.forEach(budget => {
    const spent = Number(budget.spentAmount) || 0;
    const limit = Number(budget.amount) || 0;

    const percentage = limit > 0
      ? Math.min((spent / limit) * 100, 100)
      : 0;

    const item = document.createElement("div");
    item.className = "budget-item";

    item.innerHTML = `
      <div class="budget-info">
        <span>${PW.escapeHTML(displayCategoryName(budget.categoryName || "Other"))}</span>
        <span>${PW.formatCurrency(spent)} / ${PW.formatCurrency(limit)}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${percentage}%"></div>
      </div>
    `;

    container.appendChild(item);
  });
}

// ---- Charts ----
let spendingChart = null;
let categoryChart = null;

const categoryColors = [
  "#6FB8E6", "#F2E199", "#69D6A3", "#E6A76C", "#A8A5D8", "#E87979", "#91B7C9"
];

function renderSpendingChart(rows) {
  const canvas = document.getElementById("spendingChart");
  if (!canvas) return;
  if (spendingChart) spendingChart.destroy();

  spendingChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: rows.map(row => row.label),
      datasets: [
        {
          label: chartLanguage.income,
          data: rows.map(row => Number(row.income)),
          backgroundColor: "#6FB8E6",
          borderRadius: 6
        },
        {
          label: chartLanguage.expenses,
          data: rows.map(row => Number(row.expenses)),
          backgroundColor: "#F2E199",
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: themeColor("--color-text"), usePointStyle: true }
        }
      },
      scales: {
        x: {
          ticks: { color: themeColor("--color-text-muted") },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: { color: themeColor("--color-text-muted") },
          grid: { color: themeColor("--color-border") }
        }
      }
    }
  });
}

function renderCategoryChart(rows) {
  const canvas = document.getElementById("categoryChart");
  if (!canvas) return;
  if (categoryChart) categoryChart.destroy();

  const hasData = rows.length > 0;

  categoryChart = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: hasData
        ? rows.map(row => displayCategoryName(row.categoryName))
        : [chartLanguage.noData],
      datasets: [{
        data: hasData ? rows.map(row => Number(row.amount)) : [1],
        backgroundColor: hasData
          ? rows.map((_, index) => categoryColors[index % categoryColors.length])
          : ["#29415C"],
        borderColor: themeColor("--color-surface"),
        borderWidth: 4,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: themeColor("--color-text"),
            padding: 18,
            usePointStyle: true
          }
        },
        tooltip: {
          callbacks: {
            label: context =>
              hasData
                ? context.label + ": " + PW.formatCurrency(context.raw)
                : chartLanguage.noData
          }
        }
      }
    }
  });
}

async function loadCharts() {
  const period = PERIODS[chartPeriodSelect ? chartPeriodSelect.value : "month"] || "ThisMonth";
  const [series, distribution] = await Promise.all([
    PW.apiFetch("/api/reports/income-expenses?period=" + period),
    PW.apiFetch("/api/reports/expense-distribution?period=" + period)
  ]);
  renderSpendingChart(series);
  renderCategoryChart(distribution);
}

if (chartPeriodSelect) {
  chartPeriodSelect.addEventListener("change", () => {
    loadCharts().catch(error => alert(error.message));
  });
}

// ---- Initialize ----
async function init() {
  try {
    await Promise.all([
      loadCards(),
      loadRecentTransactions(),
      loadCharts(),
      loadBudgetOverview()
    ]);
  } catch (error) {
    alert(chartLanguage.loadError + " " + error.message);
  }

  lucide.createIcons();
}

init();
