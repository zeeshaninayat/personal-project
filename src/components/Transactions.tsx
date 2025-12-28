import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Transactions.css';

interface Transaction {
  transactionId: number;
  transactionName: string;
  amount: number;
  type: 'expense' | 'income';
  category: string;
  createdAt: string;
  userId: number;
}

interface TotalsResponse {
  totalIncome: number;
  totalAmount: number;
  totalExpenses: number;
  transactionCount: number;
  transactions: Transaction[];
  userId: number;
}

const TRANSACTION_TYPES = ['expense', 'income'] as const;
const CATEGORIES = [
  'Food',
  'Transportation',
  'Shopping',
  'Bills',
  'Entertainment',
  'Healthcare',
  'Education',
  'Salary',
  'Freelance',
  'Investment',
  'Gift',
  'Other'
];


const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName') || 'User';

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totals, setTotals] = useState<TotalsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState({
    transaction_name: '',
    amount: '',
    type: 'expense' as 'expense' | 'income',
    category: 'Food'
  });

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }
    fetchTransactions();
    fetchTotals();
  }, [userId, navigate]);

  const fetchTransactions = async () => {
    if (!userId) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/transactions/user/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch transactions');
      const data = await response.json();
      setTransactions(data);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError('Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTotals = async () => {
    if (!userId) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/transactions/user/${userId}/total-expenses`);
      if (!response.ok) throw new Error('Failed to fetch totals');
      const data: TotalsResponse = await response.json();
      setTotals(data);
    } catch (err) {
      console.error('Error fetching totals:', err);
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    if (!formData.transaction_name.trim() || !formData.amount) {
      setError('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch(`http://localhost:8080/api/transactions/user/${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transaction_name: formData.transaction_name.trim(),
          amount: parseFloat(formData.amount),
          type: formData.type,
          category: formData.category,
        }),
      });

      if (!response.ok) throw new Error('Failed to add transaction');

      // Refresh data
      await fetchTransactions();
      await fetchTotals();
      closeModal();
    } catch (err) {
      console.error('Error adding transaction:', err);
      setError('Failed to add transaction');
    }
  };

  const handleUpdateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !editingTransaction) return;

    if (!formData.transaction_name.trim() || !formData.amount) {
      setError('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/transactions/${editingTransaction.transactionId}/user/${userId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            transaction_name: formData.transaction_name.trim(),
            amount: parseFloat(formData.amount),
            type: formData.type,
            category: formData.category,
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to update transaction');

      // Refresh data
      await fetchTransactions();
      await fetchTotals();
      closeModal();
    } catch (err) {
      console.error('Error updating transaction:', err);
      setError('Failed to update transaction');
    }
  };

  const handleDeleteTransaction = async (transactionId: number) => {
    if (!userId) return;
    
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/transactions/${transactionId}/user/${userId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) throw new Error('Failed to delete transaction');

      // Refresh data
      await fetchTransactions();
      await fetchTotals();
    } catch (err) {
      console.error('Error deleting transaction:', err);
      setError('Failed to delete transaction');
    }
  };

  const openEditModal = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      transaction_name: transaction.transactionName,
      amount: transaction.amount.toString(),
      type: transaction.type,
      category: transaction.category,
    });
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingTransaction(null);
    setFormData({
      transaction_name: '',
      amount: '',
      type: 'expense',
      category: 'Food',
    });
    setError('');
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    navigate('/');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KW', {
      style: 'decimal',
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(amount) + ' KD';
  };

  if (isLoading) {
    return (
      <div className="transactions-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="transactions-container">
      <header className="transactions-header">
        <div>
          <h1>Expense Tracker</h1>
          <p className="welcome-text">Welcome, {userName}!</p>
        </div>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {/* Totals Section */}
      {totals && (
        <div className="totals-section">
          <div className="total-card income">
            <h3>Total Income</h3>
            <p className="total-amount">{formatCurrency(totals.totalIncome)}</p>
          </div>
          <div className="total-card expense">
            <h3>Total Expenses</h3>
            <p className="total-amount">{formatCurrency(totals.totalExpenses)}</p>
          </div>
          <div className="total-card balance">
            <h3>Balance</h3>
            <p className="total-amount">{formatCurrency(totals.totalAmount)}</p>
          </div>
        </div>
      )}

      <div className="transactions-content">
        <div className="transactions-header-section">
          <h2>Transactions</h2>
          <button className="add-button" onClick={() => setShowAddModal(true)}>
            + Add Transaction
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="transactions-list">
          {transactions.length === 0 ? (
            <div className="empty-state">
              <p>No transactions yet. Add your first transaction!</p>
            </div>
          ) : (
            transactions.map((transaction) => (
              <div key={transaction.transactionId} className="transaction-item">
                <div className="transaction-info">
                  <div className="transaction-main">
                    <h3 className="transaction-name">{transaction.transactionName}</h3>
                    <span className={`transaction-type ${transaction.type}`}>
                      {transaction.type}
                    </span>
                  </div>
                  <div className="transaction-details">
                    <span className="transaction-category">{transaction.category}</span>
                    <span className="transaction-date">{formatDate(transaction.createdAt)}</span>
                  </div>
                </div>
                <div className="transaction-amount-section">
                  <p className={`transaction-amount ${transaction.type}`}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(Math.abs(transaction.amount))}
                  </p>
                  <div className="transaction-actions">
                    <button
                      className="edit-button"
                      onClick={() => openEditModal(transaction)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => handleDeleteTransaction(transaction.transactionId)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
              </h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <form
              onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
              className="transaction-form"
            >
              <div className="form-group">
                <label htmlFor="transaction_name" className="form-label">
                  Transaction Name
                </label>
                <input
                  type="text"
                  id="transaction_name"
                  className="form-input"
                  placeholder="e.g., Rent, Salary, Groceries"
                  value={formData.transaction_name}
                  onChange={(e) => {
                    setFormData({ ...formData, transaction_name: e.target.value });
                    setError('');
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="amount" className="form-label">
                  Amount
                </label>
                <input
                  type="number"
                  id="amount"
                  className="form-input"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => {
                    setFormData({ ...formData, amount: e.target.value });
                    setError('');
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="type" className="form-label">
                  Type
                </label>
                <select
                  id="type"
                  className="form-input"
                  value={formData.type}
                  onChange={(e) => {
                    setFormData({ ...formData, type: e.target.value as 'expense' | 'income' });
                    setError('');
                  }}
                  required
                >
                  {TRANSACTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="category" className="form-label">
                  Category
                </label>
                <select
                  id="category"
                  className="form-input"
                  value={formData.category}
                  onChange={(e) => {
                    setFormData({ ...formData, category: e.target.value });
                    setError('');
                  }}
                  required
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="submit-button">
                {editingTransaction ? 'Update Transaction' : 'Add Transaction'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;

