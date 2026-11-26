import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Car, 
  ShieldCheck, 
  UserCheck, 
  Sparkles, 
  KeyRound, 
  Mail, 
  Lock, 
  CheckCircle2, 
  ArrowRight,
  Phone,
  CreditCard,
  FileCheck,
  UserPlus,
  LogIn,
  AlertCircle,
  Database,
  Info
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, registerUser, isSupabaseConnected } = useApp();

  // Primary Portal Tab: 'customer' or 'admin'
  const [selectedPortal, setSelectedPortal] = useState<'customer' | 'admin'>('customer');

  // Customer sub-mode: 'login' or 'register'
  const [customerMode, setCustomerMode] = useState<'login' | 'register'>('login');

  // Customer Login Form State (empty by default so unregistered users must register)
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPassword, setCustomerPassword] = useState<string>('');
  const [customerError, setCustomerError] = useState<string>('');
  const [isCustomerLoggingIn, setIsCustomerLoggingIn] = useState<boolean>(false);

  // Customer Registration State
  const [regName, setRegName] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPhone, setRegPhone] = useState<string>('+60 ');
  const [regIC, setRegIC] = useState<string>('');
  const [regLicense, setRegLicense] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regConfirmPassword, setRegConfirmPassword] = useState<string>('');
  const [regError, setRegError] = useState<string>('');
  const [isRegistering, setIsRegistering] = useState<boolean>(false);

  // Admin Login Form State
  const [adminEmail, setAdminEmail] = useState<string>('admin.safwan@aerodrive.my');
  const [adminPassword, setAdminPassword] = useState<string>('AeroAdmin#7842');
  const [adminError, setAdminError] = useState<string>('');
  const [isAdminLoggingIn, setIsAdminLoggingIn] = useState<boolean>(false);

  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerError('');
    setIsCustomerLoggingIn(true);
    try {
      const res = await login('customer', customerEmail, customerPassword);
      if (!res.success && res.error) {
        setCustomerError(res.error);
      }
    } finally {
      setIsCustomerLoggingIn(false);
    }
  };

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    // Validation
    if (!regName.trim() || regName.trim().length < 2) {
      setRegError('Please enter your full legal name as per IC/Passport.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setRegError('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match. Please re-enter carefully.');
      return;
    }
    if (!regIC.trim() || regIC.trim().length < 5) {
      setRegError('Please provide a valid Malaysian IC (e.g. 980314-10-6712) or Passport.');
      return;
    }
    if (!regLicense.trim()) {
      setRegError('Please enter your valid JPJ Driving License Number.');
      return;
    }

    setIsRegistering(true);
    try {
      const res = await registerUser({
        name: regName,
        email: regEmail,
        password: regPassword,
        phone: regPhone,
        ic: regIC,
        licenseNumber: regLicense,
      });

      if (!res.success && res.error) {
        setRegError(res.error);
      }
    } finally {
      setIsRegistering(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    setIsAdminLoggingIn(true);
    try {
      const res = await login('admin', adminEmail, adminPassword);
      if (!res.success && res.error) {
        setAdminError(res.error);
      }
    } finally {
      setIsAdminLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950">
      
      {/* Top Banner */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
            <Car className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black tracking-tight text-white">AeroDrive</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-400 font-bold border border-amber-400/30">
                MALAYSIA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium leading-none">
              Premier Car Rental &amp; P2P Host Platform
            </p>
          </div>
        </div>

        {/* Database status and security badge */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
            <Database className={`w-3.5 h-3.5 ${isSupabaseConnected ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span>Supabase: {isSupabaseConnected ? 'Connected' : 'Local Cache'}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 text-slate-400 text-xs font-medium border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">256-Bit SSL Secure Portal</span>
            <span className="sm:hidden">Secure</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-xl">
          
          {/* Intro Heading */}
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Company Fleet &amp; Verified P2P Rentals
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome to AeroDrive
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
              Register a new driver account to start booking, or sign in to your dedicated portal.
            </p>
          </div>

          {/* Portal Switcher Tabs */}
          <div className="bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 flex items-center mb-6 shadow-xl">
            <button
              onClick={() => {
                setSelectedPortal('customer');
                setAdminError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                selectedPortal === 'customer'
                  ? 'bg-slate-800 text-white shadow-md border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserCheck className={`w-4 h-4 ${selectedPortal === 'customer' ? 'text-amber-400' : 'text-slate-400'}`} />
              <span>Customer / Driver Portal</span>
            </button>

            <button
              onClick={() => {
                setSelectedPortal('admin');
                setCustomerError('');
                setRegError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                selectedPortal === 'admin'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Operations Desk</span>
            </button>
          </div>

          {/* PORTAL 1: CUSTOMER PORTAL */}
          {selectedPortal === 'customer' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in">
              
              {/* Prominent Sign In vs Register Tabs */}
              <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
                <button
                  type="button"
                  id="tab-customer-login"
                  onClick={() => {
                    setCustomerMode('login');
                    setCustomerError('');
                    setRegError('');
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    customerMode === 'login'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Existing Driver (Sign In)</span>
                </button>

                <button
                  type="button"
                  id="tab-customer-register"
                  onClick={() => {
                    setCustomerMode('register');
                    setCustomerError('');
                    setRegError('');
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    customerMode === 'register'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register New Account</span>
                </button>
              </div>

              {/* MODE A: CUSTOMER SIGN IN */}
              {customerMode === 'login' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-800/80">
                    <span className="text-xs font-bold text-slate-200">Customer Sign In</span>
                    <button
                      type="button"
                      onClick={() => setCustomerMode('register')}
                      className="text-xs text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2"
                    >
                      New user? Register here
                    </button>
                  </div>

                  {customerError && (
                    <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{customerError}</span>
                    </div>
                  )}

                  <form onSubmit={handleCustomerLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-slate-300">
                          Password
                        </label>
                        <span className="text-[10px] text-slate-400">Demo: password123</span>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          value={customerPassword}
                          onChange={(e) => setCustomerPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isCustomerLoggingIn}
                      className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                    >
                      <span>{isCustomerLoggingIn ? 'Verifying Credentials...' : 'Sign In to Customer Portal'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  {/* 1-Click Demo Login as Customer */}
                  <div className="pt-4 border-t border-slate-800 space-y-2">
                    <span className="block text-[11px] font-medium text-slate-400">
                      Fast Demo Customer Accounts (Pre-configured):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => login('customer', 'ahmad.faiz@example.com', 'password123')}
                        className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-between transition-colors text-left"
                      >
                        <div className="truncate">
                          <span className="block font-bold text-white truncate">Ahmad Faiz</span>
                          <span className="block text-[10px] text-slate-400">ahmad.faiz@example.com</span>
                        </div>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-bold shrink-0 ml-1">1-Click</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => login('customer', 'siti.nur@example.com', 'password123')}
                        className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-between transition-colors text-left"
                      >
                        <div className="truncate">
                          <span className="block font-bold text-white truncate">Siti Nurhaliza</span>
                          <span className="block text-[10px] text-slate-400">siti.nur@example.com</span>
                        </div>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold shrink-0 ml-1">1-Click</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* MODE B: CUSTOMER REGISTRATION */
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-800/80">
                    <div>
                      <span className="text-xs font-bold text-white block">Create New Driver Account</span>
                      <span className="text-[10px] text-slate-400">Free registration • Saved to Supabase database</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCustomerMode('login')}
                      className="text-xs text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2"
                    >
                      Already registered? Sign In
                    </button>
                  </div>

                  {regError && (
                    <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{regError}</span>
                    </div>
                  )}

                  <form onSubmit={handleCustomerRegister} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Full Legal Name (as in IC / Passport) *
                      </label>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g. Nurul Izzah binti Mansor"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="name@email.com"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Mobile Phone Number *
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            placeholder="+60 12-345 6789"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Malaysian IC / Passport *
                        </label>
                        <div className="relative">
                          <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={regIC}
                            onChange={(e) => setRegIC(e.target.value)}
                            placeholder="e.g. 960518-10-5522"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Driving License No. (JPJ) *
                        </label>
                        <div className="relative">
                          <FileCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={regLicense}
                            onChange={(e) => setRegLicense(e.target.value)}
                            placeholder="e.g. D-881923"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Create Password (min 6 chars) *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="password"
                            required
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Confirm Password *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="password"
                            required
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-[11px] text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Registration automatically provisions your user in the Supabase <strong>users</strong> database table.</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isRegistering}
                      className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-3 disabled:opacity-50"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{isRegistering ? 'Registering Account...' : 'Register Driver Account & Enter AeroDrive'}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Platform Features Footer */}
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Browse 100% verified fleet</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Rent out personal car (P2P)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Live chat with admin desk</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>No admin controls clutter</span>
                </div>
              </div>

            </div>
          )}

          {/* PORTAL 2: ADMINISTRATOR PORTAL */}
          {selectedPortal === 'admin' && (
            <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in">
              
              {/* Security Header */}
              <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <span>AeroDrive Fleet Operations Desk</span>
                    <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/30 px-1.5 py-0.2 rounded">
                      Internal Only
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Restricted administrative portal. <strong>Public admin registration is disabled.</strong> Administrative accounts are created directly in the database.
                  </p>
                </div>
              </div>

              {/* Admin Form */}
              <form onSubmit={handleAdminLogin} className="space-y-4">
                {adminError && (
                  <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{adminError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Admin Staff Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin.safwan@aerodrive.my"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Administrative Passcode
                    </label>
                    <span className="text-[10px] text-amber-400">Passcode required</span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isAdminLoggingIn}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{isAdminLoggingIn ? 'Verifying Admin Clearance...' : 'Enter Admin Operations Desk'}</span>
                </button>
              </form>

              {/* Random Pre-seeded Admin Accounts in Database */}
              <div className="pt-4 border-t border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <Database className="w-3.5 h-3.5" />
                    <span>Random Admin Accounts (Seeded in Database):</span>
                  </span>
                  <span className="text-[10px] text-slate-500">1-Click Fast Access</span>
                </div>

                <div className="space-y-1.5">
                  {/* Random Admin 1: Safwan Hakim */}
                  <button
                    type="button"
                    onClick={() => {
                      setAdminEmail('admin.safwan@aerodrive.my');
                      setAdminPassword('AeroAdmin#7842');
                      login('admin', 'admin.safwan@aerodrive.my', 'AeroAdmin#7842');
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-500/30 flex items-center justify-between transition-colors text-left group"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-white group-hover:text-amber-400">Safwan Hakim</span>
                        <span className="text-[9px] bg-amber-500/20 text-amber-300 font-bold px-1.5 py-0.2 rounded">Chief Controller</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">admin.safwan@aerodrive.my • AeroAdmin#7842</p>
                    </div>
                    <span className="text-[10px] bg-amber-500 text-slate-950 font-bold px-2 py-1 rounded shrink-0 ml-2">
                      Sign In
                    </span>
                  </button>

                  {/* Random Admin 2: Farah Azman */}
                  <button
                    type="button"
                    onClick={() => {
                      setAdminEmail('farah.admin@aerodrive.my');
                      setAdminPassword('AeroAdmin#3918');
                      login('admin', 'farah.admin@aerodrive.my', 'AeroAdmin#3918');
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 flex items-center justify-between transition-colors text-left group"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-white group-hover:text-amber-400">Farah Azman</span>
                        <span className="text-[9px] bg-blue-500/20 text-blue-300 font-bold px-1.5 py-0.2 rounded">Safety Inspector</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">farah.admin@aerodrive.my • AeroAdmin#3918</p>
                    </div>
                    <span className="text-[10px] bg-slate-700 text-slate-200 font-bold px-2 py-1 rounded shrink-0 ml-2">
                      Sign In
                    </span>
                  </button>

                  {/* Standard Operations Admin */}
                  <button
                    type="button"
                    onClick={() => {
                      setAdminEmail('admin@aerodrive.my');
                      setAdminPassword('admin123');
                      login('admin', 'admin@aerodrive.my', 'admin123');
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 flex items-center justify-between transition-colors text-left text-xs"
                  >
                    <span className="text-slate-300 text-[11px]">Default Admin: admin@aerodrive.my (admin123)</span>
                    <span className="text-[10px] text-amber-400 font-semibold">1-Click</span>
                  </button>
                </div>
              </div>

              {/* Admin Capabilities List */}
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Fleet Catalog CRUD &amp; Rates</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Booking conflict approvals</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Review &amp; Approve P2P Cars</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Live Chat response desk</span>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/40 px-4 py-4 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto w-full gap-2">
        <span>© {new Date().getFullYear()} AeroDrive Car Rental &amp; Management System. All rights reserved.</span>
        <span>Verified Fleet • Commercial Insurance • Kuala Lumpur &amp; Nationwide</span>
      </footer>

    </div>
  );
};
