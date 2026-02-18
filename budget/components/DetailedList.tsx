
import React, { useState, useMemo, useRef } from 'react';
import { Search, Info } from 'lucide-react';
import { AggregatedData, ActualExpense } from '../types';

interface DetailedListProps {
  processedData: AggregatedData[];
  actualData: ActualExpense[];
}

type ViewMode = 'BY_ACCOUNT' | 'MONTHLY_TREND';

interface TooltipState {
  x: number;
  y: number;
  data: ActualExpense[];
  accountTitle: string;
  month: string;
  majorCategory: string;
}

/**
 * 共通の日付解析ユーティリティ
 */
const extractMonthLabel = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split(/[/\-.]/);
  if (parts.length >= 2) {
    if (parts[0].length === 4 || parts[0].length === 2) {
      const m = parseInt(parts[1], 10);
      if (!isNaN(m) && m >= 1 && m <= 12) return m + "月";
    }
    if (parts[parts.length - 1].length === 4) {
      const m = parseInt(parts[0], 10);
      if (!isNaN(m) && m >= 1 && m <= 12) return m + "月";
    }
  }
  const numericOnly = dateStr.replace(/\D/g, '');
  if (numericOnly.length >= 6) {
    const m = parseInt(numericOnly.substring(4, 6), 10);
    if (!isNaN(m) && m >= 1 && m <= 12) return m + "月";
  }
  return '';
};

