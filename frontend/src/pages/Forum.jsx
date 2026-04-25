import { useState } from 'react';
import { MessageSquare, Heart, Share2, Send, MoreHorizontal } from 'lucide-react';

const mockPosts = [
  {
    id: 1,
    user: 'Sarah Jenkins',
    avatar: 'SJ',
    time: '2 hours ago',
    content: 'Just successfully reduced my monthly grocery bill by $150 by meal prepping and shopping at local markets rather than big chains! Anyone else have good savings tips for groceries?',
    likes: 24,
    comments: 5
  },
  {
    id: 2,
    user: 'Mike Ross',
    avatar: 'MR',
    time: '5 hours ago',
    content: 'The 50/30/20 rule really changed my life. 50% needs, 30% wants, 20% savings. Currently hitting that 20% savings goal for the 4th consecutive month.',
    likes: 89,
    comments: 12
  }
];

export default function Forum() {
  const [newPost, setNewPost] = useState('');

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Community Forum</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Connect, share tips, and grow your wealth together.</p>
      </header>

      {/* Create Post */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex gap-4">
          <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold flex-shrink-0">
            ME
          </div>
          <div className="flex-1">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share a financial tip or ask a question..."
              className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none min-h-[100px] text-slate-900 dark:text-white placeholder:text-slate-400"
            />
            <div className="mt-3 flex justify-end">
              <button className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm hover:shadow transition-all font-medium active:scale-95">
                <Send className="h-4 w-4" />
                Post
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {mockPosts.map((post) => (
          <div key={post.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {post.avatar}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{post.user}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{post.time}</p>
                </div>
              </div>
              <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
            
            <p className="mt-4 text-slate-700 dark:text-slate-300 leading-relaxed">
              {post.content}
            </p>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700 flex gap-6">
              <button className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-500 transition-colors group">
                <div className="p-1.5 rounded-full group-hover:bg-rose-50 dark:group-hover:bg-rose-500/10 transition-colors">
                  <Heart className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium">{post.likes}</span>
              </button>
              <button className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-500 transition-colors group">
                <div className="p-1.5 rounded-full group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 transition-colors">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium">{post.comments}</span>
              </button>
              <button className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-500 transition-colors group ml-auto">
                <div className="p-1.5 rounded-full group-hover:bg-emerald-50 dark:group-hover:bg-emerald-500/10 transition-colors">
                  <Share2 className="h-5 w-5" />
                </div>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
