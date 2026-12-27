import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Search, ShieldCheck, MessageSquare, AlertCircle } from 'lucide-react';

export default function ConversationsDrawer({ isOpen, onClose }) {
  const { currentUser, fetchChats, setActiveDirectChat } = useApp();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const loadConversations = async () => {
    if (!currentUser || !isOpen) return;
    setLoading(true);
    const list = await fetchChats();
    setChats(list || []);
    setLoading(false);
  };

  useEffect(() => {
    loadConversations();
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  const filteredChats = chats.filter(c => 
    c.recipient.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center z-40 animate-fade-in">
      <div className="bg-white w-full max-w-md h-[70vh] rounded-t-[32px] flex flex-col shadow-2xl overflow-hidden animate-slide-up">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-xl">
              <MessageSquare size={16} />
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">Direct Messages</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-150 rounded-xl transition"
          >
            <X size={14} />
          </button>
        </header>

        {/* Search bar */}
        <div className="px-5 pt-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-2.5">
            <Search size={14} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search chat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-xs bg-transparent border-none outline-none flex-1 focus:outline-none"
            />
          </div>
        </div>

        {/* Chats Feed */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">Loading inbox...</div>
          ) : filteredChats.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 py-12">
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-3xl text-slate-400">
                <AlertCircle size={22} />
              </div>
              <h5 className="font-bold text-slate-700 text-xs">No active chats</h5>
              <p className="text-[10px] text-slate-400 max-w-[200px]">
                Active conversations from roommates or travel buddy matches will appear here.
              </p>
            </div>
          ) : (
            filteredChats.map((chat) => (
              <div
                key={chat.chat_id}
                onClick={() => {
                  setActiveDirectChat(chat.recipient);
                  onClose();
                }}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 hover:bg-brand-blue-light/50 hover:border-brand-blue/10 cursor-pointer transition duration-300"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-slate-600 text-sm flex-shrink-0">
                    {chat.recipient.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1">
                      {chat.recipient.name}
                      {chat.recipient.verification_status === 'verified' && (
                        <ShieldCheck size={12} className="text-emerald-600 fill-emerald-50" />
                      )}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-semibold truncate mt-0.5">
                      {chat.last_message ? chat.last_message.text : 'Start chatting!'}
                    </p>
                  </div>
                </div>
                
                {chat.last_message && (
                  <span className="text-[8px] text-slate-400 font-bold ml-2 flex-shrink-0 uppercase">
                    {new Date(chat.last_message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
