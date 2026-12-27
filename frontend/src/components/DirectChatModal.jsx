import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Phone, ShieldCheck, ShieldAlert, MessageSquare } from 'lucide-react';

export default function DirectChatModal() {
  const { currentUser, activeDirectChat, setActiveDirectChat, fetchChatHistory, sendDirectMessage } = useApp();
  const [history, setHistory] = useState([]);
  const [inputText, setInputText] = useState('');
  const [canMessage, setCanMessage] = useState(true); // Added safety validation state
  const [loading, setLoading] = useState(false);
  const [resolvedRecipient, setResolvedRecipient] = useState(null);

  const chatEndRef = useRef(null);

  const loadHistory = async () => {
    if (!activeDirectChat) return;
    const data = await fetchChatHistory(activeDirectChat.uid);
    if (data) {
      setHistory(data.messages || []);
      setCanMessage(data.can_message !== false);
      setResolvedRecipient(data.recipient);
    }
  };

  useEffect(() => {
    loadHistory();
    const interval = setInterval(loadHistory, 3000);
    return () => clearInterval(interval);
  }, [activeDirectChat]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim() || !activeDirectChat || !canMessage) return;

    if (!textToSend) setInputText('');

    const tempMsg = {
      message_id: `temp_${Date.now()}`,
      sender_id: currentUser.uid,
      receiver_id: activeDirectChat.uid,
      text: text,
      timestamp: new Date().toISOString()
    };
    setHistory(prev => [...prev, tempMsg]);

    const res = await sendDirectMessage(activeDirectChat.uid, text);
    if (res.success) {
      loadHistory();
    } else {
      alert(res.error || "Failed to send message.");
      loadHistory();
    }
  };

  if (!activeDirectChat || !currentUser) return null;

  // Use either the resolved recipient from the API (with masked numbers) or fallback
  const recipient = resolvedRecipient || activeDirectChat;
  
  // Girls' phone number masking logic - if it has "🔒" or "Protected", block it
  const isPhoneMasked = !recipient.phone || recipient.phone.includes("🔒") || recipient.phone.toLowerCase().includes("protect");

  const presets = [
    "Hey! Is this listing still available?",
    "I'd love to connect and discuss details.",
    "Hey travel buddy! Do you still have seats left?",
    "Hey, is the departure time flexible?"
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center z-50 animate-fade-in">
      <div className="bg-white w-full max-w-md h-[80vh] rounded-t-[32px] flex flex-col shadow-2xl overflow-hidden animate-slide-up relative">
        
        {/* Chat Title Header */}
        <header className="bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between z-15 sticky top-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-blue-light text-brand-blue flex items-center justify-center font-extrabold text-sm border border-brand-blue/10">
              {recipient.name.charAt(0)}
            </div>
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1">
                {recipient.name}
                {recipient.verification_status === 'verified' && (
                  <ShieldCheck size={14} className="text-emerald-600 fill-emerald-50" />
                )}
              </h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                {recipient.course} • {recipient.year}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* GENDER SAFETY SHIELD: Male viewing female gets calling button locked */}
            {!isPhoneMasked ? (
              <a 
                href={`tel:${recipient.phone}`}
                className="p-2 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-100 transition"
                title="Call classmate"
              >
                <Phone size={14} />
              </a>
            ) : (
              <span 
                className="p-2 rounded-2xl bg-slate-50 text-slate-400 border border-slate-150 cursor-not-allowed"
                title="Phone number hidden for student safety"
              >
                <Phone size={14} className="opacity-40" />
              </span>
            )}
            <button 
              onClick={() => setActiveDirectChat(null)}
              className="p-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-150 transition"
            >
              <X size={14} />
            </button>
          </div>
        </header>

        {/* Messaging Stream Container */}
        <div className="flex-1 overflow-y-auto px-5 py-4 bg-slate-50/50 space-y-3">
          {/* GENDER SAFETY INITIATE ALERT FOR MALES */}
          {!canMessage && (
            <div className="bg-rose-50 border border-rose-100 p-4 rounded-3xl text-rose-800 text-xs space-y-2 flex flex-col items-center text-center">
              <div className="p-2 bg-rose-100 text-rose-600 rounded-full">
                <ShieldAlert size={18} />
              </div>
              <div className="space-y-0.5">
                <span className="font-extrabold block">🛡️ Privacy Shield Active</span>
                <p className="text-slate-500 leading-relaxed text-[10px]">
                  To maintain a safe college environment, male students cannot initiate private DMs to female students. She must message you first. Coordinate in <strong>Campus Channels</strong> to request a chat!
                </p>
              </div>
            </div>
          )}

          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 p-6">
              <div className="p-3 bg-brand-blue-light rounded-3xl text-brand-blue border border-brand-blue/15">
                <MessageSquare size={24} />
              </div>
              <h5 className="font-bold text-slate-700 text-xs">Start a Conversation!</h5>
              <p className="text-[10px] text-slate-400 max-w-[200px]">
                Say hello to {recipient.name}. Your connections are secure and verified.
              </p>
            </div>
          ) : (
            history.map((msg) => {
              const isMe = msg.sender_id === currentUser.uid;
              return (
                <div 
                  key={msg.message_id} 
                  className={`flex flex-col max-w-[75%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div className={`px-4 py-2.5 rounded-2xl text-xs font-medium shadow-2xs leading-relaxed ${
                    isMe 
                      ? 'bg-gradient-to-r from-brand-blue to-brand-blue-dark text-white rounded-br-none' 
                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[8px] text-slate-400 mt-1 font-semibold px-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Preset suggestions (hidden if blocked by safety lock) */}
        {canMessage && (
          <div className="px-4 py-2 border-t border-slate-50 bg-white flex gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap">
            {presets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(preset)}
                className="inline-block bg-slate-50 border border-slate-150 hover:bg-brand-blue-light hover:border-brand-blue hover:text-brand-blue text-[10px] font-bold text-slate-600 px-3 py-1.5 rounded-full transition"
              >
                {preset}
              </button>
            ))}
          </div>
        )}

        {/* Message Input Footer Form */}
        <footer className="bg-white border-t border-slate-100 p-4 sticky bottom-0">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={canMessage ? `Text ${recipient.name}...` : "🔒 Private messaging locked for safety"}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={!canMessage}
              className="flex-1 bg-slate-50 border border-slate-150 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-brand-blue focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
              required
            />
            <button
              type="submit"
              disabled={!canMessage}
              className="p-3 bg-brand-blue hover:bg-brand-blue-dark text-white rounded-2xl transition shadow-md shadow-brand-blue/15 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={14} />
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}
