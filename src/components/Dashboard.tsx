import { Transaction, Budget, SavingsGoal } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { AIInsights } from './AIInsights';
import { cn } from '../lib/utils';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  selectedMonth: Date;
}

export function Dashboard({ transactions, budgets, goals, selectedMonth }: DashboardProps) {
  const currentMonth = startOfMonth(selectedMonth);
  const endOfActiveMonth = endOfMonth(selectedMonth);
  
  const monthlyStats = transactions
    .filter(t => isWithinInterval(new Date(t.date), { start: currentMonth, end: endOfActiveMonth }))
    .reduce((acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expenses += t.amount;
      return acc;
    }, { income: 0, expenses: 0 });

  const totalBalance = transactions.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

  const prevMonth = startOfMonth(subMonths(selectedMonth, 1));
  const prevMonthlyStats = transactions
    .filter(t => isWithinInterval(new Date(t.date), { start: prevMonth, end: endOfMonth(prevMonth) }))
    .reduce((acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expenses += t.amount;
      return acc;
    }, { income: 0, expenses: 0 });

  const incomeGrowth = prevMonthlyStats.income ? ((monthlyStats.income - prevMonthlyStats.income) / prevMonthlyStats.income) * 100 : 0;
  const expenseGrowth = prevMonthlyStats.expenses ? ((monthlyStats.expenses - prevMonthlyStats.expenses) / prevMonthlyStats.expenses) * 100 : 0;

  // Chart data (always 6 months ending at selectedMonth)
  const chartData = Array.from({ length: 6 }).map((_, i) => {
    const month = subMonths(selectedMonth, 5 - i);
    const mStart = startOfMonth(month);
    const mEnd = endOfMonth(month);
    const stats = transactions
      .filter(t => isWithinInterval(new Date(t.date), { start: mStart, end: mEnd }))
      .reduce((acc, t) => {
        if (t.type === 'income') acc.income += t.amount;
        else acc.expenses += t.amount;
        return acc;
      }, { income: 0, expenses: 0 });

    return { name: format(month, 'MMM'), income: stats.income, expenses: stats.expenses };
  });

  const categoryData = transactions
    .filter(t => t.type === 'expense' && isWithinInterval(new Date(t.date), { start: currentMonth, end: endOfActiveMonth }))
    .reduce((acc: any[], t) => {
      const existing = acc.find(i => i.name === t.category);
      if (existing) existing.value += t.amount;
      else acc.push({ name: t.category, value: t.amount });
      return acc;
    }, []);

  const COLORS = ['#6366F1', '#94A3B8', '#1E293B', '#CBD5E1', '#475569', '#312E81', '#4F46E5'];

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <SummaryCard 
          title="Total Net Worth" 
          value={totalBalance} 
          trend={incomeGrowth >= 0 ? `+${incomeGrowth.toFixed(1)}%` : `${incomeGrowth.toFixed(1)}%`}
          isPositive={incomeGrowth >= 0}
        />
        <SummaryCard 
          title="Monthly Expenses" 
          value={monthlyStats.expenses} 
          trend={expenseGrowth >= 0 ? `+${expenseGrowth.toFixed(1)}%` : `${expenseGrowth.toFixed(1)}%`}
          isPositive={expenseGrowth < 0} // Decreasing expenses is positive
        />
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Savings Goal Progress</p>
            <h2 className="text-2xl font-bold text-slate-900">${goals.reduce((s, g) => s + (g.allocations || []).reduce((sum, a) => sum + a.amount, 0), 0).toLocaleString()}</h2>
          </div>
          <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
             <div 
               className="bg-indigo-600 h-full transition-all duration-1000" 
               style={{ width: `${Math.min(100, (goals.reduce((s, g) => s + (g.allocations || []).reduce((sum, a) => sum + a.amount, 0), 0) / (goals.reduce((s, g) => s + g.targetAmount, 0) || 1)) * 100)}%` }}
             ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Main Chart */}
        <div className="lg:col-span-3 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-800">Spending Habits</h3>
              <p className="text-xs text-slate-500">Categorized spending across the last 30 days</p>
            </div>
          </div>
          <div className="h-[300px] w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorIndigo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="income" stroke="#6366F1" fillOpacity={1} fill="url(#colorIndigo)" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="#94A3B8" fillOpacity={0} strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses Pie or Category Breakdowns */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <h3 className="font-bold text-slate-800 mb-4">Category Breakdown</h3>
          <div className="space-y-4">
             {categoryData.length > 0 ? categoryData.sort((a,b) => b.value - a.value).map((item, index) => (
               <div key={item.name} className="space-y-2">
                 <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{item.name}</span>
                    <span className="text-indigo-600 font-bold">${item.value.toLocaleString()}</span>
                 </div>
                 <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                   <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(100, (item.value / monthlyStats.expenses) * 100)}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }} 
                   />
                 </div>
               </div>
             )) : (
               <p className="text-center text-slate-400 py-12 text-sm italic">No expenses recorded this month.</p>
             )}
          </div>
        </div>
      </div>

      <AIInsights 
        transactions={transactions} 
        budgets={budgets.filter(b => b.month === format(selectedMonth, 'yyyy-MM'))} 
        goals={goals} 
      />
    </div>
  );
}

function SummaryCard({ title, value, trend, isPositive }: { title: string, value: number, trend: string, isPositive: boolean }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h2 className="text-2xl font-bold text-slate-900">${value.toLocaleString()}</h2>
      <div className={cn(
        "mt-2 flex items-center text-xs font-bold",
        isPositive ? "text-green-600" : "text-red-600"
      )}>
        <svg className={cn("w-3 h-3 mr-1", !isPositive && "rotate-180")} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clip-rule="evenodd"></path>
        </svg>
        {trend} from last month
      </div>
    </div>
  );
}

