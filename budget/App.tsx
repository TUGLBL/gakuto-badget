
import React, { useState, useMemo } from 'react';
import { LayoutDashboard, FileText, PieChart, Lock, Unlock, Settings, X, KeyRound } from 'lucide-react';
import { SummaryCards } from './components/SummaryCards';
import { DashboardCharts } from './components/DashboardCharts';
import { AlertsSection } from './components/AlertsSection';
import { DetailedList } from './components/DetailedList';
import { FileUpload } from './components/FileUpload';
import { ActualExpenseList } from './components/ActualExpenseList';
import { BudgetItem, ActualExpense, AggregatedData, ActualDataFile } from './types';
import { mockBudgetData, mockActualData } from './constants';

const App: React.FC = () => {
  const [budgetData, setBudgetData] = useState<BudgetItem[]>(mockBudgetData);
  // 実績データをファイル単位のリストで保持
  const [actualFiles, setActualFiles] = useState<ActualDataFile[]>([
    {
      id: 'initial-sample',
      fileName: 'サンプル実績データ',
      records: mockActualData,
      uploadedAt: new Date().toISOString()
    }
  ]);
  const [budgetFileName, setBudgetFileName] = useState<string | null>("サンプル予算データ");
  const [activeTab, setActiveTab] = useState<'dashboard' | 'list'>('dashboard');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [passInput, setPassInput] = useState<string>('');

  // 全ファイルの実績データをフラットに結合
  const allActualRecords = useMemo(() => {
    return actualFiles.flatMap(file => file.records);
  }, [actualFiles]);

  const processedData = useMemo(() => {
    const summaryMap = new Map<string, AggregatedData>();

    // 1. 予算データからベースを作成
    budgetData.forEach((item) => {
      const key = `${item.majorCategory}-${item.accountTitle}`;
      summaryMap.set(key, {
        majorCategory: item.majorCategory,
        accountTitle: item.accountTitle,
        annualBudget: item.annualBudget,
        actualSpent: 0,
        remaining: item.annualBudget,
        executionRate: 0,
      });
    });

    // 2. 実績データ（全ファイル合算）から加算
    allActualRecords.forEach((item) => {
      const key = `${item.majorCategory}-${item.accountTitle}`;
      const existing = summaryMap.get(key);
      if (existing) {
        existing.actualSpent += item.amount;
        existing.remaining = existing.annualBudget - existing.actualSpent;
        existing.executionRate = existing.annualBudget > 0 ? (existing.actualSpent / existing.annualBudget) * 100 : 0;
      } else {
        summaryMap.set(key, {
          majorCategory: item.majorCategory,
          accountTitle: item.accountTitle,
          annualBudget: 0,
          actualSpent: item.amount,
          remaining: -item.amount,
          executionRate: 100,
        });
      }
    });

    return Array.from(summaryMap.values());
  }, [budgetData, allActualRecords]);

  const totals = useMemo(() => {
    const totalBudget = processedData.reduce((acc, curr) => acc + curr.annualBudget, 0);
    const totalSpent = processedData.reduce((acc, curr) => acc + curr.actualSpent, 0);
    const executionRate = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    const balance = totalBudget - totalSpent;

    return { totalBudget, totalSpent, executionRate, balance };
  }, [processedData]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput === 'admin') {
      setIsAdmin(true);
      setShowLogin(false);
      setPassInput('');
    } else {
      alert("パスワードが正しくありません");
    }
  };

  const handleBudgetUpload = (data: BudgetItem[], fileName: string) => {
    setBudgetData(data);
    setBudgetFileName(fileName);
  };

  const handleActualUpload = (data: ActualExpense[], fileName: string) => {
    const newFile: ActualDataFile = {
      id: crypto.randomUUID(),
      fileName: fileName,
      records: data,
      uploadedAt: new Date().toISOString()
    };
    setActualFiles(prev => [...prev, newFile]);
  };

  const handleClearBudget = () => {
    setBudgetData([]);
    setBudgetFileName(null);
  };

  const handleDeleteActualFile = (id: string) => {
    setActualFiles(prev => prev.filter(f => f.id !== id));
  };

  const downloadCSV = (type: 'budget' | 'actual', fileId?: string) => {
    let csvContent = "";
    let fileName = "";

    if (type === 'budget') {
      csvContent = "大項目,科目,予算額\n" + 
        budgetData.map(d => `${d.majorCategory},${d.accountTitle},${d.annualBudget}`).join("\n");
      fileName = "budget_data.csv";
    } else {
      const targetRecords = fileId 
        ? actualFiles.find(f => f.id === fileId)?.records || []
        : allActualRecords;
      
      csvContent = "起票日,大項目,科目,金額,摘要\n" + 
        targetRecords.map(d => `${d.date},${d.majorCategory},${d.accountTitle},${d.amount},${d.description}`).join("\n");
      fileName = fileId 
        ? (actualFiles.find(f => f.id === fileId)?.fileName || "actual_data") + ".csv"
        : "all_actual_data.csv";
    }

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-6 space-y-8 flex flex-col">
        <div className="flex items-center space-x-2 text-indigo-600">
          <LayoutDashboard className="w-8 h-8" />
          <h1 className="text-xl font-black tracking-tight">学事統括部</h1>
        </div>
        <nav className="space-y-2 flex-grow">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-200' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <PieChart className="w-5 h-5" />
            <span className="font-bold">ダッシュボード</span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'list' ? 'bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-200' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="font-bold">執行詳細リスト</span>
          </button>
        </nav>
        <div className="mt-auto pt-6 border-t border-slate-100">
          {isAdmin ? (
            <button
              onClick={() => setIsAdmin(false)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg transition-all"
            >
              <div className="flex items-center space-x-3">
                <Unlock className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-widest">Admin Mode</span>
              </div>
              <Settings className="w-4 h-4 animate-spin-slow" />
            </button>
          ) : (
            <button
              onClick={() => setShowLogin(true)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
            >
              <div className="flex items-center space-x-3">
                <Lock className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-widest">Admin Login</span>
              </div>
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        {showLogin && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[2000] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full md:w-1/4 border border-slate-200 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2 text-indigo-600">
                  <KeyRound className="w-6 h-6" />
                  <h3 className="text-lg font-black uppercase tracking-tight">Admin Authentication</h3>
                </div>
                <button onClick={() => setShowLogin(false)} className="p-1 hover:bg-slate-100 rounded-full"><X className="w-5 h-5 text-slate-400" /></button>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Enter Password</label>
                  <input 
                    type="password" 
                    autoFocus
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                  />
                </div>
                <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl font-black text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95">
                  UNLOCK DASHBOARD
                </button>
              </form>
            </div>
          </div>
        )}

        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">予算執行状況</h2>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-200 px-3 py-2 rounded-xl">FY2025 ACTIVE</span>
          </div>
        </header>

        <div className="space-y-8">
          {isAdmin && (
            <section className="animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="bg-white p-6 rounded-2xl border-2 border-dashed border-indigo-200 shadow-xl bg-gradient-to-br from-white to-indigo-50/20">
                <FileUpload 
                  budgetFileName={budgetFileName}
                  actualFiles={actualFiles}
                  onBudgetUpload={handleBudgetUpload} 
                  onActualUpload={handleActualUpload} 
                  onClearBudget={handleClearBudget}
                  onDeleteActualFile={handleDeleteActualFile}
                  onDownloadBudget={() => downloadCSV('budget')}
                  onDownloadActual={(id) => downloadCSV('actual', id)}
                />
              </div>
            </section>
          )}

          {activeTab === 'dashboard' ? (
            <>
              <SummaryCards totals={totals} />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <DashboardCharts actualData={allActualRecords} />
                </div>
                <div className="lg:col-span-1">
                  <AlertsSection 
                    data={processedData} 
                    onViewDetails={() => setActiveTab('list')}
                  />
                </div>
              </div>
              <ActualExpenseList actualData={allActualRecords} />
            </>
          ) : (
            <>
              <DetailedList processedData={processedData} actualData={allActualRecords} />
              <ActualExpenseList actualData={allActualRecords} />
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
