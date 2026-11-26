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
  FileCheck
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useApp();

  // Primary Portal Tab: 'customer' or 'admin'
  const [selectedPortal, setSelectedPortal] = useState<'customer' | 'admin'>('customer');

  // Customer sub-mode: 'login' or 'register'
  const [customerMode, setCustomerMode] = useState<'login' | 'register'>('login');

  // Customer Login Form State
  const [customerEmail, setCustomerEmail] = useState<string>('ahmad.faiz@example.com');
  const [customerPassword, setCustomerPassword] = useState<string>('password123');

  // Customer Registration State
  const [regName, setRegName] = useState<string>('Siti Nurhaliza');
  const [regEmail, setRegEmail] = useState<string>('siti.nur@example.com');
  const [regPhone, setRegPhone] = useState<string>('+60 17-882 1920');
  const [regIC, setRegIC] = useState<string>('980314-10-6712');
  const [regLicense, setRegLicense] = useState<string>('D-772183');
  const [regPassword, setRegPassword] = useState<string>('password123');

  // Admin Login Form State
  const [adminEmail, setAdminEmail] = useState<string>('admin@aerodrive.my');
  const [adminPassword, setAdminPassword] = useState<string>('admin123');
  const [adminError, setAdminError] = useState<string>('');

  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login('customer', customerEmail, customerPassword);
  };

  const handleCustomerRegister = (e: React.FormEvent) => {
    e.preventDefault();
    login('customer', regEmail, regPassword, {
      name: regName,
      phone: regPhone,
      ic: regIC,
      licenseNumber: regLicense
    });
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    const res = login('admin', adminEmail, adminPassword);
    if (!res.success && res.error) {
      setAdminError(res.error);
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

        {/* Security badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 text-slate-400 text-xs font-medium border border-slate-800">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">256-Bit SSL Secure Portal</span>
          <span className="sm:hidden">Secure</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-xl">
          
          {/* Intro Heading */}
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Company Fleet &amp; Verified P2P Rentals
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome to AeroDrive
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
              Please sign in to your dedicated portal. Customers and Administrators access completely separate, secure environments.
            </p>
          </div>

          {/* Portal Switcher Tabs */}
          <div className="bg-slate-900/90 p-1 rounded-2xl border border-slate-800 flex items-center mb-6 shadow-xl">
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
              <span>Customer Portal</span>
            </button>

            <button
              onClick={() => {
                setSelectedPortal('admin');
                setAdminError('');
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
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
              
              {/* Customer sub-tabs: Sign In vs Register */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-4 text-xs font-bold">
                  <button
                    onClick={() => setCustomerMode('login')}
                    className={`pb-1 border-b-2 transition-all ${
                      customerMode === 'login'
                        ? 'border-amber-400 text-amber-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Customer Sign In
                  </button>
                  <button
                    onClick={() => setCustomerMode('register')}
                    className={`pb-1 border-b-2 transition-all ${
                      customerMode === 'register'
                        ? 'border-amber-400 text-amber-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Register New Driver
                  </button>
                </div>

                <span className="text-[11px] text-slate-400">
                  {customerMode === 'login' ? 'Existing Account' : 'Free Registration'}
                </span>
              </div>

              {customerMode === 'login' ? (
                /* Login Form */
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
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Password
                    </label>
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
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    <span>Sign In to Customer Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                /* Register Form */
                <form onSubmit={handleCustomerRegister} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Full Legal Name
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Malaysian IC / Passport
                      </label>
                      <input
                        type="text"
                        required
                        value={regIC}
                        onChange={(e) => setRegIC(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Driving License No. (JPJ)
                      </label>
                      <input
                        type="text"
                        required
                        value={regLicense}
                        onChange={(e) => setRegLicense(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-3"
                  >
                    <span>Create Driver Account &amp; Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {/* 1-Click Demo Login as Customer */}
              <div className="pt-4 border-t border-slate-800">
                <span className="block text-[11px] font-medium text-slate-400 mb-2">
                  Fast Demo Access:
                </span>
                <button
                  type="button"
                  onClick={() => login('customer', 'ahmad.faiz@example.com', 'demo')}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-amber-400" />
                    <span>Quick Sign In: Ahmad Faiz (Verified Driver)</span>
                  </div>
                  <span className="text-[11px] text-amber-400 font-bold">1-Click</span>
                </button>
              </div>

              {/* Features List */}
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-2">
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
            <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
              
              {/* Security Header */}
              <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-400">
                    AeroDrive Fleet Operations Desk
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    Restricted administrative portal for fleet management, booking approvals, and review of personal car (P2P) host proposals.
                  </p>
                </div>
              </div>

              {/* Admin Form */}
              <form onSubmit={handleAdminLogin} className="space-y-4">
                {adminError && (
                  <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs">
                    {adminError}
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
                      placeholder="admin@aerodrive.my"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Administrative Passcode
                    </label>
                    <span className="text-[10px] text-amber-400">Demo passcode: admin123</span>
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
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Enter Admin Operations Desk</span>
                </button>
              </form>

              {/* 1-Click Demo Login as Admin */}
              <div className="pt-4 border-t border-slate-800">
                <span className="block text-[11px] font-medium text-slate-400 mb-2">
                  Fast Demo Access:
                </span>
                <button
                  type="button"
                  onClick={() => login('admin', 'admin@aerodrive.my', 'admin123')}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Quick Sign In: Operations Administrator</span>
                  </div>
                  <span className="text-[10px] bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded">
                    1-Click
                  </span>
                </button>
              </div>

              {/* Admin Capabilities List */}
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-2">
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
