import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { ArrowUpRight, ArrowDownRight, TrendingUp, DollarSign, Target, CreditCard, Activity, AlertTriangle, Sparkles } from 'lucide-react';
import AddExpenseModal from '../components/AddExpenseModal';
import api from '../services/api';
import { useTransactions } from '../context/TransactionContext';

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#14b8a6', '#f59e0b'];

export default function Dashboard({ activeCurrency = 'USD', conversionRate = 1 }) {
  const { transactions, isLoading: isTransactionsLoading, error: transactionsError } = useTransactions();
  const [isLoading, setIsLoading] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [aiInsights, setAiInsights] = useState([]);
  const [areaData, setAreaData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [mlForecastData, setMlForecastData] = useState([]);
  const [stats, setStats] = useState({ totalBalance: 0, totalIncome: 0, totalExpense: 0, nextMonthPredicted: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiError, setAiError] = useState(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setAiError(null);
    try {
      const [insightsRes, predictRes] = await Promise.all([
        api.get('/ai/insights').catch(e => ({ data: { success: false, error: e.response?.data?.error || 'Failed to fetch AI insights.' } })),
        api.get('/ai/predict').catch(e => ({ data: { success: false, error: e.response?.data?.error || 'Failed to fetch predictions.' } }))
      ]);

      if (insightsRes.data.success) {
        const insights = insightsRes.data.data.insights || [];
        setAiInsights(insights);
        setBudgetAlerts(insights.filter(i => i.type === 'alert' || i.type === 'warning').map(i => i.message));
      }

      if (predictRes.data.success && predictRes.data.data?.dataset) {
        setMlForecastData(predictRes.data.data.dataset);
        setStats(prev => ({ ...prev, nextMonthPredicted: predictRes.data.data.prediction }));
      } else if (!predictRes.data.success && predictRes.data.error) {
         setAiError(predictRes.data.error);
      }
    } catch (err) {
      console.error(err);
      setAiError('An unexpected error occurred while loading AI features.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (transactions && transactions.length >= 0) {
      let income = 0;
      let expense = 0;
      const categoryTotals = {};
      const monthlyTotals = {};

      transactions.forEach(t => {
        if (t.type === 'income') {
           income += t.amount;
        } else {
           expense += t.amount;
           categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        }
        
        const month = new Date(t.date).toLocaleString('default', { month: 'short' });
        if (!monthlyTotals[month]) monthlyTotals[month] = { name: month, income: 0, expense: 0 };
        if (t.type === 'income') monthlyTotals[month].income += t.amount;
        else monthlyTotals[month].expense += t.amount;
      });

      setStats(prev => ({ ...prev, totalBalance: income - expense, totalIncome: income, totalExpense: expense }));
      setPieData(Object.entries(categoryTotals).map(([name, value]) => ({ name, value })));
      setAreaData(Object.values(monthlyTotals));
    }
  }, [transactions]);

  const sym = activeCurrency === 'EUR' ? '€' : activeCurrency === 'GBP' ? '£' : activeCurrency === 'JPY' ? '¥' : activeCurrency === 'INR' ? '₹' : '$';
  
  const formatConvert = (usdAmount) => {
    return `${sym}${(usdAmount * conversionRate).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  };

  if (isLoading || isTransactionsLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <header className="flex justify-between items-end mb-8">
          <div className="space-y-3">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-48"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-64"></div>
          </div>
          <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-40"></div>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight dark:text-white">Overview</h1>
          <p className="text-slate-500 mt-1 dark:text-slate-400">Here is a summary of your financial status.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-all font-medium">
            Export PDF
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all font-medium flex gap-2 items-center border border-transparent"
          >
            <Activity className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </header>

      {(transactionsError || aiError) && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-lg shadow-sm">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-rose-500" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-rose-800">Errors Detected</h3>
              <p className="mt-1 text-sm text-rose-700">{transactionsError || aiError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Smart Alerts */}
      {budgetAlerts.length > 0 && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-lg shadow-sm">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-rose-500" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-rose-800">Smart Budget Alerts</h3>
              <div className="mt-2 text-sm text-rose-700">
                <ul className="list-disc pl-5 space-y-1">
                  {budgetAlerts.map((alert, idx) => (
                    <li key={idx}>{alert}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Total Balance', amount: formatConvert(stats.totalBalance), trend: 'Updated', isUp: stats.totalBalance >= 0, icon: DollarSign, color: 'text-indigo-600', bg: 'bg-indigo-100 dark:bg-indigo-900/50' },
          { title: 'Total Income', amount: formatConvert(stats.totalIncome), trend: 'Updated', isUp: true, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/50' },
          { title: 'Total Expense', amount: formatConvert(stats.totalExpense), trend: 'Updated', isUp: false, icon: CreditCard, color: 'text-rose-600', bg: 'bg-rose-100 dark:bg-rose-900/50' },
          { title: 'Next Month (ML)', amount: formatConvert(stats.nextMonthPredicted), trend: 'Predicted', isUp: false, icon: Sparkles, color: 'text-violet-600', bg: 'bg-violet-100 dark:bg-violet-900/50', subtitle: 'AI Forecast' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-gradient-to-br from-indigo-50 to-transparent opacity-50 group-hover:scale-150 transition-transform duration-500 ease-out" />
            
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-2">{stat.amount}</h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
            
            <div className="mt-4 flex items-center gap-2 relative z-10">
              <span className={`flex items-center text-sm font-medium ${stat.isUp ? 'text-emerald-600' : 'text-rose-600'}`}>
                {stat.isUp ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                {stat.trend}
              </span>
              <span className="text-sm text-slate-400">{stat.subtitle || 'vs last month'}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Income vs Expense</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer>
              <AreaChart data={areaData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses by Category */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Expenses by Category</h3>
          <div className="flex-1 min-h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#1e293b', fontWeight: 500 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
          
        {/* AI Financial Insights Panel */}
        <div className="bg-gradient-to-br from-indigo-900 to-violet-900 p-6 rounded-2xl shadow-lg border border-indigo-700/50 flex flex-col text-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-white/10 rounded-lg">
              <Sparkles className="h-6 w-6 text-indigo-300" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-wide">AI Financial Insights</h3>
          </div>
          
          <div className="flex-1 space-y-4">
            {aiInsights && aiInsights.length > 0 ? aiInsights.map((insight, idx) => (
              <div key={idx} className="bg-white/10 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                  {insight.type === 'warning' || insight.type === 'alert' ? <AlertTriangle className="h-4 w-4 text-rose-300" /> : <Target className="h-4 w-4 text-emerald-300" />}
                  <span className={`text-sm font-semibold ${insight.type === 'warning' || insight.type === 'alert' ? 'text-rose-200' : 'text-emerald-200'}`}>
                    {insight.type === 'warning' ? 'Warning' : insight.type === 'alert' ? 'Alert' : 'Strategy'}
                  </span>
                </div>
                <p className="text-sm text-indigo-100 leading-relaxed">
                  {insight.message}
                </p>
              </div>
            )) : (
              <div className="bg-white/10 p-4 rounded-xl border border-white/5 backdrop-blur-sm mt-auto">
                <p className="text-xs text-indigo-300 mb-1">AI Recommendation</p>
                <p className="text-sm text-white font-medium">To maintain a good budget, follow the 50/30/20 rule.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ML Forecast Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mt-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 bg-violet-100 rounded-lg">
            <Sparkles className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 leading-tight">Predictive Expense Modeling</h3>
            <p className="text-sm text-slate-500">Linear regression forecasting based on 6-month historical data</p>
          </div>
        </div>
        
        <div className="h-72 w-full mt-4">
          <ResponsiveContainer>
            <LineChart data={mlForecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line 
                type="monotone" 
                dataKey="actual" 
                name="Actual Expenses ($)"
                stroke="#10b981" 
                strokeWidth={3} 
                dot={{ r: 4, strokeWidth: 2 }} 
                activeDot={{ r: 6 }} 
              />
              <Line 
                type="monotone" 
                dataKey="trend" 
                name="ML Forecast ($)"
                stroke="#8b5cf6" 
                strokeWidth={3} 
                strokeDasharray="5 5"
                dot={{ r: 4, strokeWidth: 2 }} 
                activeDot={{ r: 6 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <AddExpenseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
