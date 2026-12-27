import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Dashboard from './pages/Dashboard';
import Roommates from './pages/Roommates';
import Travel from './pages/Travel';
import PGs from './pages/PGs';
import Profile from './pages/Profile';
import Landing from './pages/Landing';
import ConversationsDrawer from './components/ConversationsDrawer';
import DirectChatModal from './components/DirectChatModal';
import { Home, Users, Navigation, Building2, User, HelpCircle, Network, MessageSquare, X, Bell } from 'lucide-react';

function AppShell() {
  const [activeTab, setActiveTab] = useState('home');
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { currentUser, loading, error, activeNotification, setActiveNotification, setActiveDirectChat, logoutUser } = useApp();

  // Sync auth state: if current user is loaded from session, authenticate immediately!
  useEffect(() => {
    if (currentUser && !isAuthenticated) {
      setIsAuthenticated(true);
    }
  }, [currentUser]);

  // Auto-hide push notifications after 6 seconds
  useEffect(() => {
    if (activeNotification) {
      const timer = setTimeout(() => {
        setActiveNotification(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [activeNotification]);

  const handleNotificationClick = () => {
    if (activeNotification) {
      setActiveDirectChat(activeNotification.recipientProfile);
      setActiveNotification(null);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setIsAuthenticated(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'roommates':
        return <Roommates />;
      case 'travel':
        return <Travel />;
      case 'pgs':
        return <PGs />;
      case 'profile':
        return <Profile onLogout={handleLogout} />; // Expose logout trigger to Profile!
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  // AUTH GATE: If not authenticated, render the premium Landing screen!
  if (!isAuthenticated) {
    return <Landing onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-bg-light flex flex-col items-center justify-start antialiased">
      {/* PWA Phone Wrapper - Centers on large screens, behaves natively on mobile */}
      <div className="w-full max-w-md min-h-screen bg-white shadow-2xl border-x border-slate-100 flex flex-col relative overflow-x-hidden">
        
        {/* Real-Time Floating Push Notification Banner Toast */}
        {activeNotification && (
          <div className="absolute top-16 left-4 right-4 z-50 animate-slide-down">
            <div 
              onClick={handleNotificationClick}
              className="bg-slate-900/95 backdrop-blur-md text-white border border-slate-800 p-4 rounded-3xl shadow-xl flex items-start gap-3 cursor-pointer hover:bg-slate-850 transition duration-300 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-brand-blue-accent via-sky-400 to-indigo-500"></div>
              
              <div className="p-2 bg-brand-blue/30 text-brand-blue-accent rounded-xl mt-0.5 border border-brand-blue/20">
                <Bell size={16} className="animate-bounce" />
              </div>
              
              <div className="flex-1 space-y-0.5 pr-4">
                <span className="text-[9px] font-bold text-brand-blue-accent tracking-wider uppercase flex items-center gap-1">
                  💬 Direct Message Alert
                </span>
                <h4 className="font-extrabold text-xs text-slate-100">
                  New from {activeNotification.senderName}
                </h4>
                <p className="text-[10px] text-slate-400 italic truncate max-w-[220px]">
                  "{activeNotification.text}"
                </p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveNotification(null);
                }}
                className="p-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        {/* Connection Error Banner */}
        {error && (
          <div className="bg-amber-500 text-white px-4 py-2.5 text-center text-xs font-bold flex items-center justify-center gap-1.5 z-40 sticky top-0">
            <HelpCircle size={14} />
            {error}
          </div>
        )}

        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-50 px-5 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-blue text-white rounded-2xl shadow-md shadow-brand-blue/15">
              <Network size={20} className="rotate-45" />
            </div>
            <div>
              <span className="font-extrabold text-slate-800 text-base tracking-tight block">BuddyConnect</span>
              {currentUser && (
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                  {currentUser.college}
                </span>
              )}
            </div>
          </div>
          
          {currentUser && (
            <div className="flex items-center gap-2">
              {/* Direct message Inbox button */}
              <button
                onClick={() => setIsInboxOpen(true)}
                className="p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-150 text-slate-600 transition flex items-center justify-center relative"
                title="Message Inbox"
              >
                <MessageSquare size={15} />
                <span className="absolute top-[2px] right-[2px] w-2.5 h-2.5 bg-brand-blue rounded-full border border-white animate-pulse"></span>
              </button>

              <div 
                onClick={() => setActiveTab('profile')}
                className={`text-[10px] font-extrabold px-3 py-2 rounded-2xl cursor-pointer transition ${
                  currentUser.verification_status === 'verified'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                }`}
              >
                {currentUser.verification_status === 'verified' ? '🟢 Verified' : '🟡 Unverified'}
              </div>
            </div>
          )}
        </header>

        {/* Primary Page Content Wrapper */}
        <main className="flex-1 px-5 py-6 overflow-y-auto">
          {loading && !currentUser ? (
            <div className="flex flex-col items-center justify-center h-96 space-y-3">
              <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-brand-blue animate-spin"></div>
              <span className="text-xs text-slate-400 font-bold">Connecting to campus database...</span>
            </div>
          ) : (
            renderContent()
          )}
        </main>

        {/* Premium Bottom PWA Navigation Bar */}
        <nav className="bg-white/95 backdrop-blur-md border-t border-slate-100/80 px-4 py-2.5 flex items-center justify-between sticky bottom-0 z-30 shadow-lg">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-2xl transition duration-300 ${
              activeTab === 'home' 
                ? 'text-brand-blue font-bold scale-105' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Home size={18} className={activeTab === 'home' ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
            <span className="text-[9px] tracking-wide">Home</span>
          </button>

          <button
            onClick={() => setActiveTab('roommates')}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-2xl transition duration-300 ${
              activeTab === 'roommates' 
                ? 'text-brand-blue font-bold scale-105' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Users size={18} className={activeTab === 'roommates' ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
            <span className="text-[9px] tracking-wide">Roommates</span>
          </button>

          <button
            onClick={() => setActiveTab('travel')}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-2xl transition duration-300 ${
              activeTab === 'travel' 
                ? 'text-brand-blue font-bold scale-105' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Navigation size={18} className={`rotate-45 ${activeTab === 'travel' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            <span className="text-[9px] tracking-wide">Commute</span>
          </button>

          <button
            onClick={() => setActiveTab('pgs')}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-2xl transition duration-300 ${
              activeTab === 'pgs' 
                ? 'text-brand-blue font-bold scale-105' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Building2 size={18} className={activeTab === 'pgs' ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
            <span className="text-[9px] tracking-wide">Stays</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-2xl transition duration-300 ${
              activeTab === 'profile' 
                ? 'text-brand-blue font-bold scale-105' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <User size={18} className={activeTab === 'profile' ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
            <span className="text-[9px] tracking-wide">Profile</span>
          </button>
        </nav>

        {/* Global Overlays & Modals */}
        <ConversationsDrawer isOpen={isInboxOpen} onClose={() => setIsInboxOpen(false)} />
        <DirectChatModal />

      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
