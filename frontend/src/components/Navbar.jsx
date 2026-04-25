import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Wallet, LogOut, Settings, Sun, Moon, Users, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ isDark, toggleTheme, currency, setCurrency, availableCurrencies }) {
  const { logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifications = [
    { id: 1, type: 'alert', message: "You've exceeded 90% of your Shopping budget.", time: "2 hrs ago" },
    { id: 2, type: 'success', message: "Goal Completed: $2000 Emergency Fund reached!", time: "1 day ago" },
    { id: 3, type: 'reminder', message: "Reminder: Utility bills are due in 3 days.", time: "2 days ago" }
  ];

  return (
    <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-end h-16">
          <div className="flex items-center gap-4">
            
            {/* Notifications Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                onBlur={() => setTimeout(() => setShowNotifications(false), 200)}
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1.5 h-2 w-2 rounded-full bg-rose-500 border-2 border-white dark:border-slate-900"></span>
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-3 z-50 animate-in slide-in-from-top-2 duration-200">
                  <div className="px-4 pb-2 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-900 dark:text-white">Smart Alerts</h3>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 cursor-pointer">Mark all read</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map(note => (
                      <div key={note.id} className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer border-b border-slate-50 dark:border-slate-700/50 last:border-0 transition-colors">
                        <div className="flex gap-3">
                          <div className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${note.type === 'alert' ? 'bg-rose-500' : note.type === 'success' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          <div>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{note.message}</p>
                            <span className="text-xs text-slate-400 mt-1 block">{note.time}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 pt-2 mt-1 border-t border-slate-100 dark:border-slate-700 text-center">
                    <Link to="/transactions" className="text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">View all activities</Link>
                  </div>
                </div>
              )}
            </div>

            {/* Currency Switcher */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="bg-transparent text-sm font-semibold text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              {(availableCurrencies || ['USD']).map(c => (
                <option key={c} value={c} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">{c}</option>
              ))}
            </select>

            <button 
              onClick={toggleTheme}
              className="p-2 text-slate-400 hover:text-amber-500 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/50 rounded-full transition-colors hidden sm:block">
              <Settings className="h-5 w-5" />
            </button>
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all shadow-sm shadow-indigo-200 dark:shadow-none active:scale-95">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
