// ===============================
// Language
// ===============================

const currentLanguage = localStorage.getItem("language") || "English";
const isArabic = currentLanguage === "Arabic";

const reportTexts = {
  English: {
    income: "Income",
    expenses: "Expenses",
    amount: "Amount (EGP)",
    noData: "No Data",
    noExpenses: "No expenses",
    noInsights: "Add transactions to discover your financial insights.",

    greatSaving: "Great Saving!",
    savingOpportunity: "Saving Opportunity",
    spendingAlert: "Spending Alert",
    topCategory: "Top Spending Category",
    noExpensesTitle: "No Expenses",

    keepSaving: rate =>
      `You saved ${rate}% of your income. Keep it up!`,

    increaseSaving:
      "Try to increase the percentage of your income that you save.",

    higherExpenses:
      "Your expenses are higher than your income.",

    highestCategory: (category, amount) =>
      `${category} is your highest spending category with ${amount}.`,

    noExpensesMessage:
      "You haven't recorded any expenses in this period."
  },

  Arabic: {
    income: "الدخل",
    expenses: "المصروفات",
    amount: "المبلغ (EGP)",
    noData: "لا توجد بيانات",
    noExpenses: "لا توجد مصروفات",
    noInsights: "أضف معاملاتك المالية لاكتشاف رؤى حول وضعك المالي.",

    greatSaving: "ادخار رائع!",
    savingOpportunity: "فرصة للادخار",
    spendingAlert: "تنبيه بشأن الإنفاق",
    topCategory: "أعلى تصنيف إنفاقًا",
    noExpensesTitle: "لا توجد مصروفات",

    keepSaving: rate =>
      `لقد ادخرت ${rate}% من دخلك. استمر في ذلك!`,

    increaseSaving:
      "حاول زيادة النسبة التي تدخرها من دخلك.",

    higherExpenses:
      "مصروفاتك أكبر من دخلك.",

    highestCategory: (category, amount) =>
      `تصنيف ${category} هو الأعلى إنفاقًا بمبلغ ${amount}.`,

    noExpensesMessage:
      "لم تسجل أي مصروفات خلال هذه الفترة."
  }
};

const texts = reportTexts[currentLanguage] || reportTexts.English;


// ===============================
// Category Translations
// ===============================

const categoryNameTranslations = {
  Food: "طعام",
  Shopping: "تسوق",
  Transportation: "مواصلات",
  Entertainment: "ترفيه",
  Bills: "فواتير",
  Health: "صحة",
  Education: "تعليم",
  Other: "أخرى",
  Salary: "راتب",
  Freelance: "عمل حر"
};

function displayCategoryName(name) {
  if (!isArabic) return name;

  return categoryNameTranslations[name] || name;
}


// ===============================
// Theme Colors
// ===============================

const themeColor = name =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();


// ===============================
// DOM Elements
// ===============================

const reportPeriod = document.getElementById("reportPeriod");

let incomeExpenseChart = null;
let expenseCategoryChart = null;

// Select value -> API period name
const PERIODS = {
  week: "Last7Days",
  month: "ThisMonth",
  year: "ThisYear",
  all: "AllTime"
};


// ===============================
// Format Currency
// ===============================

function formatCurrency(amount) {
  return PW.formatCurrency(amount);
}


// ===============================
// Summary Cards (data comes from /api/reports/summary)
// ===============================

function showSummary(dto) {
  const income = Number(dto.totalIncome);
  const expenses = Number(dto.totalExpenses);
  const savings = Number(dto.netSavings);

  document.getElementById("reportIncome").textContent =
    formatCurrency(income);

  document.getElementById("reportExpenses").textContent =
    formatCurrency(expenses);

  document.getElementById("reportSavings").textContent =
    formatCurrency(savings);

  document.getElementById("reportSavings").style.color =
    savings < 0 ? "#E87979" : "";

  document.getElementById("reportCount").textContent =
    dto.totalTransactions;

  return { income, expenses, savings };
}


// ===============================
// Income vs Expenses Chart (one group of bars per label)
// ===============================

function renderIncomeExpenseChart(rows) {
  const canvas = document.getElementById("incomeExpenseChart");

  if (incomeExpenseChart) {
    incomeExpenseChart.destroy();
  }

  incomeExpenseChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: rows.map(row => row.label),

      datasets: [
        {
          label: texts.income,
          data: rows.map(row => Number(row.income)),
          backgroundColor: "#6FB8E6",
          borderRadius: 8
        },
        {
          label: texts.expenses,
          data: rows.map(row => Number(row.expenses)),
          backgroundColor: "#E87979",
          borderRadius: 8
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          labels: {
            color: themeColor("--color-text"),
            usePointStyle: true
          }
        }
      },

      scales: {
        x: {
          ticks: {
            color: themeColor("--color-text-muted")
          },

          grid: {
            display: false
          }
        },

        y: {
          beginAtZero: true,

          ticks: {
            color: themeColor("--color-text-muted")
          },

          grid: {
            color: themeColor("--color-border")
          }
        }
      }
    }
  });
}


// ===============================
// Expense Category Chart
// ===============================

function renderCategoryChart(categoryTotals) {
  const canvas = document.getElementById("expenseCategoryChart");

  if (expenseCategoryChart) {
    expenseCategoryChart.destroy();
  }

  const originalLabels = Object.keys(categoryTotals);

  const labels = originalLabels.map(displayCategoryName);

  const values = Object.values(categoryTotals);

  const colors = [
    "#F2E199",
    "#6FB8E6",
    "#E87979",
    "#82C9A0",
    "#A8A5D8",
    "#E6A76F",
    "#91B7C9"
  ];

  expenseCategoryChart = new Chart(canvas, {
    type: "doughnut",

    data: {
      labels: labels.length ? labels : [texts.noData],

      datasets: [{
        data: values.length ? values : [1],

        backgroundColor: values.length
          ? colors.slice(0, values.length)
          : ["#29415C"],

        borderColor: themeColor("--color-surface"),
        borderWidth: 3,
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
            label: function(context) {
              if (!values.length) {
                return texts.noExpenses;
              }

              return context.label + ": " +
                formatCurrency(context.raw);
            }
          }
        }
      }
    }
  });
}


