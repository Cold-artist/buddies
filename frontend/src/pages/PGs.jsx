import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Building, MapPin, Wifi, Utensils, Shirt, Star, ShieldAlert, Award, MessageSquare, Send } from 'lucide-react';

export default function PGs() {
  const { currentUser, apiBaseUrl } = useApp();
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activePgReviews, setActivePgReviews] = useState(null); // pg_id to show reviews drawer

  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [notif, setNotif] = useState('');

  const fetchPgs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/pgs`);
      if (res.ok) {
        const data = await res.json();
        setPgs(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPgs();
  }, []);

  const handleReportOutdated = async (pgId) => {
    try {
      const res = await fetch(`${apiBaseUrl}/pgs/${pgId}/report`, {
        method: 'POST'
      });
      if (res.ok) {
        setNotif('Thank you for flagging! Admin will verify room status soon.');
        fetchPgs();
        setTimeout(() => setNotif(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReview = async (e, pgId) => {
    e.preventDefault();
    if (!comment) {
      setFormError('Please enter a review comment.');
      return;
    }
    
    const commentClean = comment.trim();
    if (!commentClean || commentClean.length > 300) {
      setFormError('🔒 Review comment is limited to 300 characters.');
      return;
    }

    setFormError('');

    try {
      const res = await fetch(`${apiBaseUrl}/pgs/${pgId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit review');

      setNotif('Review submitted successfully!');
      setComment('');
      setRating(5);
      fetchPgs();
      setTimeout(() => {
        setNotif('');
      }, 3000);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const isVerified = currentUser && currentUser.verification_status === 'verified';

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="px-1">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Explore PGs</h2>
        <p className="text-slate-400 text-xs">Top stays near campus rated by students.</p>
      </div>

      {notif && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs font-bold animate-fade-in shadow-sm">
          {notif}
        </div>
      )}

      {/* PG Listings Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Loading accommodations...</div>
      ) : pgs.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 text-center text-slate-400 text-xs">
          🏠 No PG listings found in the system database.
        </div>
      ) : (
        <div className="space-y-6">
          {pgs.map((pg) => {
            const reviews = Array.isArray(pg.reviews) ? pg.reviews : [];
            const photos = Array.isArray(pg.photos) ? pg.photos : [];
            const totalRating = reviews.reduce((acc, rev) => acc + Number(rev.rating || 0), 0);
            const avgRating = reviews.length ? (totalRating / reviews.length).toFixed(1) : 'N/A';

            return (
              <div key={pg.pg_id} className="bg-card-bg border border-slate-100 rounded-3xl overflow-hidden shadow-xs space-y-4 pb-4">
                
                {/* Photo Carousel or Single Image */}
                <div className="h-44 w-full relative bg-slate-100">
                  <img
                    src={photos[0] || ''}
                    alt={pg.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 text-[10px] font-bold text-slate-800">
                    <Star size={12} className="text-amber-500 fill-amber-500" />
                    {avgRating} ({reviews.length} reviews)
                  </div>
                  <div className="absolute bottom-3 right-3 bg-brand-blue text-white px-3 py-1 rounded-full text-[10px] font-bold">
                    {pg.distance_from_college} from College
                  </div>
                </div>

                {/* PG details */}
                <div className="px-5 space-y-3">
                  
                  {/* AUTO-MODERATED WARNING DISCLAIMER FOR STAYS FLAGGED OUTDATED */}
                  {pg.outdated_reports >= 3 && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2.5 rounded-2xl text-[10px] font-bold flex items-center gap-2 mb-2 animate-pulse">
                      <ShieldAlert size={14} className="text-amber-600 flex-shrink-0" />
                      <span>⚠️ Warning: Multiple peers have reported these staying details as outdated. Verify status!</span>
                    </div>
                  )}

                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-slate-800 text-base">{pg.name}</h4>
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md w-fit mt-1">
                        <Award size={12} />
                        Verified: {new Date(pg.last_verified_date).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Est. Rent</span>
                      <span className="text-sm font-extrabold text-brand-blue">₹{pg.approx_rent}<span className="text-[9px] font-normal text-slate-400">/mo</span></span>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="flex gap-2 pt-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1">
                      <Wifi size={12} className="text-slate-400" />
                      WiFi Included
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1">
                      <Utensils size={12} className="text-slate-400" />
                      {pg.food_availability}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1">
                      <Shirt size={12} className="text-slate-400" />
                      Laundry
                    </div>
                  </div>

                  {/* Actions buttons: reviews and report outdated */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-50 mt-2">
                    <button
                      onClick={() => setActivePgReviews(activePgReviews === pg.pg_id ? null : pg.pg_id)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-2 rounded-2xl text-xs border border-slate-100 transition"
                    >
                      <MessageSquare size={14} className="text-slate-400" />
                      Student Reviews ({reviews.length})
                    </button>

                    <button
                      onClick={() => handleReportOutdated(pg.pg_id)}
                      className="flex items-center justify-center gap-1 bg-amber-50/50 hover:bg-amber-100 text-amber-800 font-bold px-3 py-2 rounded-2xl text-xs border border-amber-100 transition"
                      title="Report Outdated Information"
                    >
                      <ShieldAlert size={14} />
                      Flag ({pg.outdated_reports})
                    </button>
                  </div>
                </div>

                {/* Inline Reviews Drawer */}
                {activePgReviews === pg.pg_id && (
                  <div className="bg-slate-50/80 border-t border-slate-100 p-5 space-y-4 animate-fade-in">
                    <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Student Reviews</h5>

                    {/* Reviews List */}
                    <div className="space-y-3">
                      {reviews.map((rev, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-2xl border border-slate-100 space-y-1 shadow-2xs">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-bold text-slate-700">{rev.student_name}</span>
                            <span className="flex items-center gap-0.5 font-extrabold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md">
                              <Star size={10} className="fill-amber-500 text-amber-500" />
                              {rev.rating}
                            </span>
                          </div>
                          <p className="text-slate-600 text-xs">"{rev.comment}"</p>
                        </div>
                      ))}
                    </div>

                    {/* Add Review Form */}
                    {isVerified ? (
                      <form onSubmit={(e) => handleSubmitReview(e, pg.pg_id)} className="space-y-3 pt-2 border-t border-slate-200/40">
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">Write a Review</span>
                        {formError && (
                          <div className="text-[10px] font-bold text-rose-700 bg-rose-50 p-2 rounded-xl">
                            {formError}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <select
                            value={rating}
                            onChange={(e) => setRating(parseInt(e.target.value))}
                            className="bg-white border border-slate-200 text-xs rounded-xl px-2 py-1.5 focus:outline-none"
                          >
                            <option value="5">5 ⭐</option>
                            <option value="4">4 ⭐</option>
                            <option value="3">3 ⭐</option>
                            <option value="2">2 ⭐</option>
                            <option value="1">1 ⭐</option>
                          </select>
                          <div className="flex-1 flex gap-2">
                            <input
                              type="text"
                              placeholder="e.g. WiFi is decent, food average..."
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              className="flex-1 bg-white border border-slate-200 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-brand-blue"
                              required
                            />
                            <button
                              type="submit"
                              className="bg-brand-blue hover:bg-brand-blue-dark text-white p-2 rounded-xl transition"
                            >
                              <Send size={14} />
                            </button>
                          </div>
                        </div>
                      </form>
                    ) : (
                      <p className="text-[10px] text-slate-400 italic text-center pt-2 border-t border-slate-200/40">
                        🔒 Only verified students can submit staying reviews.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