export const DetailedList: React.FC<DetailedListProps> = ({ processedData, actualData }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('BY_ACCOUNT');
  const [searchTerm, setSearchTerm] = useState('');
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hideTimeoutRef = useRef<number | null>(null);

  const months = ["4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月", "1月", "2月", "3月"];
  const categoryOrder = ["教育研究経費", "管理経費"];

  const filteredData = useMemo(() => {
    const data = processedData.filter(item => 
      item.accountTitle.includes(searchTerm) || item.majorCategory.includes(searchTerm)
    );
    return [...data].sort((a, b) => {
      const idxA = categoryOrder.indexOf(a.majorCategory);
      const idxB = categoryOrder.indexOf(b.majorCategory);
      if (idxA !== idxB) return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
      return a.accountTitle.localeCompare(b.accountTitle);
    });
  }, [processedData, searchTerm]);

  const monthlyMatrix = useMemo(() => {
    const matrix: any[] = [];
    processedData.forEach(p => {
      const row: any = { 
        accountTitle: p.accountTitle, 
        majorCategory: p.majorCategory,
        total: 0,
        rawItems: {} as Record<string, ActualExpense[]>
      };
      months.forEach(m => {
        row[m] = 0;
        row.rawItems[m] = [];
      });
      
      actualData
        .filter(a => a.accountTitle === p.accountTitle && a.majorCategory === p.majorCategory)
        .forEach(a => {
          const mStr = extractMonthLabel(a.date);
          if (row.hasOwnProperty(mStr)) {
            row[mStr] += a.amount;
            row.total += a.amount;
            row.rawItems[mStr].push(a);
          }
        });
      
      matrix.push(row);
    });
    
    return matrix
      .filter(r => r.accountTitle.includes(searchTerm) || r.majorCategory.includes(searchTerm))
      .sort((a, b) => {
        const idxA = categoryOrder.indexOf(a.majorCategory);
        const idxB = categoryOrder.indexOf(b.majorCategory);
        if (idxA !== idxB) return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        return a.accountTitle.localeCompare(b.accountTitle);
      });
  }, [processedData, actualData, searchTerm]);

  const showTooltip = (e: React.MouseEvent, items: ActualExpense[], accountTitle: string, month: string, majorCategory: string) => {
    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      x: rect.left,
      y: rect.bottom + 2, 
      data: [...items].sort((a, b) => a.date.localeCompare(b.date)),
      accountTitle,
      month,
      majorCategory
    });
  };

  const startHideTooltip = () => {
    hideTimeoutRef.current = window.setTimeout(() => {
      setTooltip(null);
    }, 800); 
  };

  const keepTooltip = () => {
    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };

  return (
    <div className="space-y-6 relative" ref={containerRef}>
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-lg self-start">
          <button 
            onClick={() => setViewMode('BY_ACCOUNT')}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${viewMode === 'BY_ACCOUNT' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            科目別リスト
          </button>
          <button 
            onClick={() => setViewMode('MONTHLY_TREND')}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${viewMode === 'MONTHLY_TREND' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            月次推移リスト
          </button>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="科目名で検索..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-32">大項目</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-40">科目</th>
              {viewMode === 'BY_ACCOUNT' ? (
                <>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">予算額</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">執行済</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">執行率</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">残高</th>
                </>
              ) : (
                months.map(m => <th key={m} className="px-3 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">{m}</th>)
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {viewMode === 'BY_ACCOUNT' ? (
              filteredData.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium whitespace-nowrap">{item.majorCategory}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-bold whitespace-nowrap">{item.accountTitle}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 text-right">¥{item.annualBudget.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-indigo-600 font-bold text-right">¥{item.actualSpent.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${item.executionRate > 90 ? 'bg-rose-100 text-rose-700' : (item.executionRate > 0 ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-400')}`}>
                      {item.executionRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-right">¥{item.remaining.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              monthlyMatrix.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium whitespace-nowrap">{row.majorCategory}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-bold whitespace-nowrap">{row.accountTitle}</td>
                  {months.map(m => (
                    <td 
                      key={m} 
                      className={`px-3 py-4 text-xs text-right transition-colors cursor-pointer border-transparent border-b-2 hover:border-indigo-400 hover:bg-indigo-50/30 ${row[m] > 0 ? 'text-indigo-600 font-bold' : 'text-slate-300'}`}
                      onMouseEnter={(e) => showTooltip(e, row.rawItems[m], row.accountTitle, m, row.majorCategory)}
                      onMouseLeave={startHideTooltip}
                    >
                      {row[m] > 0 ? `¥${row[m].toLocaleString()}` : '-'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {tooltip && (
        <div 
          className="fixed z-[2000] bg-white/95 backdrop-blur-md p-5 border border-slate-200 shadow-2xl rounded-2xl min-w-[320px] max-w-[450px] pointer-events-auto select-text ring-1 ring-black/5"
          style={{ 
            top: tooltip.y, 
            left: Math.min(tooltip.x, window.innerWidth - 350) 
          }}
          onMouseEnter={keepTooltip}
          onMouseLeave={startHideTooltip}
        >
          <div className="absolute -top-4 left-0 w-full h-4 bg-transparent" />
          
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <div>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest leading-none mb-1">{tooltip.majorCategory}</p>
              <h4 className="text-sm font-black text-slate-800 leading-none">{tooltip.accountTitle} <span className="text-slate-400 font-medium">({tooltip.month})</span></h4>
            </div>
            <div className="bg-indigo-50 p-1.5 rounded-lg">
              <Info className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
          
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
            {tooltip.data.length > 0 ? (
              tooltip.data.map((item, idx) => (
                <div key={idx} className="flex flex-col space-y-1 border-l-2 border-indigo-100 pl-4 py-2 group/item hover:bg-slate-50 rounded-r-lg transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 tabular-nums">{item.date}</span>
                    <span className="text-xs font-black text-slate-800 tracking-tight">¥{item.amount.toLocaleString()}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">{item.description}</p>
                </div>
              ))
            ) : (
              <div className="py-10 text-center flex flex-col items-center justify-center space-y-2">
                <p className="text-slate-300 font-bold text-xs uppercase tracking-widest">No Records Found</p>
                <p className="italic text-slate-400 text-[10px]">この月の詳細データはありません</p>
              </div>
            )}
          </div>
          
          <div className="mt-5 pt-3 border-t border-slate-100 flex justify-between items-end">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Monthly Subtotal</span>
             <span className="text-lg font-black text-indigo-600 tabular-nums">¥{tooltip.data.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</span>
          </div>
        </div>
      )}
    </div>
  );
};
