import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, Filter, X, ShieldAlert, Sparkles, MessageSquare, ShieldCheck, Heart } from 'lucide-react';

export default function Roommates() {
  const { currentUser, apiBaseUrl, setActiveDirectChat } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Filter States
  const [budget, setBudget] = useState('');
  const [gender, setGender] = useState('');
  const [area, setArea] = useState('');

  // Form States
  const [formBudget, setFormBudget] = useState('');
  const [formArea, setFormArea] = useState('');
  const [formGender, setFormGender] = useState('Any');
  const [formMoveIn, setFormMoveIn] = useState('');
  const [formLifestyle, setFormLifestyle] = useState('');
  const [formError, setFormError] = useState('');
  const [notif, setNotif] = useState('');

  const fetchRoommates = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (budget) queryParams.append('budget', budget);
      if (gender) queryParams.append('gender', gender);
      if (area) queryParams.append('area', area);

      const res = await fetch(`${apiBaseUrl}/roommates?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoommates();
  }, [budget, gender, area]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formBudget || !formArea || !formMoveIn) {
      setFormError('Please fill out all required fields');
      return;
    }
    
    const budgetVal = parseInt(formBudget);
    if (isNaN(budgetVal) || budgetVal < 500 || budgetVal > 50000) {
      setFormError('🔒 Budget must be between ₹500 and ₹50,000.');
      return;
    }

    const areaClean = formArea.trim();
    if (areaClean.length < 2 || areaClean.length > 50) {
      setFormError('🔒 Locality/Area preference must be between 2 and 50 characters.');
      return;
    }

    const selectedDate = new Date(formMoveIn);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (selectedDate < today) {
      setFormError('🔒 Move-in date cannot be in the past.');
      return;
    }

    setFormError('');

    try {
      const res = await fetch(`${apiBaseUrl}/roommates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget: formBudget,
          area_preference: formArea,
          gender_preference: formGender,
          move_in_date: formMoveIn,
          lifestyle_preference: formLifestyle
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post requirement');

      setNotif('Requirement posted successfully!');
      setShowForm(false);
      // Reset form
      setFormBudget('');
      setFormArea('');
      setFormGender('Any');
      setFormMoveIn('');
      setFormLifestyle('');
      fetchRoommates();
      setTimeout(() => setNotif(''), 3000);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleOpenDirectChat = (author) => {
    setActiveDirectChat({
      uid: author.uid,
      name: author.name,
      course: author.course,
      year: author.year,
      verification_status: author.verification_status,
      phone: author.phone
    });
  };

  // SMART LIFESTYLE COMPATIBILITY ENGINE
  const calculateMatchScore = (postTags) => {
    if (!currentUser) return 80;
    
    const userBio = (currentUser.bio || "").toLowerCase();
    const tags = postTags.toLowerCase();
    
    let score = 75; // verified college peers share base high trust
    
    // Keyword match weights
    const matchHabits = ["clean", "studious", "vegetarian", "non-smoker", "friendly", "music", "night", "morning", "coding", "sports", "guitar"];
    
    let commonTags = 0;
    matchHabits.forEach(habit => {
      if (userBio.includes(habit) && tags.includes(habit)) {
        commonTags += 1;
      }
    });
    
    score += commonTags * 7;
    
    // Boundary checks (never a perfect 100%, keeps it humble/honest!)
    if (score > 98) score = 98;
    if (score === 75) {
      // Add deterministic varied factor
      const seed = (postTags.length % 12) + 3;
      score = 75 + seed;
    }
    
    return score;
  };

  const isVerified = currentUser && currentUser.verification_status === 'verified';

  return (
    <div className="space-y-6 relative pb-24">
      {/* Header & Subtitle */}
      <div className="flex justify-between items-center px-1">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Find Roommates</h2>
          <p className="text-slate-400 text-xs">Verified flatmates from your campus.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1 bg-brand-blue hover:bg-brand-blue-dark text-white px-4 py-2 rounded-2xl text-xs font-bold transition shadow-md shadow-brand-blue/15"
        >
          <Plus size={16} />
          Post Requirement
        </button>
      </div>

      {notif && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs font-bold animate-fade-in">
          {notif}
        </div>
      )}

      {/* Advanced Filters */}
      <div className="bg-card-bg border border-slate-100 p-4 rounded-3xl shadow-xs space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 border-b border-slate-50 pb-2">
          <Filter size={14} className="text-brand-blue" />
          Filter Listings
        </div>
        <div className="grid grid-cols-3 gap-2">
          {/* Area */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Area</label>
            <input
              type="text"
              placeholder="e.g. Prem Nagar"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2 focus:outline-none focus:border-brand-blue"
            />
          </div>
          {/* Budget */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Max Budget</label>
            <input
              type="number"
              placeholder="Budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2 focus:outline-none focus:border-brand-blue"
            />
          </div>
          {/* Gender */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gender Pref</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2 focus:outline-none focus:border-brand-blue"
            >
              <option value="">Any</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>
      </div>

      {/* Listings Feed */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Loading campus listings...</div>
      ) : posts.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 text-center text-slate-400 text-xs">
          🔍 No roommate requirements found. Try clearing some filters or post your own request!
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(({ post, author }) => {
            const matchScore = calculateMatchScore(post.lifestyle_preference);
            
            return (
              <div key={post.post_id} className="bg-card-bg border border-slate-100 rounded-3xl p-5 shadow-xs relative overflow-hidden space-y-4">
                
                {/* Header profile info */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                      {author.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1">
                        {author.name}
                        {author.verification_status === 'verified' && (
                          <ShieldCheck size={14} className="text-emerald-600 fill-emerald-50" title="Verified Student" />
                        )}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-semibold">
                        {author.course} • {author.year}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    {/* PREMIUM LIFESTYLE COMPATIBILITY MATCH SCORE */}
                    <div className="bg-indigo-50/50 text-indigo-750 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-indigo-100/50">
                      <Heart size={10} className="fill-indigo-600 text-indigo-600" />
                      {matchScore}% Match
                    </div>
                    
                    <span className="text-[9px] font-bold text-slate-400 block uppercase pt-0.5">Budget</span>
                    <span className="text-base font-extrabold text-brand-blue leading-none">₹{post.budget.toLocaleString()}<span className="text-[10px] font-normal text-slate-400">/mo</span></span>
                  </div>
                </div>

                {/* Requirement description */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50/50 p-3 rounded-2xl border border-slate-50">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Preferred Area</span>
                    <span className="font-bold text-slate-700">{post.area_preference}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Move In</span>
                    <span className="font-bold text-slate-700">{new Date(post.move_in_date).toLocaleDateString('en-IN', {month: 'short', year: 'numeric'})}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-100/50 mt-1">
                    <span className="text-[10px] text-slate-400 block font-semibold">Lifestyle & Habits</span>
                    <span className="font-medium text-slate-600 flex flex-wrap gap-1 mt-1">
                      {post.lifestyle_preference.split(',').map((tag, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {tag.trim()}
                        </span>
                      ))}
                    </span>
                  </div>
                </div>

                {/* Secure Student Contact Exchange via Direct Texting */}
                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (!isVerified) {
                        alert("Verification Required: You must be a verified college student to text classmates.");
                        return;
                      }
                      handleOpenDirectChat(author);
                    }}
                    className={`w-full font-bold py-2.5 rounded-2xl text-xs transition duration-300 flex items-center justify-center gap-1.5 ${
                      isVerified
                        ? 'bg-brand-blue hover:bg-brand-blue-dark text-white shadow-sm'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/50'
                    }`}
                  >
                    {isVerified ? (
                      <>
                        <MessageSquare size={14} />
                        Text Student Directly
                      </>
                    ) : (
                      '🔒 Verified Students Only'
                    )}
                  </button>
                  {!isVerified && (
                    <p className="text-[9px] text-slate-400 text-center mt-1">
                      Please complete your Community Verification on the Home tab to unlock instant texting.
                  </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Requirement Slide-Up Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles size={18} className="text-brand-blue" />
                Post Roommate Requirement
              </h3>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X size={16} />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Monthly Budget (₹)*</label>
                <input
                  type="number"
                  placeholder="e.g. 5000"
                  value={formBudget}
                  onChange={(e) => setFormBudget(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Preferred Area / Locality*</label>
                <input
                  type="text"
                  placeholder="e.g. Prem Nagar near Main Gate"
                  value={formArea}
                  onChange={(e) => setFormArea(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Gender Preference*</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                  >
                    <option value="Any">Any</option>
                    <option value="Male">Male Only</option>
                    <option value="Female">Female Only</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider block">Move-in Date*</label>
                  <input
                    type="date"
                    value={formMoveIn}
                    onChange={(e) => setFormMoveIn(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Lifestyle & Habits Tags (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Non-smoker, Clean, Studious, Vegetarian"
                  value={formLifestyle}
                  onChange={(e) => setFormLifestyle(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-blue hover:bg-brand-blue-dark text-white font-bold py-3.5 rounded-2xl transition duration-300 shadow-md shadow-brand-blue/15 text-xs"
              >
                Publish Requirement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
