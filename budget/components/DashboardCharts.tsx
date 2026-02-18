
import React, { useMemo } from 'react';
import { 
  Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ComposedChart, Line
} from 'recharts';
import { ActualExpense } from '../types';

interface DashboardChartsProps {
  actualData: ActualExpense[];
}

/**
 * 日付文字列から「月」を確実に抽出する
 * 対応形式: 2025/04/01, 2025-04-01, 2025.4.1, 20250401, 25/04/01 など
 */
const extractMonthLabel = (dateStr: string): string => {
  if (!dateStr) return '';
  
  // 1. セパレータ（/ or - or .）で分割を試みる
  const parts = dateStr.split(/[/\-.]/);
  if (parts.length >= 2) {
    // YYYY/MM/DD または YY/MM/DD の場合、2番目の要素が月
    if (parts[0].length === 4 || parts[0].length === 2) {
      const m = parseInt(parts[1], 10);
      if (!isNaN(m) && m >= 1 && m <= 12) return m + "月";
    }
    // MM/DD/YYYY の場合、1番目の要素が月
    if (parts[parts.length - 1].length === 4) {
      const m = parseInt(parts[0], 10);
      if (!isNaN(m) && m >= 1 && m <= 12) return m + "月";
    }
  }

  // 2. 数値のみの場合 (YYYYMMDD)
  const numericOnly = dateStr.replace(/\D/g, '');
  if (numericOnly.length === 8) {
    const m = parseInt(numericOnly.substring(4, 6), 10);
    if (!isNaN(m) && m >= 1 && m <= 12) return m + "月";
  }
  if (numericOnly.length === 6) {
    const m = parseInt(numericOnly.substring(4, 6), 10);
    if (!isNaN(m) && m >= 1 && m <= 12) return m + "月";
  }

  return '';
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const breakdown = data.groupedBreakdown as Record<string, { title: string, amount: number }[]>;
    
    const categoryOrder = ["教育研究経費", "管理経費"];
    const existingCats = Object.keys(breakdown);
    const sortedCategories = [
      ...categoryOrder.filter(cat => existingCats.includes(cat)),
      ...existingCats.filter(cat => !categoryOrder.includes(cat)).sort()
    ];

    return (
      <div 
        className="bg-white/95 backdrop-blur-md p-5 border border-slate-200 shadow-2xl rounded-2xl text-sm min-w-[300px] pointer-events-auto"
        onMouseEnter={(e) => e.stopPropagation()} 
      >
        <p className="font-black text-slate-800 mb-4 border-b border-slate-100 pb-2 text-base">{label} の支出詳細</p>
        
        <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar select-text">
          {sortedCategories.length > 0 ? (
            sortedCategories.map(category => (
              <div key={category} className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-3.5 bg-indigo-500 rounded-full"></div>
                  <span className="text-[11px] font-black text-indigo-600 uppercase tracking-wider">{category}</span>
                </div>
                <div className="pl-3 space-y-1 border-l-2 border-slate-50 ml-0.5">
                  {[...breakdown[category]]
                    .sort((a, b) => b.amount - a.amount)
                    .map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center gap-4 py-1 group/item">
                        <span className="text-slate-600 text-xs font-medium group-hover/item:text-slate-900 transition-colors">{item.title}</span>
                        <span className="font-bold text-slate-800 text-xs tabular-nums">¥{item.amount.toLocaleString()}</span>
                      </div>
                    ))
                  }
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center space-y-2">
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No Data</p>
              <p className="text-slate-300 text-[10px]">この月の支出実績はありません</p>
            </div>
          )}
        </div>
        
        <div className="mt-5 pt-3 border-t border-slate-100 flex justify-between items-end">
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Total Monthly Spent</span>
           <span className="text-xl font-black text-indigo-600 tabular-nums">¥{data.支出額.toLocaleString()}</span>
        </div>
      </div>
    );
  }
  return null;
};

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ actualData }) => {
  const monthlyTrend = useMemo(() => {
    const months = ["4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月", "1月", "2月", "3月"];
    
    const stats = months.map(m => ({ 
      month: m, 
      支出額: 0, 
      groupedBreakdown: {} as Record<string, { title: string, amount: number }[]>
    }));
    
    actualData.forEach(item => {
      const mStr = extractMonthLabel(item.date);
      
      const monthObj = stats.find(s => s.month === mStr);
      if (monthObj) {
        monthObj.支出額 += item.amount;
        if (!monthObj.groupedBreakdown[item.majorCategory]) {
          monthObj.groupedBreakdown[item.majorCategory] = [];
        }
        const existingAccount = monthObj.groupedBreakdown[item.majorCategory].find(a => a.title === item.accountTitle);
        if (existingAccount) {
          existingAccount.amount += item.amount;
        } else {
          monthObj.groupedBreakdown[item.majorCategory].push({ title: item.accountTitle, amount: item.amount });
        }
      }
    });

    return stats;
  }, [actualData]);

  return (
    <div className="space-y-8">
      <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight">月次支出推移</h3>
            <p className="text-xs text-slate-400 font-medium">年度予算の執行トレンドとカテゴリ別詳細</p>
          </div>
          <div className="flex items-center space-x-2 bg-indigo-50 px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></div>
            <p className="text-[10px] text-indigo-600 font-black uppercase tracking-wider">
              Interactive Tooltip
            </p>
          </div>
        </div>
        <div className="h-[450px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlyTrend} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="month" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#64748b', fontWeight: 700 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }}
                tickFormatter={(value) => `¥${(value / 1000).toLocaleString()}k`}
                dx={-10}
              />
              <Tooltip 
                 content={<CustomTooltip />}
                 cursor={{ fill: '#f8fafc', radius: 4 }}
                 allowEscapeViewBox={{ x: false, y: true }}
                 wrapperStyle={{ pointerEvents: 'auto', zIndex: 1000 }}
                 isAnimationActive={false}
              />
              <Bar 
                dataKey="支出額" 
                fill="#818cf8" 
                radius={[6, 6, 0, 0]} 
                barSize={48} 
                animationDuration={1000}
                className="opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
              />
              <Line 
                type="monotone" 
                dataKey="支出額" 
                stroke="#4f46e5" 
                strokeWidth={4} 
                dot={{ r: 6, fill: '#4f46e5', strokeWidth: 3, stroke: '#fff' }} 
                activeDot={{ r: 8, strokeWidth: 0, fill: '#4338ca' }}
                animationDuration={1200}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
