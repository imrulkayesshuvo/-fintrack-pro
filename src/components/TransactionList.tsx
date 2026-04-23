import { Transaction } from '../types';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Trash2, ShoppingCart, Coffee, Car, CreditCard, HeartPulse, Receipt, MoreHorizontal, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { cn } from '../lib/utils';

interface TransactionListProps {
  transactions: Transaction[];
  deleteTransaction: (id: string) => void;
  selectedMonth: Date;
}

const CATEGORY_ICONS: Record<string, any> = {
  'Food & Dining': Coffee,
  'Transport': Car,
  'Shopping': ShoppingCart,
  'Entertainment': Receipt,
  'Health': HeartPulse,
  'Bills & Utilities': CreditCard,
  'Income': ArrowUpRight,
  'Other': MoreHorizontal,
};

export function TransactionList({ transactions, deleteTransaction, selectedMonth }: TransactionListProps) {
  const filteredTransactions = transactions.filter(t => 
    isWithinInterval(new Date(t.date), {
      start: startOfMonth(selectedMonth),
      end: endOfMonth(selectedMonth)
    })
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 leading-tight">Transaction Ledger</h2>
          <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-widest border border-indigo-100">
            {filteredTransactions.length} Records
          </div>
        </div>
        <p className="text-slate-500 font-medium tracking-tight">Verified financial history records for {format(selectedMonth, 'MMMM yyyy')}.</p>
      </header>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Resource</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Category</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Timestamp</th>
                <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-widest text-slate-500">Value</th>
                <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-widest text-slate-500"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((t) => {
                const Icon = CATEGORY_ICONS[t.category] || MoreHorizontal;
                const isIncome = t.type === 'income';
                return (
                  <tr key={t.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-lg border",
                          isIncome ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-slate-50 border-slate-100 text-slate-600"
                        )}>
                          <Icon size={16} />
                        </div>
                        <span className="font-bold text-slate-700 tracking-tight">{t.description}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-400">
                      {format(new Date(t.date), 'MMM d, yyyy')}
                    </td>
                    <td className={cn(
                      "px-6 py-4 text-right font-bold tracking-tight",
                      isIncome ? "text-emerald-600" : "text-slate-900"
                    )}>
                      <div className="flex items-center justify-end gap-1">
                        {isIncome ? <ArrowUpRight size={12}/> : <ArrowDownLeft size={12}/>}
                        ${t.amount.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => deleteTransaction(t.id)}
                        className="rounded-full p-2 text-slate-200 opacity-0 transition-all hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-20">
                      <Receipt size={48} className="text-slate-400" />
                      <p className="text-sm font-bold uppercase tracking-widest">No Records Found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


