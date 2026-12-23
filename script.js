// Pennywise — transaction management and UI logic
const STORAGE_KEY = "pennywise-transactions";
const THEME_KEY = "pennywise-theme";

const form = document.querySelector("#transactionForm");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const transactionList = document.querySelector("#transactionList");
const searchInput = document.querySelector("#searchInput");
const filterType = document.querySelector("#filterType");

let transactions = loadTransactions();

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not read saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function clearErrors() {
  ["description", "amount", "type", "category", "date"].forEach((field) => {
    document.querySelector(`#${field}Error`).textContent = "";
  });
  document.querySelector("#formFeedback").textContent = "";
}

function validateForm() {
  clearErrors();
  let isValid = true;

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description) {
    document.querySelector("#descriptionError").textContent = "Please enter a description.";
    isValid = false;
  }
  if (!amountInput.value || !Number.isFinite(amount) || amount <= 0) {
    document.querySelector("#amountError").textContent = "Enter an amount greater than zero.";
    isValid = false;
  }
  if (!category) {
    document.querySelector("#categoryError").textContent = "Please choose a category.";
    isValid = false;
  }
  if (!date) {
    document.querySelector("#dateError").textContent = "Please select a date.";
    isValid = false;
  }
  if (date && date > new Date().toISOString().slice(0, 10)) {
    document.querySelector("#dateError").textContent = "Date cannot be in the future.";
    isValid = false;
  }
  return isValid;
}

function addTransaction(event) {
  event.preventDefault();
  if (!validateForm()) return;

  const newTransaction = {
    id: (window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`),
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  transactions = [newTransaction, ...transactions];
  saveTransactions();
  renderApp();
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  typeInput.value = "expense";
  descriptionInput.focus();
}

function deleteTransaction(id) {
  transactions = transactions.filter(({ id: transactionId }) => transactionId !== id);
  saveTransactions();
  renderApp();
}

function calculateSummary() {
  const totals = transactions.reduce((summary, { amount, type }) => {
    summary[type] += amount;
    return summary;
  }, { income: 0, expense: 0 });

  document.querySelector("#totalIncome").textContent = formatCurrency(totals.income);
  document.querySelector("#totalExpenses").textContent = formatCurrency(totals.expense);
  document.querySelector("#balance").textContent = formatCurrency(totals.income - totals.expense);
  document.querySelector("#balance").classList.toggle("negative", totals.income < totals.expense);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function createTransactionElement(transaction) {
  const { id, description, amount, type, category, date } = transaction;
  const item = document.createElement("article");
  item.className = "transaction-item";

  const symbol = document.createElement("div");
  symbol.className = `transaction-symbol ${type}`;
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = type === "income" ? "↗" : "↙";

  const info = document.createElement("div");
  info.className = "transaction-info";

  const title = document.createElement("strong");
  title.textContent = description;

  const meta = document.createElement("span");
  meta.className = "transaction-meta";
  meta.textContent = `${category} · ${formatDate(date)}`;
  info.append(title, meta);

  const right = document.createElement("div");
  right.className = "transaction-right";

  const amountText = document.createElement("span");
  amountText.className = `transaction-amount ${type}`;
  amountText.textContent = `${type === "income" ? "+" : "−"}${formatCurrency(amount)}`;

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "×";
  deleteButton.setAttribute("aria-label", `Delete ${description}`);
  deleteButton.title = "Delete transaction";
  deleteButton.addEventListener("click", () => deleteTransaction(id));

  right.append(amountText, deleteButton);
  item.append(symbol, info, right);
  return item;
}

function renderTransactions() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedType = filterType.value;

  const visibleTransactions = transactions
    .filter(({ description, category, type }) => {
      const matchesSearch = `${description} ${category}`.toLowerCase().includes(query);
      const matchesType = selectedType === "all" || type === selectedType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  transactionList.replaceChildren();

  if (visibleTransactions.length === 0) {
    const empty = document.createElement("div");
    empty.className = transactions.length === 0 ? "empty-state" : "no-results";
    if (transactions.length === 0) {
      empty.innerHTML = `<div class="empty-illustration" aria-hidden="true">↗</div><h3>It's a fresh start!</h3><p>Your transactions will show up here.<br>Add your first one to get going.</p>`;
    } else {
      empty.textContent = "No transactions match your search.";
    }
    transactionList.append(empty);
  } else {
    visibleTransactions.forEach((transaction) => {
      transactionList.append(createTransactionElement(transaction));
    });
  }

  const count = transactions.length;
  document.querySelector("#transactionCount").textContent = `${count} ${count === 1 ? "transaction" : "transactions"}`;
}

function renderApp() {
  calculateSummary();
  renderTransactions();
}

function exportCSV() {
  if (transactions.length === 0) {
    document.querySelector("#formFeedback").textContent = "Add a transaction before exporting.";
    return;
  }

  const headings = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map(({ description, amount, type, category, date }) =>
    [description, amount, type, category, date]
  );
  const escapeCSV = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const csv = [headings, ...rows].map((row) => row.map(escapeCSV).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pennywise-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  document.querySelector("#themeIcon").textContent = theme === "dark" ? "☀" : "☾";
  document.querySelector("#themeToggle").setAttribute(
    "aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
  localStorage.setItem(THEME_KEY, theme);
}

form.addEventListener("submit", addTransaction);
searchInput.addEventListener("input", renderTransactions);
filterType.addEventListener("change", renderTransactions);
document.querySelector("#exportBtn").addEventListener("click", exportCSV);
document.querySelector("#themeToggle").addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

document.querySelector("#todayLabel").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});
document.querySelector("#year").textContent = new Date().getFullYear();
dateInput.max = new Date().toISOString().slice(0, 10);
dateInput.value = dateInput.max;
applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderApp();
