import { useState, useEffect } from 'react';
import { Transaction, Budget, SavingsGoal } from '../types';
import { format } from 'date-fns';

export function useFinanceData() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('budgets');
    return saved ? JSON.parse(saved) : [];
  });
  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('goals');
    return saved ? JSON.parse(saved) : [];
  });

  // Save changes
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [goals]);

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...t, id: crypto.randomUUID() };
    setTransactions(prev => [newTransaction, ...prev]);
    
    // Update budget spent amount automatically
    const monthStr = format(new Date(t.date), 'yyyy-MM');
    setBudgets(prev => prev.map(b => {
      if (b.category === t.category && b.month === monthStr) {
        return { ...b, spent: b.spent + (t.type === 'expense' ? t.amount : 0) };
      }
      return b;
    }));
  };

  const deleteTransaction = (id: string) => {
    const t = transactions.find(tx => tx.id === id);
    if (!t) return;

    setTransactions(prev => prev.filter(tx => tx.id !== id));
    
    // Reverse budget update
    const monthStr = format(new Date(t.date), 'yyyy-MM');
    setBudgets(prev => prev.map(b => {
      if (b.category === t.category && b.month === monthStr) {
        return { ...b, spent: Math.max(0, b.spent - (t.type === 'expense' ? t.amount : 0)) };
      }
      return b;
    }));
  };

  const setBudget = (category: Transaction['category'], limit: number, month?: string) => {
    const monthStr = month || format(new Date(), 'yyyy-MM');
    setBudgets(prev => {
      const existing = prev.find(b => b.category === category && b.month === monthStr);
      if (existing) {
        return prev.map(b => b.id === existing.id ? { ...b, limit } : b);
      }
      return [...prev, {
        id: crypto.randomUUID(),
        category,
        limit,
        spent: transactions
          .filter(t => t.category === category && format(new Date(t.date), 'yyyy-MM') === monthStr && t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0),
        month: monthStr
      }];
    });
  };

  const updateGoal = (goal: SavingsGoal) => {
    setGoals(prev => {
      const existing = prev.find(g => g.id === goal.id);
      if (existing) return prev.map(g => g.id === goal.id ? goal : g);
      return [...prev, { ...goal, allocations: goal.allocations || [] }];
    });
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const addAllocation = (goalId: string, amount: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        const newAllocation = {
          id: crypto.randomUUID(),
          amount,
          date: new Date().toISOString()
        };
        return { ...g, allocations: [...(g.allocations || []), newAllocation] };
      }
      return g;
    }));
  };

  const updateAllocation = (goalId: string, allocationId: string, amount: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        return {
          ...g,
          allocations: (g.allocations || []).map(a => a.id === allocationId ? { ...a, amount } : a)
        };
      }
      return g;
    }));
  };

  const deleteAllocation = (goalId: string, allocationId: string) => {
    setGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        return {
          ...g,
          allocations: (g.allocations || []).filter(a => a.id !== allocationId)
        };
      }
      return g;
    }));
  };

  const applyBudgetToYear = (category: Transaction['category'], limit: number, year: number) => {
    setBudgets(prev => {
      let currentBudgets = [...prev];
      for (let month = 0; month < 12; month++) {
        const date = new Date(year, month, 1);
        const monthStr = format(date, 'yyyy-MM');
        const existingIndex = currentBudgets.findIndex(b => b.category === category && b.month === monthStr);
        
        if (existingIndex > -1) {
          currentBudgets[existingIndex] = { ...currentBudgets[existingIndex], limit };
        } else {
          currentBudgets.push({
            id: crypto.randomUUID(),
            category,
            limit,
            spent: transactions
              .filter(t => t.category === category && format(new Date(t.date), 'yyyy-MM') === monthStr && t.type === 'expense')
              .reduce((sum, t) => sum + t.amount, 0),
            month: monthStr
          });
        }
      }
      return currentBudgets;
    });
  };

  return {
    transactions,
    budgets,
    goals,
    addTransaction,
    deleteTransaction,
    setBudget,
    applyBudgetToYear,
    updateGoal,
    deleteGoal,
    addAllocation,
    updateAllocation,
    deleteAllocation
  };
}
