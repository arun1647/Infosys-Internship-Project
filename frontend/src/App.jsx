import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Transactions from './pages/Transactions';
import Forum from './pages/Forum';
import Chatbot from './components/Chatbot';
import { TransactionProvider } from './context/TransactionContext';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Theme state
  const [isDark, setIsDark] = useState(false);

  // Currency state
  const [currency, setCurrency] = useState('USD');
  const [rates, setRates] = useState({ USD: 1 });

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/currency/rates');
        const json = await res.json();
        if (json.success) setRates(json.data);
      } catch (err) {
        console.error("Could not load fresh rates");
      }
    };
    fetchRates();
  }, []);

  const currentRate = rates[currency] || 1;

  if (isLoading) return null;

  return (
    <Router>
      <TransactionProvider>
        <div className="flex min-h-screen bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-200 transition-colors duration-300">
          {isAuthenticated && <Sidebar />}
          <div className="flex-1 flex flex-col min-w-0">
            <Navbar 
              isDark={isDark} 
              toggleTheme={() => setIsDark(!isDark)} 
              currency={currency} 
              setCurrency={setCurrency} 
              availableCurrencies={Object.keys(rates)} 
            />
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full overflow-x-hidden">
              <Routes>
               <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
               <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
               <Route path="/" element={isAuthenticated ? <Dashboard activeCurrency={currency} conversionRate={currentRate} /> : <Navigate to="/login" />} />
               <Route path="/transactions" element={isAuthenticated ? <Transactions activeCurrency={currency} conversionRate={currentRate} /> : <Navigate to="/login" />} />
               <Route path="/forum" element={isAuthenticated ? <Forum /> : <Navigate to="/login" />} />
            </Routes>
            </main>
          </div>
          {isAuthenticated && <Chatbot />}
        </div>
      </TransactionProvider>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
