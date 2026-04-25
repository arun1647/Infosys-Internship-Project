import { useState, useRef, useEffect } from 'react';
import { Plus, Filter, Search, MoreHorizontal, ArrowUpRight, ArrowDownRight, Edit2, Trash2, Camera, Loader2, CheckCircle2 } from 'lucide-react';

import { useTransactions } from '../context/TransactionContext';
import AddExpenseModal from '../components/AddExpenseModal';

export default function Transactions({ activeCurrency = 'USD', conversionRate = 1 }) {
  const { transactions, isLoading, error: transactionsError, deleteTransaction } = useTransactions();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [isScanning, setIsScanning] = useState(false);
  const [ocrResult, setOcrResult] = useState(null);
  const [localError, setLocalError] = useState(null);
  const fileInputRef = useRef(null);

  const sym = activeCurrency === 'EUR' ? '€' : activeCurrency === 'GBP' ? '£' : activeCurrency === 'JPY' ? '¥' : activeCurrency === 'INR' ? '₹' : '$';
  
  const formatConvert = (usdAmount) => {
    return `${sym}${(usdAmount * conversionRate).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Simulate API Call to /api/ocr/scan
    setIsScanning(true);
    setOcrResult(null);

    setTimeout(() => {
      setIsScanning(false);
      setOcrResult({
        amount: 84.50,
        date: "2023-10-15",
        category: "Food",
        merchant: "Starbucks Cafe"
      });
    }, 2500); // Faking backend processing time
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight dark:text-white">Transactions</h1>
          <p className="text-slate-500 mt-1 dark:text-slate-400">Manage your income and expenses.</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isScanning}
            className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all font-medium flex gap-2 items-center"
          >
            {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4 text-violet-500" />}
            {isScanning ? 'Scanning...' : 'Scan Bill'}
          </button>
          <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all font-medium flex gap-2 items-center border border-transparent">
            <Plus className="h-4 w-4" />
            New Transaction
          </button>
        </div>
      </header>

      {(transactionsError || localError) && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-lg shadow-sm">
          <p className="text-sm text-rose-700 font-medium">{transactionsError || localError}</p>
        </div>
      )}

      {/* OCR Result Banner */}
      {ocrResult && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-4 rounded-xl flex items-start gap-4 animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-6 w-6 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-emerald-800 dark:text-emerald-400">Bill successfully scanned!</h3>
            <p className="text-sm text-emerald-700 dark:text-emerald-500/80 mt-1">We extracted the data from your image using AI.</p>
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/60 dark:bg-black/20 p-3 rounded-lg border border-emerald-100 dark:border-emerald-900/50">
              <div>
                <span className="block text-xs uppercase text-emerald-600/70 font-semibold mb-1">Amount</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatConvert(ocrResult.amount)}</span>
              </div>
              <div>
                <span className="block text-xs uppercase text-emerald-600/70 font-semibold mb-1">Category</span>
                <span className="font-bold text-slate-900 dark:text-white">{ocrResult.category}</span>
              </div>
              <div>
                <span className="block text-xs uppercase text-emerald-600/70 font-semibold mb-1">Date</span>
                <span className="font-bold text-slate-900 dark:text-white">{ocrResult.date}</span>
              </div>
              <div className="flex items-center justify-end">
                <button 
                  onClick={() => setOcrResult(null)}
                  className="text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-md font-medium transition-colors"
                >
                  Save to Ledger
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Filters and search */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
          <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-lg w-full sm:w-auto">
            {['All', 'Income', 'Expense'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeTab === tab.toLowerCase() 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search transactions..." 
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
              />
            </div>
            <button className="p-2 bg-white text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm">
              <Filter className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-sm font-medium text-slate-500 bg-slate-50/50">
                <th className="p-4 font-medium uppercase tracking-wider text-xs">Transaction</th>
                <th className="p-4 font-medium uppercase tracking-wider text-xs">Category</th>
                <th className="p-4 font-medium uppercase tracking-wider text-xs">Date</th>
                <th className="p-4 font-medium uppercase tracking-wider text-xs">Status</th>
                <th className="p-4 font-medium uppercase tracking-wider text-xs text-right">Amount</th>
                <th className="p-4 font-medium uppercase tracking-wider text-xs text-center w-16">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan="6" className="text-center p-4">Loading transactions...</td></tr>
              ) : transactions
                  .filter(tx => activeTab === 'all' || tx.type === activeTab)
                  .map((tx) => (
                <tr key={tx._id || tx.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl flex-shrink-0 ${tx.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                        {tx.type === 'income' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{tx.description}</p>
                        <p className="text-xs text-slate-500 capitalize">{tx.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                      {tx.category}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-600">
                    {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <span className="text-sm font-medium text-slate-600 capitalize">{tx.status || 'completed'}</span>
                    </div>
                  </td>
                  <td className={`p-4 text-right font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-indigo-50 transition-colors">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                              onClick={async () => {
                                if (window.confirm('Delete this transaction?')) {
                                  setLocalError(null);
                                  const result = await deleteTransaction(tx._id);
                                  if (!result.success) setLocalError(result.error);
                                }
                              }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination placeholder */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500 bg-slate-50/30">
          <p>Showing 1 to 5 of 24 results</p>
          <div className="flex gap-1">
            <button className="px-3 py-1 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-50 transition-colors">Previous</button>
            <button className="px-3 py-1 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors bg-white">1</button>
            <button className="px-3 py-1 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-slate-400 border-transparent">2</button>
            <button className="px-3 py-1 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-slate-400 border-transparent">...</button>
            <button className="px-3 py-1 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors">Next</button>
          </div>
        </div>
      </div>
      <AddExpenseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
