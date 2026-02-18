
import { BudgetItem, ActualExpense } from './types';

export const mockBudgetData: BudgetItem[] = [
  { majorCategory: '教育研究経費', accountTitle: '研究備品', annualBudget: 1200000 },
  { majorCategory: '教育研究経費', accountTitle: '図書費', annualBudget: 500000 },
  { majorCategory: '教育研究経費', accountTitle: '学会参加費', annualBudget: 300000 },
  { majorCategory: '管理経費', accountTitle: '消耗品費', annualBudget: 400000 },
  { majorCategory: '管理経費', accountTitle: '水道光熱費', annualBudget: 800000 },
  { majorCategory: '管理経費', accountTitle: '通信運搬費', annualBudget: 250000 },
  { majorCategory: '管理経費', accountTitle: '広告宣伝費', annualBudget: 1500000 },
];

export const mockActualData: ActualExpense[] = [
  { date: '20250410', majorCategory: '教育研究経費', accountTitle: '研究備品', amount: 300000, description: '高性能ワークステーション(1台)' },
  { date: '20250415', majorCategory: '管理経費', accountTitle: '消耗品費', amount: 50000, description: '事務用文房具・コピー用紙' },
  { date: '20250512', majorCategory: '教育研究経費', accountTitle: '研究備品', amount: 450000, description: '測定用センサーユニット' },
  { date: '20250520', majorCategory: '教育研究経費', accountTitle: '図書費', amount: 120000, description: '専門洋書 5冊' },
  { date: '20250605', majorCategory: '教育研究経費', accountTitle: '研究備品', amount: 350000, description: '解析用ソフトウェアライセンス' },
  { date: '20250715', majorCategory: '管理経費', accountTitle: '広告宣伝費', amount: 800000, description: 'パンフレット制作' },
  { date: '20250810', majorCategory: '管理経費', accountTitle: '広告宣伝費', amount: 400000, description: 'Web広告掲載料' },
  { date: '20250918', majorCategory: '教育研究経費', accountTitle: '図書費', amount: 150000, description: '学術雑誌年間購読料' },
  { date: '20251021', majorCategory: '管理経費', accountTitle: '水道光熱費', amount: 400000, description: '夏季冷房使用料' },
];
