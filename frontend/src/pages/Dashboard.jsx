import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import CampusGroups from './CampusGroups';
import { Shield, ShieldAlert, ShieldCheck, Check, Users, MapPin, Building, Sparkles } from 'lucide-react';

export default function Dashboard({ setActiveTab }) {
  const { currentUser, apiBaseUrl, requestVerification, fetchAuthStatus } = useApp();
  const [activeSegment, setActiveSegment] = useState('overview'); // 'overview' or 'groups'
  const [pendingReqs, setPendingReqs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notif, setNotif] = useState(null);

  const fetchPendingVerifications = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`${apiBaseUrl}/verification/pending`);
      if (res.ok) {
        const data = await res.json();
        setPendingReqs(data.pending || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPendingVerifications();
  }, [currentUser]);

  const handleRequestVerification = async () => {
    setLoading(true);
    const res = await requestVerification();
    setLoading(false);
    if (res.success) {
      setNotif({ type: 'success', msg: 'Verification request submitted successfully!' });
    } else {
      setNotif({ type: 'error', msg: res.error });
    }
    setTimeout(() => setNotif(null), 4000);
  };

  const handleApprove = async (requestId) => {
    try {
      const res = await fetch(`${apiBaseUrl}/verification/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: requestId, action: 'approve' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setNotif({ type: 'success', msg: `Approved! ${data.user.name} is one step closer to verification.` });
      fetchPendingVerifications();
      fetchAuthStatus();
    } catch (err) {
      setNotif({ type: 'error', msg: err.message });
    }
    setTimeout(() => setNotif(null), 4000);
  };

  if (!currentUser) return null;

  const isVerified = currentUser.verification_status === 'verified';
  const isPending = currentUser.verification_status === 'pending';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-blue to-brand-blue-dark rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-6 translate-y-6">
          <Shield size={200} />
        </div>
        <div className="relative z-10 space-y-2">
          <span className="bg-white/20 text-xs px-3 py-1 rounded-full backdrop-blur-md font-semibold tracking-wider uppercase">
            {currentUser.college}
          </span>
          <h1 className="text-3xl font-bold tracking-tight">Hey, {currentUser.name}!</h1>
          <p className="text-blue-100 text-sm max-w-md">
            Welcome to your college-only trusted utility network. Solve roommates, commute and stays securely.
          </p>
        </div>
      </div>

      {/* Segment Switcher - Segmented pill selector */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center border border-slate-200/50 shadow-2xs">
        <button
          onClick={() => setActiveSegment('overview')}
          className={`flex-1 text-xs font-extrabold py-2.5 rounded-xl transition duration-300 ${
            activeSegment === 'overview'
              ? 'bg-white text-brand-blue shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          🔍 Overview & Identity
        </button>
        <button
          onClick={() => setActiveSegment('groups')}
          className={`flex-1 text-xs font-extrabold py-2.5 rounded-xl transition duration-300 flex items-center justify-center gap-1 ${
            activeSegment === 'groups'
              ? 'bg-white text-brand-blue shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          💬 Campus Channels
          <span className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-ping"></span>
        </button>
      </div>

      {notif && (
        <div className={`p-4 rounded-2xl text-sm font-semibold animate-fade-in shadow-md ${
          notif.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {notif.msg}
        </div>
      )}

      {/* Render conditional views depending on segment selection */}
      {activeSegment === 'groups' ? (
        <CampusGroups />
      ) : (
        /* Overview Panel */
        <>
          {/* Trust & Verification Card */}
          <div className="bg-card-bg border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-2xl ${
                isVerified ? 'bg-emerald-50 text-emerald-600' : isPending ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'
              }`}>
                {isVerified ? <ShieldCheck size={28} /> : isPending ? <Shield size={28} /> : <ShieldAlert size={28} />}
              </div>
              <div className="space-y-1 flex-1">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  Verification Status: 
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isVerified ? 'bg-emerald-50 text-emerald-700' : isPending ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {currentUser.verification_status}
                  </span>
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  {isVerified 
                    ? 'Your student profile is active and verified by the campus community. You have full access to unlock student contacts.'
                    : isPending
                      ? 'Your profile is awaiting peer verification. 3 verified students from your college need to confirm they know you.'
                      : 'You are currently unverified. Request community verification so peers can confirm your student identity.'}
                </p>
              </div>
            </div>

            {!isVerified && !isPending && (
              <button
                onClick={handleRequestVerification}
                disabled={loading}
                className="w-full bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold py-3 rounded-2xl transition duration-300 shadow-md shadow-brand-blue/10 disabled:opacity-50 text-sm"
              >
                {loading ? 'Submitting request...' : 'Request Community Verification'}
              </button>
            )}

            {isPending && (
              <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 text-xs text-amber-800 space-y-1">
                <span className="font-bold flex items-center gap-1">
                  💡 Tip: Tell your classmates to verify you!
                </span>
                <p>Tell classmates to open BuddyConnect, go to their home tab, and approve your request. They must be verified same-college students.</p>
              </div>
            )}
          </div>

          {/* Grid Features */}
          <div className="grid grid-cols-3 gap-3">
            <div onClick={() => setActiveTab('roommates')} className="bg-card-bg hover:bg-brand-blue-light transition p-4 rounded-3xl border border-slate-100 text-center cursor-pointer space-y-2 shadow-xs group">
              <div className="mx-auto w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition">
                <Users size={20} />
              </div>
              <span className="block font-bold text-xs text-slate-700">Find Roommate</span>
            </div>
            <div onClick={() => setActiveTab('travel')} className="bg-card-bg hover:bg-brand-blue-light transition p-4 rounded-3xl border border-slate-100 text-center cursor-pointer space-y-2 shadow-xs group">
              <div className="mx-auto w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-110 transition">
                <MapPin size={20} />
              </div>
              <span className="block font-bold text-xs text-slate-700">Campus Commute</span>
            </div>
            <div onClick={() => setActiveTab('pgs')} className="bg-card-bg hover:bg-brand-blue-light transition p-4 rounded-3xl border border-slate-100 text-center cursor-pointer space-y-2 shadow-xs group">
              <div className="mx-auto w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition">
                <Building size={20} />
              </div>
              <span className="block font-bold text-xs text-slate-700">Explore PGs</span>
            </div>
          </div>

          {/* Peer Verification Board */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-1.5 px-1">
              Verify Classmates 
              <span className="bg-brand-blue/10 text-brand-blue text-xs px-2 py-0.5 rounded-full font-bold">
                {pendingReqs.length}
              </span>
            </h3>

            {!isVerified ? (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-6 text-center text-slate-400 text-xs">
                🛡️ Only verified students can confirm other students' identity to maintain maximum trust. Complete your own verification first!
              </div>
            ) : pendingReqs.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-6 text-center text-slate-500 text-xs">
                🎉 All caught up! There are no pending verification requests from {currentUser.college} right now.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingReqs.map((req) => (
                  <div key={req.request_id} className="bg-card-bg border border-slate-100 rounded-3xl p-4 shadow-xs flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {req.target_user.course} • {req.target_user.year}
                      </span>
                      <h4 className="font-bold text-slate-800 text-sm">{req.target_user.name}</h4>
                      <p className="text-slate-400 text-xs italic">
                        "{req.target_user.bio || 'Needs verification!'}"
                      </p>
                      <div className="flex gap-1.5 items-center pt-1 text-[10px] font-semibold text-slate-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-blue animate-pulse"></span>
                        Approvals: {req.approvers_count} of 3
                      </div>
                    </div>

                    <button
                      onClick={() => handleApprove(req.request_id)}
                      disabled={req.already_approved}
                      className={`flex items-center gap-1 px-4 py-2 rounded-2xl text-xs font-bold transition shadow-sm ${
                        req.already_approved
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-brand-blue hover:bg-brand-blue-dark text-white'
                      }`}
                    >
                      <Check size={14} />
                      {req.already_approved ? 'Confirmed' : 'Confirm ID'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
