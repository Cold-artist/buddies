import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, 
  GraduationCap, 
  Building2, 
  AlertCircle, 
  Network, 
  ArrowRight, 
  UserPlus, 
  LogIn, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  ChevronLeft, 
  Sparkles, 
  Eye, 
  EyeOff 
} from 'lucide-react';

export default function Landing({ onLoginSuccess }) {
  const { allUsers, switchUser, signupUser, loginUser } = useApp();
  const [activePanel, setActivePanel] = useState('welcome'); // 'welcome', 'login', or 'signup'
  
  // Login Form States
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Signup Form States
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupGender, setSignupGender] = useState('Male');
  const [signupCourse, setSignupCourse] = useState('');
  const [signupYear, setSignupYear] = useState('1st Year');
  const [signupBio, setSignupBio] = useState('');

  // Touched states for inline validations
  const [signupNameTouched, setSignupNameTouched] = useState(false);
  const [signupEmailTouched, setSignupEmailTouched] = useState(false);
  const [signupPasswordTouched, setSignupPasswordTouched] = useState(false);
  const [signupPhoneTouched, setSignupPhoneTouched] = useState(false);
  const [signupCourseTouched, setSignupCourseTouched] = useState(false);

  // Real-time validations
  const isNameValid = /^[A-Za-z\s]{2,50}$/.test(signupName.trim());
  const isEmailValid = /^[a-zA-Z0-9_.+-]+@(geu\.edu|gehu\.ac\.in)$/.test(signupEmail.trim().toLowerCase());
  const isPhoneValid = /^[6-9]\d{9}$/.test(signupPhone.trim());
  const isPasswordValid = signupPassword.length >= 6 && /[a-zA-Z]/.test(signupPassword) && /\d/.test(signupPassword);
  const isCourseValid = signupCourse.trim().length >= 2;

  // Strict overall validation to enable submit button
  const isSignupFormValid = isNameValid && isEmailValid && isPhoneValid && isPasswordValid && isCourseValid;

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      setError('Please fill in both email and password.');
      return;
    }
    setError('');
    setLoading(true);

    const res = await loginUser(emailInput.trim(), passwordInput);
    setLoading(false);
    
    if (res.success) {
      setSuccess('Logged in successfully! Re-directing...');
      setTimeout(() => {
        onLoginSuccess();
      }, 1000);
    } else {
      setError(res.error || 'Invalid credentials.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!signupName || !signupEmail || !signupPassword || !signupPhone || !signupCourse) {
      setError('Please fill out all required fields.');
      return;
    }
    setError('');
    setLoading(true);
    
    const res = await signupUser({
      name: signupName,
      email: signupEmail.trim(),
      password: signupPassword,
      phone: signupPhone.trim(),
      gender: signupGender,
      college: 'Graphic Era University',
      course: signupCourse,
      year: signupYear,
      bio: signupBio
    });
    
    setLoading(false);
    if (res.success) {
      setSuccess('Profile registered successfully! Welcome aboard...');
      setTimeout(() => {
        onLoginSuccess();
      }, 1200);
    } else {
      setError(res.error || 'Failed to complete registration.');
    }
  };

  // Helper to instantly load quick testing demo credentials
  const handleAutoFillDemo = (user) => {
    if (!user) return;
    const nameStr = user.name || 'Student';
    setEmailInput(user.email || `${nameStr.toLowerCase().replace(/\s+/g, '')}@geu.edu`);
    setPasswordInput('password123'); // seed default password
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center antialiased p-0 md:p-4">
      {/* PWA Smartphone device mockup frame wrapper - High-Fidelity Light/Chrome theme */}
      <div 
        className="w-full max-w-md min-h-screen md:min-h-[850px] md:h-[92vh] md:rounded-[48px] bg-slate-100 shadow-2xl flex flex-col relative overflow-hidden bg-cover bg-center border border-slate-200 md:scale-95 lg:scale-100 transition-all duration-300"
        style={{
          backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.55)), url('/themed_landing_bg.png')`
        }}
      >
        {/* Soft Welcoming Ambient Pastel Lighting Orbs */}
        <div className="absolute top-[-50px] left-[-50px] w-72 h-72 rounded-full bg-blue-400/20 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-[-50px] right-[-50px] w-80 h-80 rounded-full bg-amber-400/15 blur-3xl pointer-events-none"></div>

        {/* Scrollable Container covering the device body */}
        <div className="flex-grow flex flex-col justify-between p-6 z-10 overflow-y-auto max-h-full">
          
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center space-y-2 mt-6">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-3xl shadow-lg shadow-blue-500/25 rotate-12 flex items-center justify-center animate-bounce">
              <Network size={24} className="rotate-33" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">BuddyConnect</h1>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                Graphic Era P2P Student Network
              </p>
            </div>
          </div>

          {/* Core Dynamic Content Panel */}
          <div className="my-auto py-6">
            
            {/* ALERT BOXES */}
            {error && (
              <div className="mb-4 bg-rose-50 border border-rose-200 p-3 rounded-2xl text-rose-800 text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
                <AlertCircle size={15} className="text-rose-600 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 p-3 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
                <ShieldCheck size={15} className="text-emerald-600 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* PANEL 1: WELCOME SCREEN (Super clean, warm, features depicted solely in background) */}
            {activePanel === 'welcome' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Welcoming pitch card - Clean, light glassmorphism style */}
                <div className="bg-white/95 backdrop-blur-xl border border-white/80 rounded-[32px] p-6 text-center space-y-4 shadow-xl shadow-slate-100/50">
                  <span className="inline-flex items-center gap-1 bg-blue-550/10 text-blue-700 border border-blue-100 text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                    <Sparkles size={8} className="text-blue-500" /> Welcome to BuddyConnect
                  </span>
                  
                  <div className="space-y-2">
                    <h2 className="text-base font-extrabold text-slate-800">Your Ultimate College Circle</h2>
                    <p className="text-[11.5px] text-slate-600 leading-relaxed font-medium">
                      Join a secure, friendly campus neighborhood built exclusively for Graphic Era students. Match commutes with classmates, discover compatible roommates, share hostels/PG stays, and belong to a trusted peer community.
                    </p>
                  </div>
                </div>

                {/* BOTTOM CALLS TO ACTION (Very Professional buttons) */}
                <div className="space-y-3 pt-6 border-t border-slate-200/50">
                  <button
                    onClick={() => setActivePanel('login')}
                    className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-extrabold py-3.5 rounded-2xl transition duration-300 shadow-md shadow-blue-500/10 text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn size={15} />
                    Sign In to Account
                  </button>

                  <button
                    onClick={() => setActivePanel('signup')}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-extrabold py-3.5 rounded-2xl transition duration-300 shadow-xs text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserPlus size={15} />
                    Create New Student Profile
                  </button>
                </div>
              </div>
            )}

            {/* PANEL 2: LOGIN / SIGN IN CARD */}
            {activePanel === 'login' && (
              <div className="bg-white/95 backdrop-blur-xl border border-white/80 rounded-[32px] p-5 shadow-xl space-y-5 animate-slide-up">
                
                {/* Back Link */}
                <button 
                  onClick={() => {
                    setActivePanel('welcome');
                    setError('');
                  }}
                  className="flex items-center gap-1.5 text-xs font-extrabold text-slate-500 hover:text-slate-800 transition"
                >
                  <ChevronLeft size={16} /> Back
                </button>

                <div className="space-y-1">
                  <h2 className="text-xl font-extrabold text-slate-800">Sign In</h2>
                  <p className="text-[11px] text-slate-550">Enter your student credentials to enter the network.</p>
                </div>

                {/* Quick Auto-fill Demo student pills (DELIGHTFUL FOR DEV/TESTING!) */}
                {allUsers && allUsers.length > 0 && (
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl space-y-2">
                    <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-wider block">⚡ Quick Auto-Fill test accounts</span>
                    <div className="flex flex-wrap gap-1.5">
                      {allUsers.slice(0, 4).map(u => {
                        const nameParts = (u.name || 'Student').split(' ');
                        const firstName = nameParts[0] || 'Student';
                        const genderChar = (u.gender || 'M').charAt(0);
                        return (
                          <button
                            key={u.uid}
                            type="button"
                            onClick={() => handleAutoFillDemo(u)}
                            className="bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-[9px] text-slate-650 font-bold px-2 py-1 rounded-xl transition"
                          >
                            {firstName} ({genderChar})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-505 uppercase tracking-widest block">University Email Address</label>
                    <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-3.5 py-3 focus-within:border-blue-600 transition">
                      <Mail size={14} className="text-slate-400 mr-2" />
                      <input
                        type="email"
                        placeholder="e.g. aarav@geu.edu"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="flex-grow text-xs text-slate-800 bg-transparent border-none outline-none focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-505 uppercase tracking-widest block">Password</label>
                    <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-3.5 py-3 focus-within:border-blue-600 transition">
                      <Lock size={14} className="text-slate-400 mr-2" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••••••"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="flex-grow text-xs text-slate-800 bg-transparent border-none outline-none focus:outline-none"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-slate-400 hover:text-slate-600 transition"
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-750 text-white font-extrabold py-3.5 rounded-2xl transition duration-300 shadow-md shadow-blue-500/10 text-xs flex items-center justify-center gap-2 cursor-pointer mt-6"
                  >
                    {loading ? 'Authenticating...' : 'Sign In & Enter'}
                    <ArrowRight size={14} />
                  </button>
                </form>
              </div>
            )}

            {/* PANEL 3: SIGN UP CARD */}
            {activePanel === 'signup' && (
              <div className="bg-white/95 backdrop-blur-xl border border-white/80 rounded-[32px] p-5 shadow-xl space-y-4 animate-slide-up">
                
                {/* Back Link */}
                <button 
                  onClick={() => {
                    setActivePanel('welcome');
                    setError('');
                  }}
                  className="flex items-center gap-1.5 text-xs font-extrabold text-slate-500 hover:text-slate-800 transition"
                >
                  <ChevronLeft size={16} /> Back
                </button>

                <div className="space-y-1">
                  <h2 className="text-xl font-extrabold text-slate-800">Register Profile</h2>
                  <p className="text-[11px] text-slate-550">Create your peer credentials to get started.</p>
                </div>

                <form onSubmit={handleSignupSubmit} className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-500 uppercase block">Full Name*</label>
                    <div className={`flex items-center bg-white border rounded-2xl px-3.5 py-2.5 transition ${
                      signupNameTouched
                        ? isNameValid
                          ? 'border-emerald-300 focus-within:border-emerald-500 bg-emerald-50/10'
                          : 'border-rose-300 focus-within:border-rose-500 bg-rose-50/10'
                        : 'border-slate-200 focus-within:border-blue-600'
                    }`}>
                      <User size={13} className="text-slate-400 mr-2" />
                      <input
                        type="text"
                        placeholder="e.g. Rahul Mishra"
                        value={signupName}
                        onChange={(e) => {
                          setSignupName(e.target.value);
                          setSignupNameTouched(true);
                        }}
                        onBlur={() => setSignupNameTouched(true)}
                        className="flex-grow text-xs text-slate-800 bg-transparent border-none outline-none focus:outline-none"
                        required
                      />
                      {signupNameTouched && (
                        <span className="text-[10px] font-bold">
                          {isNameValid ? '🟢' : '❌'}
                        </span>
                      )}
                    </div>
                    {signupNameTouched && !isNameValid && (
                      <span className="text-[9px] text-rose-500 font-semibold block px-1">
                        ⚠️ Name must be 2-50 characters (letters & spaces only).
                      </span>
                    )}
                  </div>

                  {/* Email & Password Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">GEU Email*</label>
                      <div className={`flex items-center bg-white border rounded-2xl px-3 py-2.5 transition ${
                        signupEmailTouched
                          ? isEmailValid
                            ? 'border-emerald-300 focus-within:border-emerald-500 bg-emerald-50/10'
                            : 'border-rose-300 focus-within:border-rose-500 bg-rose-50/10'
                          : 'border-slate-200 focus-within:border-blue-600'
                      }`}>
                        <Mail size={13} className="text-slate-400 mr-1.5" />
                        <input
                          type="email"
                          placeholder="student@geu.edu"
                          value={signupEmail}
                          onChange={(e) => {
                            setSignupEmail(e.target.value);
                            setSignupEmailTouched(true);
                          }}
                          onBlur={() => setSignupEmailTouched(true)}
                          className="flex-grow text-xs text-slate-800 bg-transparent border-none outline-none focus:outline-none"
                          required
                        />
                        {signupEmailTouched && (
                          <span className="text-[9px]">
                            {isEmailValid ? '🟢' : '❌'}
                          </span>
                        )}
                      </div>
                      {signupEmailTouched && !isEmailValid && (
                        <span className="text-[8.5px] text-rose-500 font-semibold block leading-tight px-1">
                          ⚠️ Ends in @geu.edu or @gehu.ac.in
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">Password*</label>
                      <div className={`flex items-center bg-white border rounded-2xl px-3 py-2.5 transition ${
                        signupPasswordTouched
                          ? isPasswordValid
                            ? 'border-emerald-300 focus-within:border-emerald-500 bg-emerald-50/10'
                            : 'border-rose-300 focus-within:border-rose-500 bg-rose-50/10'
                          : 'border-slate-200 focus-within:border-blue-600'
                      }`}>
                        <Lock size={13} className="text-slate-400 mr-1.5" />
                        <input
                          type="password"
                          placeholder="Min 6 chars"
                          value={signupPassword}
                          onChange={(e) => {
                            setSignupPassword(e.target.value);
                            setSignupPasswordTouched(true);
                          }}
                          onBlur={() => setSignupPasswordTouched(true)}
                          className="flex-grow text-xs text-slate-800 bg-transparent border-none outline-none focus:outline-none"
                          required
                        />
                        {signupPasswordTouched && (
                          <span className="text-[9px]">
                            {isPasswordValid ? '🟢' : '❌'}
                          </span>
                        )}
                      </div>
                      {signupPasswordTouched && !isPasswordValid && (
                        <span className="text-[8.5px] text-rose-500 font-semibold block leading-tight px-1">
                          ⚠️ Min 6 chars (letters & numbers)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Phone & Gender Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">Phone Number*</label>
                      <div className={`flex items-center bg-white border rounded-2xl px-3 py-2.5 transition ${
                        signupPhoneTouched
                          ? isPhoneValid
                            ? 'border-emerald-300 focus-within:border-emerald-500 bg-emerald-50/10'
                            : 'border-rose-300 focus-within:border-rose-500 bg-rose-50/10'
                          : 'border-slate-200 focus-within:border-blue-600'
                      }`}>
                        <Phone size={13} className="text-slate-400 mr-1.5" />
                        <input
                          type="tel"
                          placeholder="10-digit mobile"
                          maxLength={10}
                          value={signupPhone}
                          onChange={(e) => {
                            setSignupPhone(e.target.value);
                            setSignupPhoneTouched(true);
                          }}
                          onBlur={() => setSignupPhoneTouched(true)}
                          className="flex-grow text-xs text-slate-800 bg-transparent border-none outline-none focus:outline-none"
                          required
                        />
                        {signupPhoneTouched && (
                          <span className="text-[9px]">
                            {isPhoneValid ? '🟢' : '❌'}
                          </span>
                        )}
                      </div>
                      {signupPhoneTouched && !isPhoneValid && (
                        <span className="text-[8.5px] text-rose-500 font-semibold block leading-tight px-1">
                          ⚠️ 10 digits starting with 6-9
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">Gender*</label>
                      <select
                        value={signupGender}
                        onChange={(e) => setSignupGender(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 text-slate-700 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-blue-600"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                  </div>

                  {/* College Read-only */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-500 uppercase block">University Campus</label>
                    <div className="flex items-center bg-slate-50 border border-slate-150 text-slate-500 rounded-2xl px-3.5 py-2.5">
                      <Building2 size={13} className="text-slate-400 mr-2" />
                      <input
                        type="text"
                        value="Graphic Era University"
                        readOnly
                        className="flex-grow text-xs bg-transparent border-none outline-none text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Course & Year */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">Course Degree*</label>
                      <div className={`flex items-center bg-white border rounded-2xl px-3 py-2.5 transition ${
                        signupCourseTouched
                          ? isCourseValid
                            ? 'border-emerald-300 focus-within:border-emerald-500 bg-emerald-50/10'
                            : 'border-rose-300 focus-within:border-rose-500 bg-rose-50/10'
                          : 'border-slate-200 focus-within:border-blue-600'
                      }`}>
                        <GraduationCap size={13} className="text-slate-400 mr-1.5" />
                        <input
                          type="text"
                          placeholder="e.g. B.Tech CSE"
                          value={signupCourse}
                          onChange={(e) => {
                            setSignupCourse(e.target.value);
                            setSignupCourseTouched(true);
                          }}
                          onBlur={() => setSignupCourseTouched(true)}
                          className="flex-grow text-xs text-slate-800 bg-transparent border-none outline-none focus:outline-none"
                          required
                        />
                        {signupCourseTouched && (
                          <span className="text-[9px]">
                            {isCourseValid ? '🟢' : '❌'}
                          </span>
                        )}
                      </div>
                      {signupCourseTouched && !isCourseValid && (
                        <span className="text-[8.5px] text-rose-500 font-semibold block leading-tight px-1">
                          ⚠️ Min 2 characters
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">Academic Year*</label>
                      <select
                        value={signupYear}
                        onChange={(e) => setSignupYear(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 text-slate-700 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-blue-600"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                      </select>
                    </div>
                  </div>

                  {/* Short Bio */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-500 uppercase">
                      <label className="block">Short Bio (lifestyle, habits)</label>
                      <span className={`${signupBio.length >= 150 ? 'text-rose-500' : 'text-slate-400'}`}>
                        {signupBio.length}/150
                      </span>
                    </div>
                    <input
                      type="text"
                      placeholder="e.g. BCA hosteller, non-smoker, loves coding"
                      maxLength={150}
                      value={signupBio}
                      onChange={(e) => setSignupBio(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 text-slate-700 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !isSignupFormValid}
                    className={`w-full font-extrabold py-3.5 rounded-2xl transition duration-300 shadow-md text-xs flex items-center justify-center gap-2 mt-4 ${
                      isSignupFormValid
                        ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-blue-500/10'
                        : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    }`}
                  >
                    {loading ? 'Creating Account...' : 'Complete Registration'}
                  </button>
                </form>
              </div>
            )}

          </div>

          {/* Graphic Era Safety Footnote */}
          <div className="text-center pt-4 border-t border-slate-200/50 pb-2">
            <span className="text-[8.5px] text-slate-500 uppercase tracking-widest font-extrabold flex items-center justify-center gap-1">
              🛡️ End-to-End verified GEU peer network
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
