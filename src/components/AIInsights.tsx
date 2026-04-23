import { useState, useEffect } from 'react';
import { Transaction, Budget, SavingsGoal, FinancialInsight } from '../types';
import { getFinancialInsights } from '../services/geminiService';
import { Sparkles, AlertCircle, TrendingUp, Lightbulb, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';

interface AIInsightsProps {
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
}

export function AIInsights({ transactions, budgets, goals }: AIInsightsProps) {
  const [insights, setInsights] = useState<FinancialInsight[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    if (transactions.length === 0) return;
    setLoading(true);
    const data = await getFinancialInsights(transactions, budgets, goals);
    setInsights(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <section className="space-y-4 pb-8">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <Sparkles className="text-indigo-500" size={20} />
          <h3 className="text-lg font-bold text-slate-800 tracking-tight">Pro AI Insights</h3>
        </div>
        <button 
          onClick={fetchInsights}
          disabled={loading}
          className="text-xs font-bold text-slate-500 hover:text-indigo-600 disabled:opacity-50 transition-colors uppercase tracking-widest"
        >
          {loading ? 'Analyzing Data...' : 'Refresh'}
        </button>
      </div>

      {loading ? (
        <div className="bg-indigo-900/5 h-32 animate-pulse rounded-xl border border-indigo-100" />
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {insights.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-indigo-900 rounded-xl p-6 text-white flex flex-col md:flex-row items-center justify-between border-b-4 border-indigo-700 shadow-lg"
              >
                <div className="flex items-center space-x-6 mb-4 md:mb-0">
                  <div className="bg-indigo-500/30 p-3 rounded-full shrink-0">
                    <Zap className="w-8 h-8 text-indigo-200" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg leading-tight">{insights[0].title}</h4>
                    <p className="text-indigo-200 text-sm mt-1 max-w-2xl">{insights[0].content}</p>
                  </div>
                </div>
                <button className="whitespace-nowrap bg-white text-indigo-900 px-6 py-2 rounded-lg font-bold hover:bg-indigo-50 transition-colors shadow-md text-sm">
                  Apply Strategy
                </button>
              </motion.div>
            ) : null}

            {insights.slice(1).map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={cn(
                  "p-5 rounded-xl border flex gap-4 items-start",
                  insight.type === 'alert' ? 'bg-red-50 border-red-100' : 
                  insight.type === 'saving' ? 'bg-emerald-50 border-emerald-100' : 
                  'bg-white border-slate-200 shadow-sm'
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg shrink-0",
                  insight.type === 'alert' ? 'bg-red-100 text-red-600' : 
                  insight.type === 'saving' ? 'bg-emerald-100 text-emerald-600' : 
                  'bg-slate-100 text-slate-500'
                )}>
                  {insight.type === 'alert' ? <AlertCircle size={18} /> : 
                   insight.type === 'saving' ? <TrendingUp size={18} /> : 
                   <Lightbulb size={18} />}
                </div>
                <div>
                  <h5 className="font-bold text-slate-800 text-sm leading-tight">{insight.title}</h5>
                  <p className="text-slate-600 text-sm mt-1">{insight.content}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {insights.length === 0 && !loading && (
            <div className="py-12 text-center bg-white rounded-xl border border-dashed border-slate-200">
               <Sparkles className="mx-auto mb-2 text-slate-200" size={32} />
               <p className="text-sm text-slate-400">Add transactions to generate pro insights.</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

