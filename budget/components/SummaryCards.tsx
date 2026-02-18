
import React from 'react';

interface SummaryCardsProps {
  totals: {
    totalBudget: number;
    totalSpent: number;
    executionRate: number;
    balance: number;
  };
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ totals }) => {
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card
        title="総予算額"
        value={formatCurrency(totals.totalBudget)}
        accentColor="border-t-indigo-500"
      />
      <Card
        title="執行済合計"
        value={formatCurrency(totals.totalSpent)}
        accentColor="border-t-emerald-500"
      />
      <Card
        title="執行率 (%)"
        value={`${totals.executionRate.toFixed(1)}%`}
        accentColor="border-t-amber-500"
        progress={totals.executionRate}
      />
      <Card
        title="予算残高"
        value={formatCurrency(totals.balance)}
        accentColor="border-t-rose-500"
      />
    </div>
  );
};

const Card: React.FC<{ 
  title: string; 
  value: string; 
  accentColor: string;
  progress?: number;
}> = ({ title, value, accentColor, progress }) => (
  <div className={`bg-white p-8 rounded-2xl border border-slate-200 border-t-4 ${accentColor} shadow-sm hover:shadow-md transition-all`}>
    <div className="space-y-2">
      <p className="text-xs font-black text-slate-400 uppercase tracking-[0.1em]">{title}</p>
      <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
    </div>
    {progress !== undefined && (
      <div className="mt-6 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
        <div 
          className="bg-amber-500 h-full rounded-full transition-all duration-700 ease-out" 
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    )}
  </div>
);
