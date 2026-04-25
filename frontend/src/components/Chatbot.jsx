import { useState } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'bot', text: 'Hello! I am your BudgetWise Financial Advisor AI. Ask me about budgeting, saving, or investing!' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Add user message
    const newHistory = [...chatHistory, { sender: 'user', text: message }];
    setChatHistory(newHistory);
    const userMsg = message.toLowerCase();
    setMessage('');
    setIsTyping(true);

    // Simulate backend delay and mock logic
    setTimeout(() => {
      let reply = "I'm a basic AI. Could you ask about 'budget', 'savings', or 'investing'?";
      if (userMsg.includes('budget')) {
        reply = "To maintain a good budget, follow the 50/30/20 rule: 50% for Needs, 30% for Wants, and 20% for Savings.";
      } else if (userMsg.includes('saving') || userMsg.includes('save')) {
        reply = "Start by building an emergency fund covering 3-6 months of expenses in a high-yield savings account.";
      } else if (userMsg.includes('invest')) {
        reply = "For beginners, consider low-cost S&P 500 index funds. They offer broad diversification and reliable historical growth.";
      } else if (userMsg.includes('predict') || userMsg.includes('future')) {
        reply = "Based on our ML models of your spending, you are projected to spend slightly more on Food next month. Try to plan ahead!";
      }

      setChatHistory(prev => [...prev, { sender: 'bot', text: reply }]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <>
      {/* Trigger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className={`${isOpen ? 'scale-0' : 'scale-100'} fixed bottom-6 right-6 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg shadow-indigo-200/50 dark:shadow-none transition-transform duration-300 z-50`}
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chat Window */}
      <div className={`fixed bottom-6 right-6 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 transition-all duration-300 transform origin-bottom-right z-50 flex flex-col overflow-hidden ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            <h3 className="font-semibold">BudgetWise AI</h3>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 p-4 h-80 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
          {chatHistory.map((chat, idx) => (
            <div key={idx} className={`flex gap-2 ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {chat.sender === 'bot' && <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 flex-shrink-0"><Bot className="h-4 w-4" /></div>}
              <div className={`p-3 rounded-2xl max-w-[80%] text-sm ${chat.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700 shadow-sm rounded-tl-sm'}`}>
                {chat.text}
              </div>
              {chat.sender === 'user' && <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 flex-shrink-0"><User className="h-4 w-4" /></div>}
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-2 justify-start">
              <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 flex-shrink-0"><Bot className="h-4 w-4" /></div>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm rounded-tl-sm flex gap-1 items-center h-10">
                 <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                 <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <form onSubmit={sendMessage} className="p-3 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex gap-2">
          <input 
            type="text" 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask a question..." 
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 dark:text-white"
          />
          <button type="submit" disabled={!message.trim()} className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0">
            <Send className="h-4 w-4 -ml-0.5" />
          </button>
        </form>
      </div>
    </>
  );
}
