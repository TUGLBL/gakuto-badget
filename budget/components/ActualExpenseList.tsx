
import React, { useState, useMemo } from 'react';
import { Search, Clock, ChevronUp, ChevronDown, Filter, ListFilter, CalendarDays } from 'lucide-react';
import { ActualExpense } from '../types';

interface ActualExpenseListProps {
  actualData: ActualExpense[];
}

type SortDirection = 'asc' | 'desc';
type ViewScope = 'LATEST' | 'SPECIFIC' | 'ALL';

/**
 * YYYYMMDD, YYYY/MM/DD 等から YYYYMM を抽出する
 */
const extractYearMonth = (dateStr: string): string => {
  if (!dateStr) return '';
  const match = dateStr.match(/(\d{4})[/-](\d{1,2})/);
  if (match) return match[1] + match[2].padStart(2, '0');
  if (/^\d{8}$/.test(dateStr)) return dateStr.substring(0, 6);
  if (/^\d{6}$/.test(dateStr)) return dateStr;
  return '';
};

export const ActualExpenseList: React.FC<ActualExpenseListProps> = ({ actualData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateSortDirection, setDateSortDirection] = useState<SortDirection>('desc');
  const [viewScope, setViewScope] = useState<ViewScope>('LATEST');
  
  const latestMonthPrefix = useMemo(() => {
    if (actualData.length === 0) return '';
    const ymList = actualData.map(d => extractYearMonth(d.date)).filter(Boolean).sort().reverse();
    return ymList[0] || '';
  }, [actualData]);

  const availableMonths = useMemo(() => {
    const months = new Set(actualData.map(d => extractYearMonth(d.date)).filter(Boolean));
    return Array.from(months).sort().reverse();
  }, [actualData]);

  const [selectedMonth, setSelectedMonth] = useState<string>(latestMonthPrefix || '');

  const [filterMajorCategory, setFilterMajorCategory] = useState<string>('All');
  const [filterAccountTitle, setFilterAccountTitle] = useState<string>('All');

  const majorCategories = useMemo(() => {
    const categories = new Set(actualData.map(item => item.majorCategory));
    return ['All', ...Array.from(categories).sort()];
  }, [actualData]);

  const accountTitles = useMemo(() => {
    const titles = new Set(actualData.map(item => item.accountTitle));
    return ['All', ...Array.from(titles).sort()];
  }, [actualData]);

  const toggleDateSort = () => {
    setDateSortDirection(prev => (prev === 'desc' ? 'asc' : 'desc'));
  };

  const filteredAndSortedData = useMemo(() => {
    let baseData = actualData;
    if (viewScope === 'LATEST' && latestMonthPrefix) {
      baseData = actualData.filter(item => extractYearMonth(item.date) === latestMonthPrefix);
    } else if (viewScope === 'SPECIFIC' && selectedMonth) {
      baseData = actualData.filter(item => extractYearMonth(item.date) === selectedMonth);
    }

    let result = baseData.filter(item => {
      const matchesSearch = 
        item.accountTitle.includes(searchTerm) || 
        item.majorCategory.includes(searchTerm) || 
        item.description.includes(searchTerm) ||
        item.date.includes(searchTerm);
      
      const matchesMajor = filterMajorCategory === 'All' || item.majorCategory === filterMajorCategory;
      const matchesAccount = filterAccountTitle === 'All' || item.accountTitle === filterAccountTitle;

      return matchesSearch && matchesMajor && matchesAccount;
    });

    result.sort((a, b) => {
      return dateSortDirection === 'asc' 
        ? a.date.localeCompare(b.date) 
        : b.date.localeCompare(a.date);
    });

    return result;
  }, [actualData, searchTerm, dateSortDirection, filterMajorCategory, filterAccountTitle, viewScope, latestMonthPrefix, selectedMonth]);

  const formatMonthLabel = (prefix: string) => {
    if (!prefix || prefix.length < 6) return '';
    return `${prefix.substring(0, 4)}年${parseInt(prefix.substring(4, 6))}月`;
  };

  const currentMonthDisplay = formatMonthLabel(latestMonthPrefix);

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-8">
      <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-indigo-500" />
            <h3 className="text-lg font-bold text-slate-800">実績明細</h3>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setViewScope('LATEST')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewScope === 'LATEST' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                最新月
              </button>
              <button 
                onClick={() => setViewScope('SPECIFIC')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewScope === 'SPECIFIC' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                月指定
              </button>
              <button 
                onClick={() => setViewScope('ALL')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewScope === 'ALL' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                すべて表示
              </button>
            </div>

            {viewScope === 'SPECIFIC' && (
              <div className="relative">
                <CalendarDays className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <select 
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg text-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none"
                >
                  {availableMonths.map(m => (
                    <option key={m} value={m}>{formatMonthLabel(m)}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="キーワード検索..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th 
                className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-36 cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={toggleDateSort}
              >
                <div className="flex items-center">
                  起票日 
                  {dateSortDirection === 'asc' 
                    ? <ChevronUp className="w-3 h-3 ml-1 text-indigo-600" /> 
                    : <ChevronDown className="w-3 h-3 ml-1 text-indigo-600" />
                  }
                </div>
              </th>
              <th className={`px-6 py-3 text-xs font-bold uppercase tracking-wider w-64 transition-colors ${filterMajorCategory !== 'All' ? 'bg-indigo-50/50' : 'text-slate-500'}`}>
                <div className="flex flex-col space-y-1">
                  <span className="flex items-center">
                    <Filter className="w-3 h-3 mr-1" /> 大項目
                  </span>
                  <select 
                    value={filterMajorCategory}
                    onChange={(e) => setFilterMajorCategory(e.target.value)}
                    className="mt-1 block w-full pl-2 pr-8 py-1 text-[11px] border-slate-200 bg-white rounded-md focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                  >
                    {majorCategories.map(cat => (
                      <option key={cat} value={cat}>{cat === 'All' ? 'すべての大項目' : cat}</option>
                    ))}
                  </select>
                </div>
              </th>
              <th className={`px-6 py-3 text-xs font-bold uppercase tracking-wider w-64 transition-colors ${filterAccountTitle !== 'All' ? 'bg-indigo-50/50' : 'text-slate-500'}`}>
                <div className="flex flex-col space-y-1">
                  <span className="flex items-center">
                    <Filter className="w-3 h-3 mr-1" /> 勘定科目
                  </span>
                  <select 
                    value={filterAccountTitle}
                    onChange={(e) => setFilterAccountTitle(e.target.value)}
                    className="mt-1 block w-full pl-2 pr-8 py-1 text-[11px] border-slate-200 bg-white rounded-md focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                  >
                    {accountTitles.map(title => (
                      <option key={title} value={title}>{title === 'All' ? 'すべての勘定科目' : title}</option>
                    ))}
                  </select>
                </div>
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right w-36">
                金額
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                摘要
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAndSortedData.length > 0 ? (
              filteredAndSortedData.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 whitespace-nowrap">
                      {item.date}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium whitespace-nowrap">
                    {item.majorCategory}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-bold whitespace-nowrap">
                    {item.accountTitle}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-bold text-right whitespace-nowrap">
                    ¥{item.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 italic leading-relaxed">
                    {item.description}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm">
                  該当する明細データが見つかりません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 text-[10px] text-slate-400 font-medium flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <ListFilter className="w-3 h-3 mr-1" />
            表示中: <span className="text-slate-700 font-bold ml-1">{filteredAndSortedData.length} 件</span> 
            {viewScope === 'LATEST' && <span className="ml-1 text-indigo-500">({currentMonthDisplay}分を全表示)</span>}
            {viewScope === 'SPECIFIC' && <span className="ml-1 text-indigo-500">({formatMonthLabel(selectedMonth)}分を表示中)</span>}
            {viewScope === 'ALL' && <span className="ml-1">(全期間のデータを表示中)</span>}
          </span>
          { (filterMajorCategory !== 'All' || filterAccountTitle !== 'All' || searchTerm) && (
            <button 
              onClick={() => {
                setFilterMajorCategory('All');
                setFilterAccountTitle('All');
                setSearchTerm('');
              }}
              className="text-indigo-600 hover:text-indigo-800 font-bold transition-colors"
            >
              フィルター解除
            </button>
          )}
        </div>
        <div className="hidden md:block">
          並び替え: 起票日 ({dateSortDirection === 'desc' ? '降順' : '昇順'})
        </div>
      </div>
    </section>
  );
};
