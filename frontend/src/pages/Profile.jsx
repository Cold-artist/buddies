import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, ShieldCheck, ShieldAlert, Phone, GraduationCap, Building, AlertCircle, ChevronRight, UserPlus, LogOut } from 'lucide-react';

export default function Profile({ onLogout }) {
  const { currentUser, allUsers, switchUser, signupUser } = useApp();
  const [showSignup, setShowSignup] = useState(false);

  // Signup form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [college, setCollege] = useState('Graphic Era University');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('1st Year');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !phone || !course) {
      setError('Please fill out all required fields.');
      return;
    }
    setError('');

    const res = await signupUser({ name, email, password, phone, gender, college, course, year, bio });
    if (res.success) {
      setSuccess('Student profile registered successfully!');
      setName('');
      setEmail('');
      setPassword('');
      setPhone('');
      setCourse('');
      setBio('');
      setGender('Male');
      setShowSignup(false);
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(res.error);
    }
  };

  if (!currentUser) return null;

  const isVerified = currentUser.verification_status === 'verified';

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="px-1 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Student Profile</h2>
          <p className="text-slate-400 text-xs">Verify your campus details and test credentials.</p>
        </div>
        <button
          onClick={() => setShowSignup(!showSignup)}
          className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 px-4 py-2 rounded-2xl text-xs font-bold transition shadow-2xs"
        >
          <UserPlus size={14} />
          {showSignup ? 'Show Profile' : 'Signup Mock User'}
        </button>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs font-bold animate-fade-in">
          {success}
        </div>
      )}

      {showSignup ? (
        /* Signup Mock Form */
        <div className="bg-card-bg border border-slate-100 p-5 rounded-3xl shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">Register New Mock Student</h3>
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-semibold">
              {error}
            </div>
          )}
          <form onSubmit={handleSignup} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Full Name*</label>
              <input
                type="text"
                placeholder="e.g. Amit Mishra"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-100 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">GEU Email*</label>
                <input
                  type="email"
                  placeholder="e.g. amit@geu.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-100 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Password*</label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-100 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number*</label>
                <input
                  type="tel"
                  placeholder="e.g. 9897123456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-100 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Gender*</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-100 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">College*</label>
              <input
                type="text"
                value={college}
                readOnly
                className="w-full text-xs bg-slate-100 border border-slate-150 rounded-2xl px-3.5 py-2.5 text-slate-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-450 uppercase tracking-wider block">Course / Degree*</label>
                <input
                  type="text"
                  placeholder="e.g. BCA, B.Tech CSE"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-450 uppercase tracking-wider block">Academic Year*</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Short Bio</label>
              <input
                type="text"
                placeholder="e.g. Friendly hosteller from Delhi, loves tech talks."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-100 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-brand-blue"
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-brand-blue hover:bg-brand-blue-dark text-white font-bold py-3 rounded-2xl text-xs transition duration-300 shadow-md shadow-brand-blue/15"
            >
              Sign Up (Phone OTP Mock)
            </button>
          </form>
        </div>
      ) : (
        /* Profile Details Card */
        <div className="bg-card-bg border border-slate-100 p-5 rounded-3xl shadow-xs space-y-5">
          <div className="flex items-center gap-4 border-b border-slate-50 pb-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold text-lg">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-1.5">
                {currentUser.name}
                {isVerified && (
                  <ShieldCheck size={18} className="text-emerald-600 fill-emerald-50" />
                )}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50/70 text-amber-700'
                }`}>
                  {currentUser.verification_status} student
                </span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase bg-slate-100 text-slate-650">
                  {currentUser.gender}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3">
              <Building size={16} className="text-slate-400" />
              <div>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase">University</span>
                <span className="font-bold text-slate-700">{currentUser.college}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <GraduationCap size={16} className="text-slate-400" />
              <div>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase">Course & Class</span>
                <span className="font-bold text-slate-700">{currentUser.course} • {currentUser.year}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={16} className="text-slate-400" />
              <div>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase">OTP Phone</span>
                <span className="font-bold text-slate-700">+91 {currentUser.phone}</span>
              </div>
            </div>
          </div>

          {currentUser.bio && (
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-50 text-xs italic text-slate-500">
              "{currentUser.bio}"
            </div>
          )}

          {/* EXIT / LOGOUT BUTTON */}
          <button
            onClick={onLogout}
            className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 font-bold py-3 rounded-2xl text-xs transition duration-300 flex items-center justify-center gap-1.5 shadow-2xs mt-4"
          >
            <LogOut size={14} />
            Sign Out / Exit Profile
          </button>
        </div>
      )}

      {/* Magical Developer Multi-User Switcher widget */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl text-white space-y-4 shadow-xl relative overflow-hidden">
        <div className="absolute right-[-15px] top-[-15px] opacity-5">
          <AlertCircle size={100} />
        </div>
        <div className="space-y-1">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            🛠️ Mock Peer Testing Console
          </h3>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Test the entire **Community Verification System** and **Gender Safety Shield** locally! Swap profiles instantly to verify each other or try direct texting constraints across Male/Female mock accounts.
          </p>
        </div>

        <div className="space-y-2 pt-1">
          {allUsers.map((u) => {
            const isActive = u.uid === currentUser.uid;
            return (
              <div
                key={u.uid}
                onClick={() => {
                  if (!isActive) switchUser(u.uid);
                }}
                className={`flex items-center justify-between p-2.5 rounded-2xl cursor-pointer border transition text-xs ${
                  isActive
                    ? 'bg-brand-blue/20 border-brand-blue text-brand-blue-accent'
                    : 'bg-slate-800/50 border-slate-850 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <div>
                  <div className="font-bold flex items-center gap-1.5">
                    {u.name}
                    <span className="text-[8px] bg-slate-800 px-1 py-0.5 rounded-md font-normal text-slate-400">{u.gender}</span>
                    {u.verification_status === 'verified' && (
                      <span className="text-[8px] bg-emerald-950 border border-emerald-800 text-emerald-400 font-extrabold px-1 rounded-full">VERIFIED</span>
                    )}
                    {u.verification_status === 'pending' && (
                      <span className="text-[8px] bg-amber-950 border border-amber-800 text-amber-400 font-extrabold px-1 rounded-full">PENDING</span>
                    )}
                  </div>
                  <span className="text-[9px] text-slate-400 font-semibold">{u.course} • {u.year}</span>
                </div>
                {isActive ? (
                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-blue-accent bg-brand-blue/10 px-2.5 py-0.5 rounded-full border border-brand-blue/20">Active</span>
                ) : (
                  <ChevronRight size={14} className="text-slate-500" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
