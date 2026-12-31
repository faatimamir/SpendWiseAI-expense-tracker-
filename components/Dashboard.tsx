import React, { useMemo, useState, useRef, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { Transaction, FilterType, Category, CurrencyConfig } from '../types';
import { TrendingUp, TrendingDown, DollarSign, Wallet, PieChart as PieIcon, Pencil, Check, X } from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  filter: FilterType;
  setFilter: (filter: FilterType) => void;
  currency: CurrencyConfig;
  initialBalance: number;
  onUpdateInitialBalance: (newBalance: number) => void;
  monthlyBudget: number;
  onUpdateMonthlyBudget: (newBudget: number) => void;
}

const COLORS = ['#6366f1', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b', '#ef4444', '#3b82f6', '#64748b'];

export const Dashboard: React.FC<DashboardProps> = ({ 
  transactions, 
  filter, 
  setFilter, 
  currency,
  initialBalance,
  onUpdateInitialBalance,
  monthlyBudget,
  onUpdateMonthlyBudget
}) => {
  
  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [editIncomeValue, setEditIncomeValue] = useState('');
  const [budgetInput, setBudgetInput] = useState(monthlyBudget ? String(monthlyBudget) : '');
  const editInputRef = useRef<HTMLInputElement>(null);

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    if (filter === 'all') return transactions;
    
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      if (filter === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        return tDate >= oneWeekAgo;
      }
      if (filter === 'month') {
        return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [transactions, filter]);

  const stats = useMemo(() => {
    let incomeFromTransactions = 0;
    let expense = 0;
    
    filteredTransactions.forEach(t => {
      if (t.type === 'income') incomeFromTransactions += t.amount;
      else expense += t.amount;
    });

    // Calculate effective total income for the period
    // Note: Initial Balance is usually treated as a starting point (All time).
    // If filtering by week, logically initial balance might not apply, but for simplicity in this app
    // we treat 'Total Income' as Initial + All Income Transactions shown.
    const totalIncome = initialBalance + incomeFromTransactions;

    return {
      incomeFromTransactions,
      totalIncome,
      expense,
      balance: totalIncome - expense
    };
  }, [filteredTransactions, initialBalance]);

  useEffect(() => {
    if (isEditingIncome && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [isEditingIncome]);

  const monthSpent = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => t.type === 'expense' && new Date(t.date).getMonth() === now.getMonth() && new Date(t.date).getFullYear() === now.getFullYear()).reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat(currency.locale, { style: 'currency', currency: currency.code }).format(amount);
  };

  const handleStartEditIncome = () => {
    setEditIncomeValue(stats.totalIncome.toString());
    setIsEditingIncome(true);
  };

  const handleSaveIncome = () => {
    const newTotal = parseFloat(editIncomeValue);
    if (!isNaN(newTotal)) {
      // Calculate what the new initial balance should be to match this total
      // NewInitial = DesiredTotal - IncomeFromTransactions
      const newInitialBalance = newTotal - stats.incomeFromTransactions;
      onUpdateInitialBalance(newInitialBalance > 0 ? newInitialBalance : 0);
    }
    setIsEditingIncome(false);
  };

  // Only chart expenses to avoid skewing data with income
  const expenseCategoryData = useMemo(() => {
    const data: Record<string, number> = {};
    // Initialize expense categories
    Object.values(Category).forEach(cat => {
        if (cat !== Category.INCOME) data[cat] = 0;
    });
    
    filteredTransactions.forEach(t => {
      if (t.type === 'expense') {
        if (data[t.category] !== undefined) {
            data[t.category] += t.amount;
        } else {
            data['Other'] = (data['Other'] || 0) + t.amount;
        }
      }
    });

    return Object.entries(data)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 text-sm">Financial Overview</p>
        </div>
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
          {(['all', 'week', 'month'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                filter === f 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Income */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp size={20} />
            </div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Income</span>
          </div>
          
          {isEditingIncome ? (
            <div className="flex items-center gap-2">
              <input
                ref={editInputRef}
                type="number"
                value={editIncomeValue}
                onChange={(e) => setEditIncomeValue(e.target.value)}
                className="w-full px-2 py-1 text-xl border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button onClick={handleSaveIncome} className="p-1 bg-emerald-100 text-emerald-600 rounded hover:bg-emerald-200"><Check size={16}/></button>
              <button onClick={() => setIsEditingIncome(false)} className="p-1 bg-slate-100 text-slate-600 rounded hover:bg-slate-200"><X size={16}/></button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-emerald-600">{formatMoney(stats.totalIncome)}</h3>
              <button 
                onClick={handleStartEditIncome}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                title="Edit Total Income"
              >
                <Pencil size={16} />
              </button>
            </div>
          )}
          <p className="text-xs text-slate-400 mt-1">
            {initialBalance > 0 ? `${formatMoney(initialBalance)} initial` : 'Includes salary & deposits'}
          </p>
        </div>

        {/* Expense */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <TrendingDown size={20} />
            </div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Expenses</span>
          </div>
          <h3 className="text-2xl font-bold text-rose-600">{formatMoney(stats.expense)}</h3>
        </div>

        {/* Balance */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Wallet size={20} />
            </div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Net Balance</span>
          </div>
          <h3 className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
            {formatMoney(stats.balance)}
          </h3>
        </div>
      </div>

      {/* Monthly Budget */}
      <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div><h3 className="text-lg font-semibold text-slate-800">Monthly spending limit</h3><p className="text-sm text-slate-500">Track this month's expenses against your budget.</p></div>
          <div className="flex items-center gap-2"><input aria-label="Monthly spending limit" type="number" min="0" value={budgetInput} onChange={e => setBudgetInput(e.target.value)} placeholder="Set budget" className="w-36 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/><button onClick={() => { const value = Number(budgetInput); if (Number.isFinite(value) && value >= 0) onUpdateMonthlyBudget(value); }} className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Save</button></div>
        </div>
        {monthlyBudget > 0 ? <div className="mt-5 space-y-2"><div className="flex justify-between text-sm"><span className="font-semibold text-slate-700">{formatMoney(monthSpent)} spent</span><span className="text-slate-500">{formatMoney(monthlyBudget)} budget</span></div><div className="h-3 rounded-full bg-slate-100 overflow-hidden"><div className={"h-full rounded-full " + (monthSpent > monthlyBudget ? 'bg-rose-500' : 'bg-indigo-600')} style={{width: Math.min(100, (monthSpent / monthlyBudget) * 100) + '%'}} /></div><p className={monthSpent > monthlyBudget ? 'text-xs text-rose-600' : 'text-xs text-slate-500'}>{monthSpent > monthlyBudget ? 'Over budget by ' + formatMoney(monthSpent - monthlyBudget) : formatMoney(monthlyBudget - monthSpent) + ' remaining this month'}</p></div> : <p className="mt-3 text-xs text-slate-400">Set a monthly limit to start tracking your spending.</p>}
      </section>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Breakdown Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <PieIcon size={18} className="text-slate-400"/>
            Expense Breakdown
          </h3>
          <div className="flex-1 min-h-[300px]">
            {expenseCategoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseCategoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {expenseCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(value: number) => formatMoney(value)}
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <p>No expense data available.</p>
                <p className="text-xs mt-1">Add an expense to see the chart.</p>
              </div>
            )}
          </div>
          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-3 justify-center">
            {expenseCategoryData.slice(0, 5).map((entry, index) => (
              <div key={entry.name} className="flex items-center text-xs text-slate-600">
                <span className="w-3 h-3 rounded-full mr-1.5" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                {entry.name}
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
             <DollarSign size={18} className="text-slate-400"/>
             Spending by Category
          </h3>
           <div className="flex-1 min-h-[300px]">
             {expenseCategoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseCategoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={80} tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip 
                     formatter={(value: number) => formatMoney(value)}
                     cursor={{fill: 'transparent'}}
                     contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                    {expenseCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
             ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <p>No expense data available.</p>
              </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};