// ===============================
// Financial Insights
// ===============================

function renderInsights(summary, categoryTotals) {
  const insightsGrid = document.getElementById("insightsGrid");

  insightsGrid.innerHTML = "";

  const insights = [];

  if (summary.income === 0 && summary.expenses === 0) {
    insightsGrid.innerHTML = `
      <p class="no-insights">${texts.noInsights}</p>
    `;

    return;
  }

  // Savings Insight

  if (summary.income > 0) {
    const savingsRate =
      (summary.savings / summary.income) * 100;

    if (savingsRate >= 20) {
      insights.push({
        icon: "piggy-bank",
        title: texts.greatSaving,

        text: texts.keepSaving(
          Math.round(savingsRate)
        )
      });

    } else if (savingsRate >= 0) {
      insights.push({
        icon: "wallet",
        title: texts.savingOpportunity,
        text: texts.increaseSaving
      });

    } else {
      insights.push({
        icon: "alert-triangle",
        title: texts.spendingAlert,
        text: texts.higherExpenses
      });
    }
  }

  // Highest Spending Category

  const categories = Object.entries(categoryTotals);

  if (categories.length > 0) {
    const highest = categories.sort(
      (a, b) => b[1] - a[1]
    )[0];

    insights.push({
      icon: "trending-up",
      title: texts.topCategory,

      text: texts.highestCategory(
        displayCategoryName(highest[0]),
        formatCurrency(highest[1])
      )
    });
  }

  // No Expenses

  if (summary.expenses === 0) {
    insights.push({
      icon: "check-circle",
      title: texts.noExpensesTitle,
      text: texts.noExpensesMessage
    });
  }

  // Render Insights

  insights.forEach(insight => {
    const card = document.createElement("article");

    card.className = "insight-card";

    card.innerHTML = `
      <div class="insight-icon">
        <i data-lucide="${insight.icon}"></i>
      </div>

      <div>
        <h3>${insight.title}</h3>
        <p>${insight.text}</p>
      </div>
    `;

    insightsGrid.appendChild(card);
  });

  lucide.createIcons();
}


// ===============================
// Expense Breakdown
// ===============================

function renderBreakdown(categoryTotals) {
  const breakdownList =
    document.getElementById("breakdownList");

  const breakdownEmpty =
    document.getElementById("breakdownEmpty");

  breakdownList.innerHTML = "";

  const entries = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1]);

  const totalExpenses = entries.reduce(
    (sum, item) => sum + item[1],
    0
  );

  if (entries.length === 0) {
    breakdownEmpty.hidden = false;
    return;
  }

  breakdownEmpty.hidden = true;

  const colors = [
    "#F2E199",
    "#6FB8E6",
    "#E87979",
    "#82C9A0",
    "#A8A5D8",
    "#E6A76F",
    "#91B7C9"
  ];

  entries.forEach(([category, amount], index) => {
    const percentage =
      (amount / totalExpenses) * 100;

    const row = document.createElement("div");

    row.className = "breakdown-row";

    const dot = document.createElement("span");

    dot.className = "breakdown-dot";
    dot.style.backgroundColor =
      colors[index % colors.length];

    const categoryElement =
      document.createElement("div");

    categoryElement.className = "breakdown-category";

    categoryElement.append(
      dot,
      document.createTextNode(displayCategoryName(category))
    );

    const amountElement =
      document.createElement("strong");

    amountElement.className = "breakdown-amount";
    amountElement.textContent = formatCurrency(amount);

    const percentageElement =
      document.createElement("span");

    percentageElement.className = "breakdown-percentage";

    percentageElement.textContent =
      `${percentage.toFixed(1)}%`;

    row.append(
      categoryElement,
      amountElement,
      percentageElement
    );

    breakdownList.appendChild(row);
  });
}


// ===============================
// Update Report
// ===============================

async function updateReport() {
  const period = PERIODS[reportPeriod.value] || "ThisMonth";
  const query = "?period=" + period;

  try {
    const [summaryDto, series, distribution] = await Promise.all([
      PW.apiFetch("/api/reports/summary" + query),
      PW.apiFetch("/api/reports/income-expenses" + query),
      PW.apiFetch("/api/reports/expense-distribution" + query)
    ]);

    const summary = showSummary(summaryDto);

    // { categoryName: amount } is the shape the chart / insights code expects
    const categoryTotals = {};
    distribution.forEach(item => {
      categoryTotals[item.categoryName || "Other"] = Number(item.amount);
    });

    renderIncomeExpenseChart(series);

    renderCategoryChart(categoryTotals);

    renderInsights(summary, categoryTotals);

    renderBreakdown(categoryTotals);

    lucide.createIcons();
  } catch (error) {
    alert(error.message);
  }
}


// ===============================
// Export Report
// ===============================

document.getElementById("printReport").addEventListener("click", () => {
  window.print();
});


// ===============================
// Sidebar
// ===============================

const sidebarToggle =
  document.getElementById("sidebarToggle");

const sidebar =
  document.getElementById("sidebar");

if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}

// ===============================
// Initialize
// ===============================
reportPeriod.addEventListener("change", updateReport);
updateReport();
lucide.createIcons();