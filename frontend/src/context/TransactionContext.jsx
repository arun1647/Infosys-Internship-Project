import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const TransactionContext = createContext();

export const useTransactions = () => useContext(TransactionContext);

export const TransactionProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/transactions');
      if (res.data.success) {
        setTransactions(res.data.data);
      } else {
        setError('Failed to fetch transactions.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while fetching transactions.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addTransaction = async (transactionData) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post('/transactions', transactionData);
      if (res.data.success) {
        setTransactions(prev => [res.data.data, ...prev]);
        return { success: true };
      }
      return { success: false, error: 'Failed to add transaction.' };
    } catch (err) {
      const errMessage = err.response?.data?.error || 'An error occurred while adding the transaction.';
      setError(errMessage);
      return { success: false, error: errMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTransaction = async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.delete(`/transactions/${id}`);
      if (res.data.success) {
        setTransactions(prev => prev.filter(tx => tx._id !== id));
        return { success: true };
      }
      return { success: false, error: 'Failed to delete transaction.' };
    } catch (err) {
      const errMessage = err.response?.data?.error || 'An error occurred while deleting the transaction.';
      setError(errMessage);
      return { success: false, error: errMessage };
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
       fetchTransactions();
    }
  }, [fetchTransactions, isAuthenticated]);

  return (
    <TransactionContext.Provider value={{ transactions, isLoading, error, fetchTransactions, addTransaction, deleteTransaction }}>
      {children}
    </TransactionContext.Provider>
  );
};
