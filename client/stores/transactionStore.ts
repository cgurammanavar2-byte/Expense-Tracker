import { useState, useCallback } from "react";
import { Transaction, Category } from "@/types/transaction";

let transactions: Transaction[] = [];
let listeners: Set<() => void> = new Set();

function notifyListeners() {
  listeners.forEach(listener => listener());
}

export function useTransactionStore() {
  const [, forceUpdate] = useState({});

  const subscribe = useCallback(() => {
    const listener = () => forceUpdate({});
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, []);

  useState(() => {
    const unsubscribe = subscribe();
    return unsubscribe;
  });

  const addTransaction = useCallback((transaction: Omit<Transaction, "id">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    transactions = [newTransaction, ...transactions];
    notifyListeners();
    return newTransaction;
  }, []);

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    transactions = transactions.map(t =>
      t.id === id ? { ...t, ...updates } : t
    );
    notifyListeners();
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    transactions = transactions.filter(t => t.id !== id);
    notifyListeners();
  }, []);

  const addMultipleTransactions = useCallback((newTransactions: Omit<Transaction, "id">[]) => {
    const transactionsWithIds = newTransactions.map(t => ({
      ...t,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    }));
    transactions = [...transactionsWithIds, ...transactions];
    notifyListeners();
    return transactionsWithIds;
  }, []);

  const getTransactionsByDateRange = useCallback((startDate: Date, endDate: Date) => {
    return transactions.filter(t => {
      const date = new Date(t.date);
      return date >= startDate && date <= endDate;
    });
  }, []);

  const getTransactionsByCategory = useCallback((category: Category) => {
    return transactions.filter(t => t.category === category);
  }, []);

  return {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addMultipleTransactions,
    getTransactionsByDateRange,
    getTransactionsByCategory,
  };
}
