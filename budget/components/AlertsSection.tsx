
import React from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { AggregatedData } from '../types';

interface AlertsSectionProps {
  data: AggregatedData[];
  onViewDetails?: () => void;
}

export const AlertsSection: React.FC<AlertsSectionProps> = ({ data, onViewDetails }) => {
  // 除外する特定の科目名のリスト
  const excludedSpecificTitles = ['水道光熱費', '電気料', '電話料'];

  // 1. 予算残高が30%未満
  // 2. 勘定科目に「手当」を含まない
  // 3. 勘定科目が「水道光熱費」「電気料」「電話料」ではない
  const alertItems = data.filter(item => {
    const budgetThreshold = (item.remaining / item.annualBudget) < 0.3;
    const isAllowance = item.accountTitle.includes('手当');
    const isExcludedSpecific = excludedSpecificTitles.includes(item.accountTitle);
    
    return budgetThreshold && !isAllowance && !isExcludedSpecific;
  });

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-rose-500" />
          <h3 className="text-lg font-bold text-slate-800">要注意科目</h3>
        </div>
        <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2.5 py-1 rounded-full">
          {alertItems.length}件
        </span>
      </div>
      
      <div className="p-2 space-y-1 overflow-y-auto max-h-[600px]">
        {alertItems.length > 0 ? (
          alertItems.map((item, idx) => {
            const remainingPercent = item.annualBudget > 0 
              ? (item.remaining / item.annualBudget) * 100 
              : (item.actualSpent > 0 ? -100 : 0); // 予算0で支出がある場合は一律-100%表示

            return (
              <div key={idx} className="group p-4 rounded-lg hover:bg-rose-50 transition-colors border-b border-slate-50 last:border-0">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 leading-tight">{item.accountTitle}</h4>
                    <p className="text-xs text-slate-500">{item.majorCategory}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-rose-600">
                      残 {remainingPercent === -Infinity ? '-∞' : remainingPercent.toFixed(0)}%
                    </span>
                  </div>
                </div>
                
                <div className="w-full bg-slate-100 rounded-full h-1.5 mb-2 overflow-hidden">
                  <div 
                    className="bg-rose-500 h-full rounded-full" 
                    style={{ width: `${Math.min(item.executionRate, 100)}%` }}
                  />
                </div>
                
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                  <span>執行額: ¥{item.actualSpent.toLocaleString()}</span>
                  <span>予算額: ¥{item.annualBudget.toLocaleString()}</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center">
            <p className="text-slate-400 text-sm">要注意科目は現在ありません</p>
          </div>
        )}
      </div>
      
      <button 
        onClick={onViewDetails}
        className="mt-auto p-4 text-sm font-semibold text-slate-600 hover:text-indigo-600 flex items-center justify-center space-x-1 border-t border-slate-100 bg-slate-50/50 rounded-b-xl transition-colors w-full"
      >
        <span>詳細レポートを確認</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </section>
  );
};
