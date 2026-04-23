import { Budget, Category } from '../types';
import { format, getYear } from 'date-fns';
import { cn } from '../lib/utils';
import { Target, AlertCircle, CalendarRange, Check } from 'lucide-react';
import { useState } from 'react';

interface BudgetManagerProps {
  budgets: Budget[];
  setBudget: (category: Category, limit: number, month?: string) => void;
  applyBudgetToYear: (category: Category, limit: number, year: number) => void;
  selectedMonth: Date;
}

const CATEGORIES: Category[] = [
  'Food & Dining', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Bills & Utilities', 'Other'
];

export function BudgetManager({ budgets, setBudget, applyBudgetToYear, selectedMonth }: BudgetManagerProps) {
  const currentMonth = format(selectedMonth, 'yyyy-MM');
  const monthLabel = format(selectedMonth, 'MMMM yyyy');
  const currentYear = getYear(selectedMonth);

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 leading-tight">Monthly Control</h2>
          <p className="text-slate-500 font-medium tracking-tight">Active budgets for {monthLabel}.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {CATEGORIES.map((category) => (
          <BudgetCard 
            key={category} 
            category={category} 
            year={currentYear}
            budget={budgets.find(b => b.category === category && b.month === currentMonth)}
            onSave={(limit) => setBudget(category, limit, currentMonth)}
            onApplyYear={(limit) => applyBudgetToYear(category, limit, currentYear)}
          />
        ))}
      </div>
    </div>
  );
}

function BudgetCard({ 
  category, 
  budget, 
  year, 
  onSave, 
  onApplyYear 
}: { 
  category: Category, 
  budget?: Budget, 
  year: number, 
  onSave: (limit: number) => void,
  onApplyYear: (limit: number) => void 
}) {
  const [inputValue, setInputValue] = useState('');
  const [showApplied, setShowApplied] = useState(false);
  const percent = budget ? Math.min(100, (budget.spent / budget.limit) * 100) : 0;
  const isOver = budget && budget.spent > budget.limit;

  const handleSave = () => {
    const val = parseFloat(inputValue);
    if (!isNaN(val) && val >= 0) {
      onSave(val);
      setInputValue('');
    }
  };

  const handleApplyYear = () => {
    const val = inputValue ? parseFloat(inputValue) : (budget?.limit || 0);
    if (!isNaN(val) && val >= 0) {
      onApplyYear(val);
      setInputValue('');
      setShowApplied(true);
      setTimeout(() => setShowApplied(false), 2000);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md group">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="font-bold text-slate-800 tracking-tight">{category}</h4>
        <div className="flex items-center gap-2">
          {isOver && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
              <AlertCircle size={10}/> Limit Exceeded
            </span>
          )}
          <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">Limit: ${budget?.limit || 0}</span>
        </div>
      </div>

      <div className="relative mb-6 h-2 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            isOver ? "bg-red-500" : percent > 85 ? "bg-amber-400" : "bg-indigo-500"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Spent</span>
          <p className="text-xl font-bold text-slate-800 tracking-tight">${budget?.spent.toLocaleString() || 0}</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200">
            <input
              type="number"
              placeholder="Set limit"
              className="w-20 bg-transparent px-2 py-1 text-xs font-bold outline-none"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button 
              onClick={handleSave}
              className={cn(
                "p-1.5 rounded-md transition-all",
                inputValue ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "text-slate-300 pointer-events-none"
              )}
              title="Set for this month"
            >
              <Target size={14} />
            </button>
            <div className="w-[1px] h-4 bg-slate-200 mx-1" />
            <button 
              onClick={handleApplyYear}
              className={cn(
                "p-1.5 rounded-md transition-all flex items-center gap-1",
                showApplied ? "bg-emerald-500 text-white" : "hover:bg-slate-200 text-slate-500"
              )}
              title={`Apply to all of ${year}`}
            >
              {showApplied ? <Check size={14} /> : <CalendarRange size={14} />}
              <span className="text-[8px] font-extrabold uppercase hidden group-hover:inline-block">Year</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

