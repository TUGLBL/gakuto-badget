
import React, { useRef } from 'react';
import { Upload, FileCheck, Trash2, Download, PlusCircle, Database, FileText } from 'lucide-react';
import { BudgetItem, ActualExpense, ActualDataFile } from '../types';

interface FileUploadProps {
  budgetFileName: string | null;
  actualFiles: ActualDataFile[];
  onBudgetUpload: (data: BudgetItem[], fileName: string) => void;
  onActualUpload: (data: ActualExpense[], fileName: string) => void;
  onClearBudget: () => void;
  onDeleteActualFile: (id: string) => void;
  onDownloadBudget: () => void;
  onDownloadActual: (id?: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  budgetFileName, 
  actualFiles,
  onBudgetUpload, 
  onActualUpload,
  onClearBudget,
  onDeleteActualFile,
  onDownloadBudget,
  onDownloadActual
}) => {
  const budgetRef = useRef<HTMLInputElement>(null);
  const actualRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>, type: 'budget' | 'actual') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const rows = text.split('\n').filter(r => r.trim()).map(r => r.split(','));
    const dataRows = rows.slice(1);

    if (type === 'budget') {
      const parsed: BudgetItem[] = dataRows.map(row => ({
        majorCategory: row[0]?.trim() || '',
        accountTitle: row[1]?.trim() || '',
        annualBudget: parseInt(row[2]?.trim()) || 0
      }));
      onBudgetUpload(parsed, file.name);
    } else {
      const parsed: ActualExpense[] = dataRows.map(row => ({
        date: row[0]?.trim() || '',
        majorCategory: row[1]?.trim() || '',
        accountTitle: row[2]?.trim() || '',
        amount: parseInt(row[3]?.trim()) || 0,
        description: row[4]?.trim() || ''
      }));
      onActualUpload(parsed, file.name);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
             <Database className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">Data Source Management</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Administrator Control Panel</p>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Budget Section */}
        <div className="flex-1 space-y-3">
          <label className="block text-[11px] font-black text-indigo-600 uppercase tracking-widest px-1">Budget Data (CSV)</label>
          {budgetFileName ? (
            <div className="flex flex-col p-4 bg-white border border-indigo-100 rounded-xl shadow-sm transition-all hover:shadow-md ring-1 ring-black/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 overflow-hidden">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <FileCheck className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-xs font-black text-slate-800 truncate">{budgetFileName}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Budget Definition File</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1 ml-4">
                  <button onClick={onDownloadBudget} className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"><Download className="w-4 h-4" /></button>
                  <button onClick={onClearBudget} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ) : (
            <button onClick={() => budgetRef.current?.click()} className="w-full flex flex-col items-center justify-center space-y-2 p-10 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-white hover:border-indigo-400 hover:text-indigo-600 transition-all group">
              <Upload className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span>Upload Budget (CSV)</span>
            </button>
          )}
          <input type="file" ref={budgetRef} onChange={(e) => handleFile(e, 'budget')} hidden accept=".csv" />
        </div>

        {/* Actual Records Section */}
        <div className="flex-[1.5] space-y-3">
          <div className="flex justify-between items-center px-1">
            <label className="block text-[11px] font-black text-indigo-600 uppercase tracking-widest">Actual Records (Multi-File Support)</label>
            <button 
              onClick={() => actualRef.current?.click()}
              className="text-[10px] font-black text-indigo-600 hover:bg-indigo-600 hover:text-white flex items-center space-x-1 bg-indigo-50 px-3 py-1 rounded-full transition-all"
            >
              <PlusCircle className="w-3 h-3" />
              <span>ADD NEW FILE</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
            {actualFiles.length > 0 ? (
              actualFiles.map((file) => (
                <div key={file.id} className="flex flex-col p-3 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all group ring-1 ring-black/5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-1.5 bg-slate-100 rounded-lg group-hover:bg-indigo-50 transition-colors">
                      <FileText className="w-4 h-4 text-slate-500 group-hover:text-indigo-500" />
                    </div>
                    <div className="flex items-center space-x-1">
                      <button onClick={() => onDownloadActual(file.id)} className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"><Download className="w-3.5 h-3.5" /></button>
                      <button onClick={() => onDeleteActualFile(file.id)} className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-[11px] font-black text-slate-800 truncate leading-tight mb-1" title={file.fileName}>{file.fileName}</span>
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-indigo-600 font-black bg-indigo-50 px-1.5 py-0.5 rounded uppercase">{file.records.length} records</span>
                      <span className="text-[9px] text-slate-400 font-medium tabular-nums">{new Date(file.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-10 border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center text-slate-300">
                <FileText className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">No Actual Files Uploaded</p>
              </div>
            )}
          </div>
          <input type="file" ref={actualRef} onChange={(e) => handleFile(e, 'actual')} hidden accept=".csv" />
        </div>
      </div>
    </div>
  );
};
