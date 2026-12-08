
// Get HTML elements
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const searchInput = document.getElementById("search");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set today's date
dateInput.value = new Date().toISOString().split("T")[0];

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Calculate summary
function updateSummary() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const currentBalance = income - expense;

    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expense);
    balance.textContent = formatCurrency(currentBalance);
}

// Display transactions
function displayTransactions() {
    const searchText = searchInput.value.toLowerCase();
    const selectedType = filterType.value;
    const selectedCategory = filterCategory.value;

    const filteredTransactions = transactions.filter(item => {
        const matchesSearch =
            item.description.toLowerCase().includes(searchText);

        const matchesType =
            selectedType === "all" || item.type === selectedType;

        const matchesCategory =
            selectedCategory === "all" ||
            item.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = `
            <p class="empty-message">
                ${transactions.length === 0
                    ? "No transactions yet. Add your first transaction!"
                    : "No matching transactions found."}
            </p>
        `;
        return;
    }

    filteredTransactions.forEach(item => {
        const transactionItem = document.createElement("div");
        transactionItem.className = "transaction-item";

        const sign = item.type === "income" ? "+" : "-";
        const amountClass =
            item.type === "income" ? "income-text" : "expense-text";

        transactionItem.innerHTML = `
            <div class="transaction-info">
                <h4>${escapeHTML(item.description)}</h4>
                <p>
                    ${escapeHTML(item.category)} |
                    ${escapeHTML(item.date)}
                </p>
            </div>

            <span class="transaction-amount ${amountClass}">
                ${sign}${formatCurrency(item.amount)}
            </span>

            <button class="delete-btn" data-id="${item.id}">
                Delete
            </button>
        `;

        transactionList.appendChild(transactionItem);
    });
}

// Prevent HTML injection in descriptions and categories
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Add new transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !amountInput.value || !type ||
        !category || !date || !Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Please enter valid details. Amount must be greater than zero.";
        return;
    }

    const newTransaction = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(newTransaction);

    saveTransactions();
    updateSummary();
    displayTransactions();

    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
    errorMessage.textContent = "";
});

// Delete transaction
transactionList.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-btn")) {
        const transactionId = event.target.dataset.id;

        transactions = transactions.filter(
            item => item.id !== transactionId
        );

        saveTransactions();
        updateSummary();
        displayTransactions();
    }
});

// Search transactions
searchInput.addEventListener("input", displayTransactions);

// Filter by type
filterType.addEventListener("change", displayTransactions);

// Filter by category
filterCategory.addEventListener("change", displayTransactions);

// Dark mode toggle
themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);
});

// Restore theme
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}

// Export transactions as CSV
exportBtn.addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const rows = [
        ["Description", "Amount", "Type", "Category", "Date"],
        ...transactions.map(item => [
            item.description,
            item.amount,
            item.type,
            item.category,
            item.date
        ])
    ];

    const csv = rows.map(row =>
        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moneytrack-transactions.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});

// Initial display
updateSummary();
displayTransactions();
