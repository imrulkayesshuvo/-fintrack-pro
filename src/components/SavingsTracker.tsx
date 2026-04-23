import { SavingsGoal, Allocation } from '../types';
import { Target, Plus, Trash2, CheckCircle2, History, Edit2, Check, X as CloseIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { format } from 'date-fns';

interface SavingsTrackerProps {
  goals: SavingsGoal[];
  updateGoal: (goal: SavingsGoal) => void;
  deleteGoal: (id: string) => void;
  addAllocation: (goalId: string, amount: number) => void;
  updateAllocation: (goalId: string, allocationId: string, amount: number) => void;
  deleteAllocation: (goalId: string, allocationId: string) => void;
}

export function SavingsTracker({ 
  goals, 
  updateGoal, 
  deleteGoal, 
  addAllocation, 
  updateAllocation, 
  deleteAllocation 
}: SavingsTrackerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', targetAmount: 0 });

  const handleAdd = () => {
    if (!newGoal.name || newGoal.targetAmount <= 0) return;
    updateGoal({
      id: crypto.randomUUID(),
      name: newGoal.name,
      targetAmount: newGoal.targetAmount,
      allocations: [],
    });
    setNewGoal({ name: '', targetAmount: 0 });
    setIsAdding(false);
  };

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 leading-tight">Capital Accumulation</h2>
          <p className="text-slate-500 font-medium tracking-tight">Strategy and progress for long-term targets.</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="mt-4 flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 sm:mt-0 uppercase tracking-widest"
        >
          <Plus size={14} /> Initialize Goal
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {isAdding && (
          <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-6">
            <h4 className="mb-4 font-bold text-slate-800">New Strategic Objective</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Objective Name"
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                value={newGoal.name}
                onChange={(e) => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
              />
              <input
                type="number"
                placeholder="Target Capital ($)"
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                value={newGoal.targetAmount || ''}
                onChange={(e) => setNewGoal(prev => ({ ...prev, targetAmount: parseFloat(e.target.value) }))}
              />
              <div className="flex gap-2">
                <button onClick={handleAdd} className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md">Execute</button>
                <button onClick={() => setIsAdding(false)} className="flex-1 rounded-lg bg-white border border-slate-200 py-2.5 text-xs font-bold text-slate-500">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {goals.map((goal) => (
          <GoalCard 
            key={goal.id} 
            goal={goal} 
            deleteGoal={deleteGoal} 
            addAllocation={addAllocation}
            updateAllocation={updateAllocation}
            deleteAllocation={deleteAllocation}
          />
        ))}

        {goals.length === 0 && !isAdding && (
          <div className="py-24 text-center bg-white rounded-xl border border-dashed border-slate-200">
             <Target className="mx-auto mb-4 text-slate-200" size={48} />
             <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No Strategic Objectives Defined</p>
          </div>
        )}
      </div>
    </div>
  );
}

function GoalCard({ 
  goal, 
  deleteGoal, 
  addAllocation, 
  updateAllocation, 
  deleteAllocation 
}: { 
  goal: SavingsGoal, 
  deleteGoal: (id: string) => void,
  addAllocation: (goalId: string, amount: number) => void,
  updateAllocation: (goalId: string, allocationId: string, amount: number) => void,
  deleteAllocation: (goalId: string, allocationId: string) => void
}) {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const currentAmount = (goal.allocations || []).reduce((sum, a) => sum + a.amount, 0);
  const percent = Math.min(100, (currentAmount / goal.targetAmount) * 100);
  const isComplete = currentAmount >= goal.targetAmount;

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl",
              isComplete ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"
            )}>
              {isComplete ? <CheckCircle2 size={20} /> : <Target size={20} />}
            </div>
            <div>
              <h4 className="font-bold text-slate-800 tracking-tight">{goal.name}</h4>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target: ${goal.targetAmount.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
              className={cn(
                "p-2 rounded-lg transition-colors border",
                isHistoryOpen ? "bg-indigo-50 border-indigo-100 text-indigo-600" : "bg-white border-slate-200 text-slate-400 hover:text-indigo-600"
              )}
              title="Allocation History"
            >
              <History size={16} />
            </button>
            <button 
              onClick={() => deleteGoal(goal.id)}
              className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-2 mb-6">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-500 uppercase tracking-tight">Realization Progress</span>
            <span className="text-indigo-600">{Math.round(percent)}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full transition-all duration-1000 ease-out",
                isComplete ? "bg-emerald-500" : "bg-indigo-500"
              )}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
          <div>
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Accumulated Capital</span>
             <p className="text-xl font-bold text-slate-900 tracking-tight">${currentAmount.toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-3">
             {!isComplete && (
                <div className="relative">
                  <input
                    type="number"
                    placeholder="+ Allocate"
                    className="w-32 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none transition-all focus:border-indigo-500 focus:bg-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = parseFloat((e.target as HTMLInputElement).value);
                        if (!isNaN(val)) {
                          addAllocation(goal.id, val);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                </div>
              )}
              {isComplete && <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">Target Reached</span>}
          </div>
        </div>
      </div>

      {isHistoryOpen && (
        <div className="bg-slate-50 border-t border-slate-200 p-6 animate-in slide-in-from-top-2 duration-200">
           <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Allocation Audit Trail</h5>
           <div className="space-y-2">
             {(goal.allocations || []).length > 0 ? (
               goal.allocations.map((allocation) => (
                 <AllocationItem 
                   key={allocation.id} 
                   allocation={allocation} 
                   onUpdate={(amount) => updateAllocation(goal.id, allocation.id, amount)}
                   onDelete={() => deleteAllocation(goal.id, allocation.id)}
                 />
               ))
             ) : (
               <p className="text-xs text-slate-400 italic py-2 text-center">No allocations recorded for this objective.</p>
             )}
           </div>
        </div>
      )}
    </div>
  );
}

function AllocationItem({ 
  allocation, 
  onUpdate, 
  onDelete 
}: { 
  allocation: Allocation, 
  onUpdate: (amount: number) => void, 
  onDelete: () => void 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(allocation.amount.toString());

  const handleUpdate = () => {
    const val = parseFloat(editValue);
    if (!isNaN(val)) {
      onUpdate(val);
      setIsEditing(false);
    }
  };

  return (
    <div className="flex items-center justify-between bg-white px-4 py-3 rounded-lg border border-slate-200 group transition-all hover:border-indigo-200">
      <div className="flex items-center gap-4">
        <div className="w-1 h-6 bg-slate-200 rounded-full group-hover:bg-indigo-300 transition-colors" />
        <div>
           {isEditing ? (
             <div className="flex items-center gap-2">
               <input 
                type="number"
                className="w-24 rounded border border-slate-200 px-2 py-1 text-xs font-bold outline-none focus:border-indigo-500"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                autoFocus
               />
               <button onClick={handleUpdate} className="text-emerald-600 hover:bg-emerald-50 p-1 rounded"><Check size={14}/></button>
               <button onClick={() => setIsEditing(false)} className="text-red-600 hover:bg-red-50 p-1 rounded"><CloseIcon size={14}/></button>
             </div>
           ) : (
             <p className="text-sm font-bold text-slate-800">${allocation.amount.toLocaleString()}</p>
           )}
           <p className="text-[10px] font-medium text-slate-400 capitalize">
             {format(new Date(allocation.date), 'MMM dd, yyyy • HH:mm:ss')}
           </p>
        </div>
      </div>
      {!isEditing && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
            onClick={() => setIsEditing(true)}
            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
           >
             <Edit2 size={14} />
           </button>
           <button 
            onClick={onDelete}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
           >
             <Trash2 size={14} />
           </button>
        </div>
      )}
    </div>
  );
}

