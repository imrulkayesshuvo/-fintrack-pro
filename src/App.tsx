/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useFinanceData } from './hooks/useFinanceData';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { BudgetManager } from './components/BudgetManager';
import { SavingsTracker } from './components/SavingsTracker';
import { LayoutDashboard, ReceiptText, PiggyBank, Target, Plus, ShieldCheck, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { cn } from './lib/utils';
import { AddTransactionModal } from './components/AddTransactionModal';
import { motion, AnimatePresence } from 'motion/react';
import { format, addMonths, subMonths, startOfMonth } from 'date-fns';

type Tab = 'dashboard' | 'transactions' | 'budgets' | 'goals';

export default function App() {
  const finance = useFinanceData();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(startOfMonth(new Date()));

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ReceiptText },
    { id: 'budgets', label: 'Budgets', icon: PiggyBank },
    { id: 'goals', label: 'Savings Goals', icon: Target },
  ] as const;

  const currentMonthLabel = format(selectedMonth, 'MMMM yyyy');

  const goToPrevMonth = () => setSelectedMonth(prev => subMonths(prev, 1));
  const goToNextMonth = () => setSelectedMonth(prev => addMonths(prev, 1));
  const goToCurrentMonth = () => setSelectedMonth(startOfMonth(new Date()));

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="fixed bottom-0 left-0 right-0 z-50 flex h-16 border-t border-slate-200 bg-white md:static md:flex md:h-full md:w-64 md:flex-col md:border-r md:border-t-0 md:bg-slate-900">
        <div className="hidden md:block p-6">
          <div className="flex items-center space-x-3 mb-10">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <PiggyBank size={20} />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">FinTrack Pro</span>
          </div>
          
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={cn(
                    "w-full flex items-center space-x-3 px-4 py-3 transition-all duration-200 rounded-lg font-medium",
                    isActive 
                      ? "bg-indigo-600/10 text-indigo-400 border-l-4 border-indigo-500" 
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  )}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile Nav */}
        <div className="flex w-full items-center justify-around md:hidden">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1",
                  isActive ? "text-indigo-600" : "text-slate-400"
                )}
              >
                <Icon size={20} />
                <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
           <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
          >
            <Plus size={24} />
          </button>
        </div>

        <div className="mt-auto hidden md:block p-6">
          <div className="bg-slate-800 rounded-xl p-4">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-2 tracking-widest">System Status</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-green-400 font-medium">Secure Sync</span>
              <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div>
            </div>
          </div>
          
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-bold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-700 active:scale-95"
          >
            <Plus size={18} />
            <span>Add Entry</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-6">
            <h1 className="hidden lg:block text-lg font-semibold text-slate-800">
              Financial Overview
            </h1>
            
            <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200">
              <button 
                onClick={goToPrevMonth}
                className="p-1 hover:bg-white hover:shadow-sm rounded-md transition-all text-slate-500"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                onClick={goToCurrentMonth}
                className="px-3 py-1 flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-indigo-600"
              >
                <Calendar size={14} className="text-indigo-500" />
                {currentMonthLabel}
              </button>
              <button 
                onClick={goToNextMonth}
                className="p-1 hover:bg-white hover:shadow-sm rounded-md transition-all text-slate-500"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-bold text-slate-900 tracking-tight">FinTrack User</span>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest leading-none mt-1">Premium Plan</span>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 overflow-hidden">
               <ShieldCheck size={20} className="text-indigo-500" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
          <div className="mx-auto max-w-6xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'dashboard' && <Dashboard {...finance} selectedMonth={selectedMonth} />}
                {activeTab === 'transactions' && <TransactionList {...finance} selectedMonth={selectedMonth} />}
                {activeTab === 'budgets' && <BudgetManager 
                  budgets={finance.budgets} 
                  setBudget={finance.setBudget} 
                  applyBudgetToYear={finance.applyBudgetToYear}
                  selectedMonth={selectedMonth} 
                />}
                {activeTab === 'goals' && <SavingsTracker 
                  goals={finance.goals} 
                  updateGoal={finance.updateGoal} 
                  deleteGoal={finance.deleteGoal}
                  addAllocation={finance.addAllocation}
                  updateAllocation={finance.updateAllocation}
                  deleteAllocation={finance.deleteAllocation}
                />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      <AddTransactionModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={finance.addTransaction} 
      />
    </div>
  );
}



