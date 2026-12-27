import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, MapPin, Navigation, Clock, ShieldCheck, MessageSquare, X, Info } from 'lucide-react';

export default function Travel() {
  const { currentUser, apiBaseUrl, setActiveDirectChat } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Filter States
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');

  // Form States
  const [formPickup, setFormPickup] = useState('');
  const [formDest, setFormDest] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formSeats, setFormSeats] = useState(1);
  const [formVehicle, setFormVehicle] = useState('');
  const [formError, setFormError] = useState('');
  const [notif, setNotif] = useState('');

  const fetchTravel = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (pickup) queryParams.append('pickup', pickup);
      if (destination) queryParams.append('destination', destination);

      const res = await fetch(`${apiBaseUrl}/travel?${queryParams.toString()}`);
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
    fetchTravel();
  }, [pickup, destination]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formPickup || !formDest || !formTime || !formSeats) {
      setFormError('Please fill out all required fields');
      return;
    }
    
    const pickupClean = formPickup.trim();
    if (pickupClean.length < 2 || pickupClean.length > 50) {
      setFormError('🔒 Pickup starting point must be between 2 and 50 characters.');
      return;
    }

    const destClean = formDest.trim();
    if (destClean.length < 2 || destClean.length > 50) {
      setFormError('🔒 Destination endpoint must be between 2 and 50 characters.');
      return;
    }

    const seatsVal = parseInt(formSeats);
    if (isNaN(seatsVal) || seatsVal < 1 || seatsVal > 6) {
      setFormError('🔒 Available seats must be a number between 1 and 6.');
      return;
    }

    const timeClean = formTime.trim();
    if (timeClean.length < 2 || timeClean.length > 30) {
      setFormError('🔒 Commute time must be between 2 and 30 characters.');
      return;
    }

    setFormError('');

    try {
      const res = await fetch(`${apiBaseUrl}/travel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickup_area: formPickup,
          destination: formDest,
          time: formTime,
          available_seats: formSeats,
          vehicle_type: formVehicle || 'Not specified'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post travel details');

      setNotif('Travel listing posted successfully!');
      setShowForm(false);
      // Reset form
      setFormPickup('');
      setFormDest('');
      setFormTime('');
      setFormSeats(1);
      setFormVehicle('');
      fetchTravel();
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

  const isVerified = currentUser && currentUser.verification_status === 'verified';

  return (
    <div className="space-y-6 relative pb-24">
      {/* Header & Subtitle */}
      <div className="flex justify-between items-center px-1">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Travel Buddy</h2>
          <p className="text-slate-400 text-xs">Share daily commutes with campus mates.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1 bg-brand-blue hover:bg-brand-blue-dark text-white px-4 py-2 rounded-2xl text-xs font-bold transition shadow-md shadow-brand-blue/15"
        >
          <Plus size={16} />
          Create Commute
        </button>
      </div>

      {notif && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs font-bold animate-fade-in">
          {notif}
        </div>
      )}

      {/* Safety Notice */}
      <div className="bg-sky-50 border border-sky-100 p-4 rounded-3xl text-xs text-sky-800 space-y-2 flex items-start gap-3">
        <div className="p-1.5 bg-sky-100 rounded-xl text-sky-600 mt-0.5">
          <Info size={16} />
        </div>
        <div className="space-y-0.5">
          <span className="font-bold">Important Commute Positioning</span>
          <p className="text-slate-500 leading-relaxed text-[11px]">
            BuddyConnect is <strong>not</strong> a ride-booking or payment service. We only match route preferences. Meet and verify student identity cards in person before starting your journey.
          </p>
        </div>
      </div>

      {/* Route Filters */}
      <div className="bg-card-bg border border-slate-100 p-4 rounded-3xl shadow-xs space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 border-b border-slate-50 pb-2">
          <Navigation size={14} className="text-brand-blue rotate-45" />
          Filter Commute Routes
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pickup Area</label>
            <input
              type="text"
              placeholder="e.g. Prem Nagar"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2 focus:outline-none focus:border-brand-blue"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Destination</label>
            <input
              type="text"
              placeholder="e.g. College Main Gate"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2 focus:outline-none focus:border-brand-blue"
            />
          </div>
        </div>
      </div>

      {/* Travel Post Feed */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Matching route preferences...</div>
      ) : posts.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 text-center text-slate-400 text-xs">
          🚗 No route matches found. Be the first to list your daily route so peers can connect!
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(({ post, author }) => (
            <div key={post.post_id} className="bg-card-bg border border-slate-100 rounded-3xl p-5 shadow-xs relative overflow-hidden space-y-4">
              {/* Profile header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center font-bold text-sm">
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
                <div className="bg-sky-50 text-sky-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {post.available_seats} Seat{post.available_seats > 1 ? 's' : ''} left
                </div>
              </div>

              {/* PREMIUM VISUAL TIMELINE PROGRESS TRACK */}
              <div className="space-y-1.5 py-1 border-y border-slate-50/60 my-2">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Commute Track</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-xl truncate max-w-[125px]">
                    {post.pickup_area}
                  </span>
                  
                  <div className="flex-1 flex items-center relative py-2">
                    <div className="w-full h-1 bg-brand-blue/10 rounded-full"></div>
                    <div className="absolute left-[35%] w-2.5 h-2.5 bg-brand-blue rounded-full border border-white animate-pulse"></div>
                    <div className="absolute right-0 w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
                  </div>
                  
                  <span className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-xl truncate max-w-[125px]">
                    {post.destination}
                  </span>
                </div>
              </div>

              {/* Vehicle & Time Details */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50/50 p-3 rounded-2xl border border-slate-50">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-slate-400" />
                  <div>
                    <span className="text-[9px] text-slate-400 block font-semibold uppercase">Commute Time</span>
                    <span className="font-bold text-slate-700">{post.time}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block font-semibold uppercase">Vehicle Type</span>
                  <span className="font-bold text-slate-700 truncate block">{post.vehicle_type}</span>
                </div>
              </div>

              {/* Direct message swap button */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    if (!isVerified) {
                      alert("Verification Required: You must be a verified college student to text travel buddies.");
                      return;
                    }
                    handleOpenDirectChat(author);
                  }}
                  className={`w-full font-bold py-2.5 rounded-2xl text-xs transition duration-300 flex items-center justify-center gap-1.5 ${
                    isVerified
                      ? 'bg-sky-50 hover:bg-sky-600 text-sky-700 hover:text-white border border-sky-100 shadow-2xs'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/50'
                  }`}
                >
                  {isVerified ? (
                    <>
                      <MessageSquare size={14} />
                      Text Commute Buddy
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
          ))}
        </div>
      )}

      {/* Post Commute Slide-Up Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
                🚀 List Your Commute Route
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
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pickup Area (Starting Point)*</label>
                <input
                  type="text"
                  placeholder="e.g. Prem Nagar Crossing"
                  value={formPickup}
                  onChange={(e) => setFormPickup(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Destination (End Point)*</label>
                <input
                  type="text"
                  placeholder="e.g. Graphic Era Campus Main Gate"
                  value={formDest}
                  onChange={(e) => setFormDest(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Departure Time*</label>
                  <input
                    type="text"
                    placeholder="e.g. 08:30 AM"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Seats Available*</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={formSeats}
                    onChange={(e) => setFormSeats(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Vehicle Type (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Activa, Swift, Royal Enfield"
                  value={formVehicle}
                  onChange={(e) => setFormVehicle(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-150 rounded-2xl px-3.5 py-3 focus:outline-none focus:border-brand-blue"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-blue hover:bg-brand-blue-dark text-white font-bold py-3.5 rounded-2xl transition duration-300 shadow-md shadow-brand-blue/15 text-xs"
              >
                Publish Commute Route
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
