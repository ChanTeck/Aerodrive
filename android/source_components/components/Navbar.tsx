import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Car, 
  CalendarDays, 
  MessageSquare, 
  Sparkles, 
  Layers, 
  LogOut, 
  User,
  Wallet,
  Code2,
  Database,
  MoreVertical,
  X
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { 
    currentUser,
    currentRole, 
    logout,
    activeTab, 
    setActiveTab, 
    bookings, 
    chatMessages,
    setIsChatOpen,
    setIsAndroidGuideOpen,
    setIsSupabaseModalOpen,
    isSupabaseConnected,
    openChatToP2PForm,
    vehicles,
  } = useApp();

  const pendingBookingsCount = bookings.filter(b => b.status === 'Pending').length;
  const pendingP2PCount = chatMessages.filter(m => m.isP2PProposal && m.proposalStatus === 'pending').length;
  const customerActiveBookingsCount = bookings.filter(
    b => b.customerId === (currentUser?.id || 'cust-1') && 
    (b.status === 'Confirmed' || b.status === 'Active' || b.status === 'Pending')
  ).length;

  const isCustomer = currentRole === 'customer';

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Brand Logo & Portal Indicator */}
          <div 
            onClick={() => setActiveTab(isCustomer ? 'browse' : 'admin-dashboard')}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group select-none shrink-0"
            id="nav-brand"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0">
              <Car className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-base sm:text-xl font-extrabold tracking-tight text-white">AeroDrive</span>
                {isCustomer ? (
                  <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 hidden xs:inline-block">
                    CUSTOMER
                  </span>
                ) : (
                  <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-extrabold shadow-sm hidden xs:inline-block">
                    ADMIN
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 font-medium leading-none mt-1 truncate hidden sm:block">
                {isCustomer 
                  ? 'Company Fleet & P2P Rentals • Malaysia' 
                  : 'Fleet Management & Host Approvals'}
              </p>
            </div>
          </div>

          {/* CUSTOMER Desktop Navigation Tabs */}
          {isCustomer && (
            <nav className="hidden md:flex items-center gap-1.5">
              <button
                id="nav-tab-browse"
                onClick={() => setActiveTab('browse')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'browse'
                    ? 'bg-slate-800 text-amber-400 shadow-sm border border-slate-700'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Browse Fleet</span>
                <span className="text-xs bg-slate-700 px-1.5 py-0.5 rounded-full text-slate-300">
                  {vehicles.length}
                </span>
              </button>

              <button
                id="nav-tab-my-bookings"
                onClick={() => setActiveTab('my-bookings')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all relative ${
                  activeTab === 'my-bookings'
                    ? 'bg-slate-800 text-amber-400 shadow-sm border border-slate-700'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                <span>My Bookings</span>
                {customerActiveBookingsCount > 0 && (
                  <span className="text-xs bg-amber-500 text-slate-950 font-bold px-1.5 py-0.2 rounded-full">
                    {customerActiveBookingsCount}
                  </span>
                )}
              </button>

              <button
                id="nav-tab-host-portal"
                onClick={() => setActiveTab('host-portal')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'host-portal'
                    ? 'bg-emerald-950 text-emerald-300 shadow-sm border border-emerald-600/50 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span>Host Portal &amp; Payouts</span>
              </button>
            </nav>
          )}

          {/* ADMIN Desktop Fleet Status Indicators */}
          {!isCustomer && (
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Active Fleet: <strong className="text-white">{vehicles.length}</strong></span>
              </div>
              {(pendingBookingsCount > 0 || pendingP2PCount > 0) && (
                <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-lg text-xs text-amber-400 font-semibold">
                  <span>Pending:</span>
                  {pendingBookingsCount > 0 && (
                    <span className="bg-red-500 text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
                      {pendingBookingsCount} Bookings
                    </span>
                  )}
                  {pendingP2PCount > 0 && (
                    <span className="bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded text-[10px] font-bold">
                      {pendingP2PCount} P2P
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Right Action Area */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            
            {/* Rent Out Car CTA (Desktop Customer View) */}
            {isCustomer && (
              <button
                id="nav-p2p-cta"
                onClick={openChatToP2PForm}
                className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-xs font-semibold hover:bg-emerald-900/60 transition-colors shadow-sm"
                title="Rent out your personal vehicle"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>List Car (P2P)</span>
              </button>
            )}

            {/* Supabase Cloud Database Indicator & Setup Button (High Priority) */}
            <button
              id="nav-supabase-btn"
              onClick={() => setIsSupabaseModalOpen(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg text-xs font-bold border transition-all ${
                isSupabaseConnected
                  ? 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border-emerald-500/50 shadow-sm'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
              title="Supabase Cloud Database Connection"
            >
              <Database className={`w-3.5 h-3.5 ${isSupabaseConnected ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span className="text-[11px] sm:text-xs">Supabase</span>
              <span 
                className={`w-2 h-2 rounded-full ${
                  isSupabaseConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`} 
              />
            </button>

            {/* Live Chat Trigger */}
            <button
              id="nav-chat-btn"
              onClick={() => setIsChatOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors relative"
              title={isCustomer ? 'Chat with Support & Host Desk' : 'Customer Inquiries & P2P Proposals'}
            >
              <div className="relative">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
              </div>
              <span className="hidden sm:inline">
                {isCustomer ? 'Support' : 'Chat'}
              </span>
              {pendingP2PCount > 0 && !isCustomer && (
                <span className="text-[10px] bg-red-500 text-white font-bold px-1.5 py-0.5 rounded-full">
                  {pendingP2PCount}
                </span>
              )}
            </button>

            {/* Desktop Only: Show Lecturer Components Code */}
            <button
              id="nav-show-code-btn"
              onClick={() => setIsAndroidGuideOpen(true)}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 hover:text-emerald-200 text-xs font-bold border border-emerald-500/35 transition-all shadow-sm group"
              title="Show Lecturer Component Code & Android Studio Project Files"
            >
              <Code2 className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="hidden lg:inline">Show Lecturer Code</span>
              <span className="lg:hidden">Lecturer Code</span>
            </button>

            {/* Desktop Only: User Profile Info Chip */}
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-slate-950 font-bold text-[11px] shrink-0 ${
                isCustomer ? 'bg-amber-400' : 'bg-emerald-400'
              }`}>
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="text-left leading-tight">
                <span className="font-semibold text-white block truncate max-w-[100px]">
                  {currentUser?.name || (isCustomer ? 'Ahmad Faiz' : 'Admin')}
                </span>
                <span className="text-[10px] text-slate-400 block">
                  {isCustomer ? 'Driver' : 'Admin'}
                </span>
              </div>
            </div>

            {/* Desktop Only: Logout Button */}
            <button
              id="nav-logout-btn"
              onClick={logout}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-950/40 hover:bg-red-900/70 text-red-300 hover:text-white text-xs font-semibold border border-red-500/30 transition-colors"
              title="Sign out of AeroDrive"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>

            {/* Mobile Only: Overflow Menu Button (⋮) */}
            <div className="relative md:hidden">
              <button
                id="nav-mobile-overflow-btn"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="More Options"
              >
                {isMobileMenuOpen ? <X className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
              </button>

              {/* Mobile Dropdown Menu Card */}
              {isMobileMenuOpen && (
                <div className="absolute right-0 top-10 mt-1 w-56 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-800 text-xs">
                    <p className="font-bold text-white truncate">{currentUser?.name || 'Ahmad Faiz'}</p>
                    <p className="text-[10px] text-amber-400 font-medium capitalize">{currentRole} Mode</p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setIsAndroidGuideOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors text-left"
                  >
                    <Code2 className="w-4 h-4 text-emerald-400" />
                    <span>Show Lecturer Code</span>
                  </button>

                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-950/50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out / Switch Role</span>
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Mobile Navigation bar for Customer: Clean 4-column layout */}
        {isCustomer && (
          <nav className="grid grid-cols-4 gap-1 md:hidden py-2 border-t border-slate-800 text-[11px]">
            <button
              onClick={() => setActiveTab('browse')}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all ${
                activeTab === 'browse' 
                  ? 'bg-slate-800 text-amber-400 font-bold border border-slate-700/60 shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4 mb-0.5" />
              <span>Vehicles</span>
            </button>

            <button
              onClick={() => setActiveTab('my-bookings')}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all relative ${
                activeTab === 'my-bookings' 
                  ? 'bg-slate-800 text-amber-400 font-bold border border-slate-700/60 shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CalendarDays className="w-4 h-4 mb-0.5" />
              <span>Bookings</span>
              {customerActiveBookingsCount > 0 && (
                <span className="absolute top-1 right-2 bg-amber-500 text-slate-950 font-extrabold text-[9px] px-1 py-0 rounded-full">
                  {customerActiveBookingsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('host-portal')}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all ${
                activeTab === 'host-portal' 
                  ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-600/50 shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wallet className="w-4 h-4 mb-0.5 text-emerald-400" />
              <span>Host Portal</span>
            </button>

            <button
              onClick={openChatToP2PForm}
              className="flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 font-semibold hover:bg-emerald-900/50 transition-colors"
            >
              <Sparkles className="w-4 h-4 mb-0.5" />
              <span>List Car</span>
            </button>
          </nav>
        )}

      </div>
    </header>
  );
};
