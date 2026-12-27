import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Users, Plus, X, Send, ShieldCheck, Hash, LogOut, ArrowLeft, Landmark, MessageSquare } from 'lucide-react';

export default function CampusGroups() {
  const { currentUser, apiBaseUrl, fetchGroups, createGroup, joinGroup, leaveGroup, fetchGroupMessages, sendGroupMessage } = useApp();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Modal / Form States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupType, setGroupType] = useState('general');
  const [formError, setFormError] = useState('');
  const [notif, setNotif] = useState('');

  // Active Group Chat Board
  const [activeGroup, setActiveGroup] = useState(null); // group object or null
  const [groupMessages, setGroupMessages] = useState([]);
  const [inputGText, setInputGText] = useState('');
  const [gLoading, setGLoading] = useState(false);

  const groupChatEndRef = useRef(null);

  const loadGroupsList = async () => {
    setLoading(true);
    const list = await fetchGroups();
    setGroups(list || []);
    setLoading(false);
  };

  const loadGroupChatHistory = async () => {
    if (!activeGroup) return;
    const history = await fetchGroupMessages(activeGroup.group_id);
    setGroupMessages(history || []);
  };

  useEffect(() => {
    loadGroupsList();
  }, []);

  useEffect(() => {
    if (activeGroup) {
      loadGroupChatHistory();
      // Poll group messages every 3 seconds for real-time-like sync!
      const interval = setInterval(loadGroupChatHistory, 3000);
      return () => clearInterval(interval);
    }
  }, [activeGroup]);

  // Scroll to bottom of group chats
  useEffect(() => {
    groupChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [groupMessages]);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName || !groupDesc) {
      setFormError('Please fill out all required fields.');
      return;
    }
    setFormError('');

    const res = await createGroup({ name: groupName, description: groupDesc, type: groupType });
    if (res.success) {
      setNotif('Campus group created successfully!');
      setGroupName('');
      setGroupDesc('');
      setGroupType('general');
      setShowCreateModal(false);
      loadGroupsList();
      setTimeout(() => setNotif(''), 3000);
    } else {
      setFormError(res.error);
    }
  };

  const handleJoin = async (groupId) => {
    const res = await joinGroup(groupId);
    if (res.success) {
      loadGroupsList();
    }
  };

  const handleLeave = async (groupId) => {
    if (window.confirm('Are you sure you want to leave this campus group?')) {
      const res = await leaveGroup(groupId);
      if (res.success) {
        if (activeGroup && activeGroup.group_id === groupId) {
          setActiveGroup(null);
        }
        loadGroupsList();
      }
    }
  };

  const handleSendGroupMsg = async (e) => {
    e.preventDefault();
    if (!inputGText.trim() || !activeGroup) return;

    const text = inputGText;
    setInputGText('');

    // Optimistically push to UI stream
    const tempGMsg = {
      message_id: `gtemp_${Date.now()}`,
      group_id: activeGroup.group_id,
      text: text,
      timestamp: new Date().toISOString(),
      sender: {
        uid: currentUser.uid,
        name: currentUser.name,
        course: currentUser.course,
        year: currentUser.year,
        verification_status: currentUser.verification_status
      }
    };
    setGroupMessages(prev => [...prev, tempGMsg]);

    const res = await sendGroupMessage(activeGroup.group_id, text);
    if (res.success) {
      loadGroupChatHistory();
    }
  };

  const isVerified = currentUser && currentUser.verification_status === 'verified';

  // Render Group Chat Board if a channel is opened
  if (activeGroup) {
    return (
      <div className="bg-slate-50 min-h-[60vh] rounded-3xl overflow-hidden flex flex-col border border-slate-100 animate-fade-in relative h-[65vh]">
        {/* Active Group Header */}
        <header className="bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between z-10 sticky top-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveGroup(null)}
              className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 transition"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                <Hash size={14} className="text-brand-blue" />
                {activeGroup.name}
              </h4>
              <p className="text-[9px] text-slate-400 font-semibold truncate max-w-[200px]">
                {activeGroup.description}
              </p>
            </div>
          </div>

          <button 
            onClick={() => handleLeave(activeGroup.group_id)}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 transition"
            title="Leave group"
          >
            <LogOut size={14} />
          </button>
        </header>

        {/* Group Messages Stream */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {groupMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 py-12">
              <div className="p-3 bg-brand-blue-light rounded-3xl text-brand-blue border border-brand-blue/15 animate-bounce">
                <Users size={22} />
              </div>
              <h5 className="font-bold text-slate-700 text-xs">Welcome to the Channel!</h5>
              <p className="text-[10px] text-slate-400 max-w-[200px]">
                Be the first to say hello in this campus channel. Keep conversations helpful and respectful!
              </p>
            </div>
          ) : (
            groupMessages.map((msg) => {
              const isMe = msg.sender.uid === currentUser.uid;
              return (
                <div 
                  key={msg.message_id} 
                  className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  {/* Sender Details above bubble */}
                  {!isMe && (
                    <span className="text-[8px] font-bold text-slate-400 mb-0.5 ml-1 uppercase flex items-center gap-0.5">
                      {msg.sender.name} ({msg.sender.course})
                      {msg.sender.verification_status === 'verified' && (
                        <ShieldCheck size={10} className="text-emerald-600 fill-emerald-50 inline" />
                      )}
                    </span>
                  )}
                  
                  {/* Text bubble */}
                  <div className={`px-4 py-2.5 rounded-2xl text-xs font-medium shadow-2xs leading-relaxed ${
                    isMe 
                      ? 'bg-gradient-to-r from-brand-blue to-brand-blue-dark text-white rounded-br-none' 
                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                  }`}>
                    {msg.text}
                  </div>
                  
                  {/* Timestamp below bubble */}
                  <span className="text-[7px] text-slate-400 mt-1 font-semibold px-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={groupChatEndRef} />
        </div>

        {/* Send message form */}
        <footer className="bg-white border-t border-slate-100 p-4 sticky bottom-0 z-10">
          <form onSubmit={handleSendGroupMsg} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Text in group channel..."
              value={inputGText}
              onChange={(e) => setInputGText(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-150 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-brand-blue focus:bg-white transition"
              required
            />
            <button
              type="submit"
              className="p-3 bg-brand-blue hover:bg-brand-blue-dark text-white rounded-2xl transition shadow-md shadow-brand-blue/15"
            >
              <Send size={14} />
            </button>
          </form>
        </footer>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header section with Create button */}
      <div className="flex justify-between items-center px-1">
        <div>
          <h4 className="font-extrabold text-slate-800 text-sm">Discover Campus Channels</h4>
          <p className="text-[10px] text-slate-400">Join direct topic chats with verified students.</p>
        </div>

        {isVerified ? (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1 bg-brand-blue hover:bg-brand-blue-dark text-white px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs"
          >
            <Plus size={14} />
            Create Channel
          </button>
        ) : (
          <span className="text-[9px] text-amber-600 bg-amber-50 px-2 py-1 rounded-md font-bold" title="Must be verified to create channels">
            🔒 Verification Required
          </span>
        )}
      </div>

      {notif && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs font-bold animate-fade-in shadow-sm">
          {notif}
        </div>
      )}

      {/* Group Listings Grids */}
      {loading ? (
        <div className="text-center py-8 text-slate-400 text-xs">Searching campus channels...</div>
      ) : groups.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 text-center text-slate-400 text-xs">
          💬 No campus channels have been registered yet.
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((g) => (
            <div 
              key={g.group_id} 
              className="bg-card-bg border border-slate-100 rounded-3xl p-4 shadow-2xs flex items-center justify-between gap-4 hover:border-slate-200 transition duration-300"
            >
              <div className="space-y-1 flex-1 min-w-0">
                <span className="text-[8px] font-bold uppercase tracking-wider bg-slate-50 border border-slate-150 rounded-md px-1.5 py-0.5 text-slate-400 inline-block w-fit">
                  {g.type} Group
                </span>
                <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1">
                  <Hash size={14} className="text-slate-400" />
                  {g.name}
                </h4>
                <p className="text-slate-400 text-xs italic truncate">
                  {g.description}
                </p>
                <div className="text-[9px] font-bold text-slate-500 flex items-center gap-1 mt-1">
                  <Users size={12} className="text-slate-400" />
                  Members: {g.members_count}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                {g.is_member ? (
                  <>
                    <button
                      onClick={() => setActiveGroup(g)}
                      className="bg-brand-blue hover:bg-brand-blue-dark text-white font-bold px-4 py-2 rounded-2xl text-xs transition shadow-xs flex items-center justify-center gap-1"
                    >
                      <MessageSquare size={12} />
                      Open Chat
                    </button>
                    <button
                      onClick={() => handleLeave(g.group_id)}
                      className="text-[9px] font-extrabold text-slate-400 hover:text-rose-600 transition text-center"
                    >
                      Leave Group
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleJoin(g.group_id)}
                    className="bg-brand-blue-light hover:bg-brand-blue/10 text-brand-blue font-bold px-4 py-2 rounded-2xl text-xs border border-brand-blue/10 transition"
                  >
                    Join Channel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Group Creator Slide-Up Drawer Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5">
                🏢 Create Campus Channel
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X size={16} />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Channel Name*</label>
                <input
                  type="text"
                  placeholder="e.g. Graphic Era BCA Seniors 💻"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Channel Description*</label>
                <input
                  type="text"
                  placeholder="e.g. BCA department students general sync group."
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Group Category</label>
                <select
                  value={groupType}
                  onChange={(e) => setGroupType(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                >
                  <option value="general">General Campus Club</option>
                  <option value="course">Course / Department Channel</option>
                  <option value="hostel">Hostel / Staying Community</option>
                  <option value="commute">Commute Matching Community</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-brand-blue hover:bg-brand-blue-dark text-white font-bold py-3.5 rounded-2xl transition duration-300 shadow-md shadow-brand-blue/15 text-xs"
              >
                Launch Channel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
