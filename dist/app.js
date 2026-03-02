import { CATEGORY_LABELS } from './types.js';
class ExpenseManager {
    constructor() {
        this.editingExpenseId = null;
        this.state = this.loadState();
        this.initializeDate();
        this.setupEventListeners();
        this.render();
    }
    loadState() {
        const saved = localStorage.getItem('expenseManagerState');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            expenses: [],
            initialBalance: 5000,
        };
    }
    saveState() {
        localStorage.setItem('expenseManagerState', JSON.stringify(this.state));
    }
    initializeDate() {
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('expenseDate');
        if (dateInput) {
            dateInput.value = today;
        }
    }
    setupEventListeners() {
        const form = document.getElementById('expenseForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleAddExpense(e));
        }
        const editForm = document.getElementById('editForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => this.handleUpdateExpense(e));
        }
        const filterSelect = document.getElementById('filterCategory');
        if (filterSelect) {
            filterSelect.addEventListener('change', () => this.render());
        }
        const closeModal = document.getElementById('closeModal');
        if (closeModal) {
            closeModal.addEventListener('click', () => this.closeModal());
        }
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }
    }
    handleAddExpense(e) {
        e.preventDefault();
        const amountInput = document.getElementById('expenseAmount');
        const categorySelect = document.getElementById('expenseCategory');
        const descriptionInput = document.getElementById('expenseDescription');
        const dateInput = document.getElementById('expenseDate');
        const amount = parseFloat(amountInput.value);
        const category = categorySelect.value;
        const description = descriptionInput.value.trim();
        const date = dateInput.value;
        if (!amount || !category || !description || !date) {
            alert('Please fill in all fields');
            return;
        }
        if (amount <= 0) {
            alert('Amount must be greater than 0');
            return;
        }
        const expense = {
            id: this.generateId(),
            amount,
            category,
            description,
            date,
            createdAt: Date.now(),
        };
        this.state.expenses.push(expense);
        this.saveState();
        this.clearForm();
        this.render();
    }
    handleUpdateExpense(e) {
        e.preventDefault();
        if (!this.editingExpenseId)
            return;
        const amountInput = document.getElementById('editAmount');
        const categorySelect = document.getElementById('editCategory');
        const descriptionInput = document.getElementById('editDescription');
        const dateInput = document.getElementById('editDate');
        const amount = parseFloat(amountInput.value);
        const category = categorySelect.value;
        const description = descriptionInput.value.trim();
        const date = dateInput.value;
        if (!amount || !category || !description || !date) {
            alert('Please fill in all fields');
            return;
        }
        if (amount <= 0) {
            alert('Amount must be greater than 0');
            return;
        }
        const expenseIndex = this.state.expenses.findIndex(e => e.id === this.editingExpenseId);
        if (expenseIndex !== -1) {
            this.state.expenses[expenseIndex] = Object.assign(Object.assign({}, this.state.expenses[expenseIndex]), { amount,
                category,
                description,
                date });
            this.saveState();
            this.closeModal();
            this.render();
        }
    }
    deleteExpense(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.state.expenses = this.state.expenses.filter(e => e.id !== id);
            this.saveState();
            this.render();
        }
    }
    openEditModal(id) {
        const expense = this.state.expenses.find(e => e.id === id);
        if (!expense)
            return;
        this.editingExpenseId = id;
        const amountInput = document.getElementById('editAmount');
        const categorySelect = document.getElementById('editCategory');
        const descriptionInput = document.getElementById('editDescription');
        const dateInput = document.getElementById('editDate');
        amountInput.value = expense.amount.toString();
        categorySelect.value = expense.category;
        descriptionInput.value = expense.description;
        dateInput.value = expense.date;
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.classList.add('show');
        }
    }
    closeModal() {
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.classList.remove('show');
        }
        this.editingExpenseId = null;
    }
    clearForm() {
        const form = document.getElementById('expenseForm');
        if (form) {
            form.reset();
            this.initializeDate();
        }
    }
    calculateTotalExpenditure() {
        return this.state.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    }
    getAvailableBalance() {
        return this.state.initialBalance - this.calculateTotalExpenditure();
    }
    // private formatCurrency(amount: number): string {
    //     return new Intl.NumberFormat('en-US', {
    //         style: 'currency',
    //         currency: 'USD',
    //     }).format(amount);
    // }
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amount);
    }
    formatDate(dateString) {
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    getFilteredExpenses() {
        const filterSelect = document.getElementById('filterCategory');
        const selectedCategory = (filterSelect === null || filterSelect === void 0 ? void 0 : filterSelect.value) || '';
        if (!selectedCategory) {
            return [...this.state.expenses].sort((a, b) => b.createdAt - a.createdAt);
        }
        return this.state.expenses
            .filter(expense => expense.category === selectedCategory)
            .sort((a, b) => b.createdAt - a.createdAt);
    }
    render() {
        this.updateStats();
        this.renderTransactions();
    }
    updateStats() {
        const balanceDisplay = document.getElementById('balanceDisplay');
        const expenditureDisplay = document.getElementById('expenditureDisplay');
        const balance = this.getAvailableBalance();
        const expenditure = this.calculateTotalExpenditure();
        if (balanceDisplay) {
            balanceDisplay.textContent = this.formatCurrency(balance);
        }
        if (expenditureDisplay) {
            expenditureDisplay.textContent = this.formatCurrency(expenditure);
        }
    }
    renderTransactions() {
        const list = document.getElementById('transactionsList');
        if (!list)
            return;
        const filteredExpenses = this.getFilteredExpenses();
        if (filteredExpenses.length === 0) {
            list.innerHTML = '<p class="empty-message">No transactions yet. Add your first expense!</p>';
            return;
        }
        list.innerHTML = filteredExpenses
            .map(expense => this.createTransactionElement(expense))
            .join('');
        // Attach event listeners to buttons
        filteredExpenses.forEach(expense => {
            const editBtn = document.querySelector(`[data-edit="${expense.id}"]`);
            const deleteBtn = document.querySelector(`[data-delete="${expense.id}"]`);
            if (editBtn) {
                editBtn.addEventListener('click', () => this.openEditModal(expense.id));
            }
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => this.deleteExpense(expense.id));
            }
        });
    }
    createTransactionElement(expense) {
        const categoryLabel = CATEGORY_LABELS[expense.category];
        const formattedAmount = this.formatCurrency(expense.amount);
        const formattedDate = this.formatDate(expense.date);
        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-header">
                        <div class="transaction-description">${this.escapeHtml(expense.description)}</div>
                        <div class="transaction-date">${formattedDate}</div>
                    </div>
                    <div class="transaction-category">${categoryLabel}</div>
                </div>
                <div class="transaction-amount">-${formattedAmount}</div>
                <div class="transaction-actions">
                    <button class="btn-edit" data-edit="${expense.id}">Edit</button>
                    <button class="btn-delete" data-delete="${expense.id}">Delete</button>
                </div>
            </div>
        `;
    }
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
        };
        return text.replace(/[&<>"']/g, char => map[char]);
    }
}
// Initialize the app when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    new ExpenseManager();
});
