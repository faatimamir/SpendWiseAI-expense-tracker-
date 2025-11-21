import React, { useState, useMemo } from 'react';
import { Transaction, Category, CurrencyConfig, SortOption } from '../types';
import { Coffee, Car, Home, Film, Zap, Heart, ShoppingBag, MoreHorizontal, Trash2, ArrowUpCircle, ArrowUpDown } from 'lucide-react';

interface ExpenseListProps {
  expenses: Transaction[];
  onDelete: (id: string) => void;
  currency: CurrencyConfig;
}

const CategoryIcon: React.FC<{ category: Category; type: 'income' | 'expense' }> = ({ category, type }) => {
  if (type === 'income') {
    return (
      <div className="bg-emerald-500 p-2 rounded-full shadow-sm text-white">
        <ArrowUpCircle size={18} />
      </div>
    );
  }

  const iconProps = { size: 18, className: "text-white" };
  let bgClass = "bg-slate-400";
  let Icon = MoreHorizontal;

  switch (category) {
    case Category.FOOD: Icon = Coffee; bgClass = "bg-orange-500"; break;
    case Category.TRANSPORT: Icon = Car; bgClass = "bg-blue-500"; break;
    case Category.HOUSING: Icon = Home; bgClass = "bg-purple-500"; break;
    case Category.ENTERTAINMENT: Icon = Film; bgClass = "bg-pink-500"; break;
    case Category.UTILITIES: Icon = Zap; bgClass = "bg-yellow-500"; break;
    case Category.HEALTH: Icon = Heart; bgClass = "bg-red-500"; break;
    case Category.SHOPPING: Icon = ShoppingBag; bgClass = "bg-teal-500"; break;
    case Category.INCOME: Icon = ArrowUpCircle; bgClass = "bg-emerald-500"; break;
    case Category.OTHER: Icon = MoreHorizontal; bgClass = "bg-slate-500"; break;
  }

  return (
    <div className={`${bgClass} p-2 rounded-full shadow-sm`}>
      <Icon {...iconProps} />
    </div>
  );
};

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete, currency }) => {
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');

  // Sort logic
  const sortedTransactions = useMemo(() => {
    const sorted = [...expenses];
    
    if (sortOption === 'amount-asc') {
      return sorted.sort((a, b) => a.amount - b.amount);
    } else if (sortOption === 'amount-desc') {
      return sorted.sort((a, b) => b.amount - a.amount);
    } else {
      // Default: date-desc (Newest first)
      return sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
  }, [expenses, sortOption]);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat(currency.locale, { style: 'currency', currency: currency.code }).format(amount);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header with Sort Control */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-800">Transactions</h3>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <ArrowUpDown size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select 
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:bg-slate-100 transition-colors appearance-none cursor-pointer"
            >
              <option value="date-desc">Newest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedTransactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  No transactions recorded yet. Use the AI Chat to add one!
                </td>
              </tr>
            ) : (
              sortedTransactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <CategoryIcon category={t.category} type={t.type} />
                      <span className="ml-3 text-sm font-medium text-slate-700">{t.category}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {t.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {new Date(t.date).toLocaleDateString()}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-right text-sm font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {t.type === 'income' ? '+' : ''}{formatMoney(t.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => onDelete(t.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                      aria-label="Delete transaction"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};