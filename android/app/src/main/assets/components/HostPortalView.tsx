import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { HostPayout, Vehicle } from '../types';
import { 
  Wallet, 
  ArrowUpRight, 
  Calendar, 
  Car, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Building2, 
  ShieldCheck, 
  Plus, 
  AlertCircle, 
  TrendingUp, 
  ChevronRight, 
  Download, 
  RefreshCw,
  ExternalLink,
  GraduationCap,
  Ban,
  Check,
  Smartphone,
  CreditCard
} from 'lucide-react';

const MALAYSIAN_BANKS: Array<'Maybank' | 'CIMB Bank' | 'Public Bank' | 'RHB Bank' | 'Hong Leong Bank' | 'Touch n Go eWallet'> = [
  'Maybank',
  'CIMB Bank',
  'Public Bank',
  'RHB Bank',
  'Hong Leong Bank',
  'Touch n Go eWallet'
];

interface HostProfileOption {
  id: string;
  name: string;
  phone: string;
  email: string;
  campus: string;
  defaultBank: 'Maybank' | 'CIMB Bank' | 'Public Bank' | 'RHB Bank' | 'Hong Leong Bank' | 'Touch n Go eWallet';
  defaultAccount: string;
}

const DEMO_HOST_PROFILES: HostProfileOption[] = [
  {
    id: 'host-farhan',
    name: 'Farhan Azman (Verified Host)',
    phone: '+60 17-293 8412',
    email: 'farhan.azman@gmail.com',
    campus: 'UiTM Shah Alam (Seksyen 7 Gate)',
    defaultBank: 'CIMB Bank',
    defaultAccount: '7021-9943-1188',
  },
  {
    id: 'host-dr-sarah',
    name: 'Dr. Sarah Lee (Superhost)',
    phone: '+60 19-338 1209',
    email: 'sarah.lee.med@gmail.com',
    campus: 'Sunway University & Monash Campus',
    defaultBank: 'Maybank',
    defaultAccount: '5140-8891-2309',
  },
  {
    id: 'host-nadia',
    name: 'Nadia Shamsuddin (Verified Host)',
    phone: '+60 18-912 3450',
    email: 'nadia.shams@outlook.my',
    campus: 'UPM Serdang & UKM Bangi Hub',
    defaultBank: 'Touch n Go eWallet',
    defaultAccount: '+60 18-912 3450',
  }
];

export const HostPortalView: React.FC = () => {
  const { 
    vehicles, 
    bookings, 
    hostPayouts, 
    requestHostPayout, 
    updateHostBlackoutDates, 
    openChatToP2PForm,
    setSelectedVehicleForDetails 
  } = useApp();

  // Active host profile selection
  const [selectedHostIndex, setSelectedHostIndex] = useState<number>(0);
  const currentHost = DEMO_HOST_PROFILES[selectedHostIndex];

  // Payout request modal states
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState<boolean>(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(300);
  const [selectedBank, setSelectedBank] = useState<'Maybank' | 'CIMB Bank' | 'Public Bank' | 'RHB Bank' | 'Hong Leong Bank' | 'Touch n Go eWallet'>(currentHost.defaultBank);
  const [accountNumber, setAccountNumber] = useState<string>(currentHost.defaultAccount);
  const [accountHolder, setAccountHolder] = useState<string>(currentHost.name.replace(' (Verified Host)', '').replace(' (Superhost)', ''));
  const [payoutReceiptModal, setPayoutReceiptModal] = useState<HostPayout | null>(null);

  // Selected vehicle for calendar blackout editing
  const hostCars = vehicles.filter(v => 
    v.ownerType === 'P2P' && 
    (v.ownerName?.includes(currentHost.name.split(' ')[0]) || vehicles.indexOf(v) === 0)
  );
  
  // Fallback to any P2P car if none strictly matched
  const activeHostCars = hostCars.length > 0 ? hostCars : vehicles.filter(v => v.ownerType === 'P2P').slice(0, 1);
  const [selectedCarId, setSelectedCarId] = useState<string>(activeHostCars[0]?.id || '');
  const activeCar = activeHostCars.find(c => c.id === selectedCarId) || activeHostCars[0];

  // Host calendar dates for September 2026
  const septDays = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    const dateStr = `2026-09-${day.toString().padStart(2, '0')}`;
    const dateObj = new Date(2026, 8, day);
    const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    return { day, dateStr, dayOfWeek };
  });

  // Calculate host financials
  const hostBookings = bookings.filter(b => 
    activeHostCars.some(c => c.id === b.vehicleId) || b.vehicleOwnerType === 'P2P'
  );

  const completedHostBookings = hostBookings.filter(b => b.status === 'Completed');
  const grossEarnings = completedHostBookings.reduce((sum, b) => sum + (b.subtotal || 0), 0) + 2150;
  const netEarnings = Math.round(grossEarnings * 0.8); // 80% Host Share
  const platformFee = grossEarnings - netEarnings; // 20% AeroDrive fee

  const totalPaidOut = hostPayouts
    .filter(p => p.status === 'Completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const availableBalance = Math.max(0, netEarnings - totalPaidOut);

  // Handle Payout Request Submit
  const handleRequestPayoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (payoutAmount <= 0) return;
    if (payoutAmount > availableBalance) {
      alert(`Requested amount (RM ${payoutAmount}) exceeds your available balance (RM ${availableBalance}).`);
      return;
    }

    const res = requestHostPayout({
      hostId: currentHost.id,
      hostName: currentHost.name,
      amount: payoutAmount,
      bankName: selectedBank,
      accountNumber: accountNumber.trim(),
      accountHolder: accountHolder.trim(),
    });

    if (res.success && res.payout) {
      setIsPayoutModalOpen(false);
      setPayoutReceiptModal(res.payout);
    }
  };

  // Toggle date blackout for active car
  const handleToggleBlackout = (dateStr: string) => {
    if (!activeCar) return;
    const currentBlackouts = activeCar.blackoutDates || [];
    let updated: string[];
    if (currentBlackouts.includes(dateStr)) {
      updated = currentBlackouts.filter(d => d !== dateStr);
    } else {
      updated = [...currentBlackouts, dateStr];
    }
    updateHostBlackoutDates(activeCar.id, updated, activeCar.availableDaysPerMonth);
  };

  // Quick Preset: Blackout all weekdays (Mon-Fri)
  const handleBlackoutWeekdays = () => {
    if (!activeCar) return;
    const weekdayDates = septDays
      .filter(d => !['Sat', 'Sun'].includes(d.dayOfWeek))
      .map(d => d.dateStr);
    updateHostBlackoutDates(activeCar.id, weekdayDates, activeCar.availableDaysPerMonth);
  };

  // Clear all blackouts
  const handleClearBlackouts = () => {
    if (!activeCar) return;
    updateHostBlackoutDates(activeCar.id, [], activeCar.availableDaysPerMonth);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300 pb-12">
      
      {/* 1. Host Portal Top Header & Host Persona Switcher */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-700">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-slate-950 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>P2P Host Partner Portal</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Malaysian Host (80/20 Split)</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
              <span>{currentHost.name}</span>
            </h1>
            
            <p className="text-sm text-slate-300 mt-1 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Campus Listing Area: <strong className="text-amber-300">{currentHost.campus}</strong></span>
            </p>
          </div>

          {/* Quick Actions & Demo Switcher */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              id="host-request-payout-btn"
              onClick={() => {
                setSelectedBank(currentHost.defaultBank);
                setAccountNumber(currentHost.defaultAccount);
                setIsPayoutModalOpen(true);
              }}
              disabled={availableBalance <= 0}
              className={`px-5 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all ${
                availableBalance > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Request Instant Payout</span>
            </button>

            <button
              id="host-add-car-btn"
              onClick={openChatToP2PForm}
              className="px-4 py-3 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>List Another Car</span>
            </button>
          </div>
        </div>

        {/* Demo Host Switcher Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <span className="font-semibold text-slate-300">Switch Demo Host:</span>
            <div className="inline-flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              {DEMO_HOST_PROFILES.map((h, idx) => (
                <button
                  key={h.id}
                  onClick={() => {
                    setSelectedHostIndex(idx);
                    setSelectedBank(h.defaultBank);
                    setAccountNumber(h.defaultAccount);
                  }}
                  className={`px-3 py-1 rounded-lg font-medium transition-all ${
                    selectedHostIndex === idx
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {h.name.split(' ')[0]} ({h.campus.split(' ')[0]})
                </button>
              ))}
            </div>
          </div>

          <span className="text-slate-400 text-[11px]">
            ⚡ DuitNow Instant Bank Payouts processed 24/7 across Malaysian retail banks
          </span>
        </div>
      </div>

      {/* 2. Host Financial KPI Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Available Balance */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs relative overflow-hidden bg-gradient-to-b from-amber-50/50 to-white">
          <div className="flex items-center justify-between text-amber-800 text-xs font-bold mb-2">
            <span>AVAILABLE BALANCE</span>
            <Wallet className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-950">
            RM {availableBalance.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Ready for instant DuitNow withdrawal</span>
          </div>
        </div>

        {/* Host Net Take-home (80%) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
            <span>NET EARNINGS (80% SHARE)</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            RM {netEarnings.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Total take-home earned after 20% platform fee
          </div>
        </div>

        {/* Gross Bookings */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
            <span>GROSS RENTAL VALUE</span>
            <Building2 className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            RM {grossEarnings.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Across 14 customer rental trips
          </div>
        </div>

        {/* Platform Coverage Fee (20%) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
            <span>PLATFORM & INSURANCE (20%)</span>
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            RM {platformFee.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Covers comprehensive insurance & JPJ summons tracking
          </div>
        </div>

      </div>

      {/* 3. Main Section: P2P Car Availability Manager & Calendar Blackout */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-7 space-y-6">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900">P2P Vehicle Availability &amp; Personal Blackouts</h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Unlike company fleet cars which are always available, personal cars have specific quotas. Blackout dates you need for work or classes so renters cannot book them.
            </p>
          </div>

          {/* Car Selector if Host has multiple */}
          {activeHostCars.length > 1 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Select Car:</span>
              <select
                value={selectedCarId}
                onChange={(e) => setSelectedCarId(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 font-semibold text-slate-800"
              >
                {activeHostCars.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.plateNumber})</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Selected Vehicle Availability Stats Bar */}
        {activeCar && (
          <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <img 
                src={activeCar.imageUrl} 
                alt={activeCar.name} 
                className="w-16 h-16 rounded-xl object-cover border border-slate-200"
              />
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>{activeCar.name}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-amber-400">
                    {activeCar.plateNumber}
                  </span>
                </h3>
                <p className="text-xs text-emerald-800 font-medium flex items-center gap-1 mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{activeCar.universityCampus || activeCar.location}</span>
                </p>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Rental Rate: <strong>RM {activeCar.dailyRate} / day</strong> • Net Payout: <strong>RM {Math.round(activeCar.dailyRate * 0.8)} / day</strong>
                </span>
              </div>
            </div>

            {/* Quota Setting & Remaining Days */}
            <div className="flex flex-wrap items-center gap-4 bg-white p-3 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] font-semibold">MONTHLY QUOTA</span>
                <span className="text-slate-900 font-bold text-sm">
                  {activeCar.availableDaysPerMonth || 12} Days / Month
                </span>
              </div>

              <div className="border-l border-slate-200 pl-4">
                <span className="text-slate-400 block text-[10px] font-semibold">REMAINING DAYS LEFT</span>
                <span className="text-amber-600 font-black text-sm">
                  {activeCar.remainingAvailableDays !== undefined ? activeCar.remainingAvailableDays : 6} Days Left
                </span>
              </div>

              <div className="border-l border-slate-200 pl-4">
                <span className="text-slate-400 block text-[10px] font-semibold">BLACKED OUT DAYS</span>
                <span className="text-rose-600 font-bold text-sm">
                  {activeCar.blackoutDates?.length || 0} Days Reserved
                </span>
              </div>
            </div>

          </div>
        )}

        {/* Interactive Calendar for Blackout Dates */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              <h4 className="text-sm font-bold text-slate-900">
                September 2026 Availability Schedule
              </h4>
              <span className="text-xs text-slate-400">
                (Click any date to toggle host personal use)
              </span>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={handleBlackoutWeekdays}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
                title="Only make car available on weekends (Fri-Sun)"
              >
                Block Weekdays (Mon–Fri)
              </button>
              <button
                onClick={handleClearBlackouts}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2">
            {septDays.map(({ day, dateStr, dayOfWeek }) => {
              const isBlackedOut = activeCar?.blackoutDates?.includes(dateStr);
              const isWeekend = ['Sat', 'Sun'].includes(dayOfWeek);

              return (
                <button
                  key={dateStr}
                  id={`host-calendar-day-${day}`}
                  onClick={() => handleToggleBlackout(dateStr)}
                  className={`p-2.5 rounded-xl border text-left transition-all relative ${
                    isBlackedOut
                      ? 'bg-rose-50 border-rose-200 text-rose-900 shadow-xs'
                      : 'bg-emerald-50/50 hover:bg-emerald-50 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{day} Sep</span>
                    <span className={`text-[10px] font-semibold px-1 rounded ${isWeekend ? 'text-amber-700 bg-amber-100' : 'text-slate-500'}`}>
                      {dayOfWeek}
                    </span>
                  </div>

                  <div className="mt-2 text-[10px] font-semibold flex items-center gap-1">
                    {isBlackedOut ? (
                      <>
                        <Ban className="w-3 h-3 text-rose-500" />
                        <span className="text-rose-700">Host Commute</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700">Renters Can Book</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500 inline-block" />
              <span>Available for Customer Bookings</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-500 inline-block" />
              <span>Host Personal Use / Blacked Out (Unavailable)</span>
            </div>
          </div>
        </div>

      </div>

      {/* 4. Host Payout History & Banking Management */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-7 space-y-5">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-slate-900">Malaysia Bank Payout History (DuitNow)</h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Real-time settlement to Maybank, CIMB, Touch 'n Go eWallet, and major Malaysian banks with zero processing fees.
            </p>
          </div>

          <button
            onClick={() => setIsPayoutModalOpen(true)}
            disabled={availableBalance <= 0}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              availableBalance > 0
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Payout Request</span>
          </button>
        </div>

        {/* Payouts Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Reference / Code</th>
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Bank / E-Wallet</th>
                <th className="py-2.5 px-3">Account Number</th>
                <th className="py-2.5 px-3 text-right">Amount (RM)</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {hostPayouts.map(payout => (
                <tr key={payout.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900 font-mono">
                    {payout.payoutCode}
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {new Date(payout.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}{' '}
                    <span className="text-[10px] text-slate-400">
                      {new Date(payout.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-800">
                    {payout.bankName}
                  </td>
                  <td className="py-3 px-3 text-slate-600 font-mono">
                    {payout.accountNumber}
                  </td>
                  <td className="py-3 px-3 text-right font-black text-slate-900">
                    RM {payout.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      payout.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}>
                      {payout.status === 'Completed' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      <span>{payout.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      onClick={() => setPayoutReceiptModal(payout)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition-colors"
                    >
                      Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* 5. Request Payout Modal */}
      {isPayoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Instant DuitNow Payout</h3>
                  <p className="text-xs text-slate-500">Withdraw your 80% rental share</p>
                </div>
              </div>
              <button
                onClick={() => setIsPayoutModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Available Balance Reminder */}
            <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 flex items-center justify-between text-xs">
              <span className="text-amber-900 font-medium">Available to Withdraw:</span>
              <strong className="text-amber-950 font-black text-sm">RM {availableBalance.toLocaleString()}</strong>
            </div>

            <form onSubmit={handleRequestPayoutSubmit} className="space-y-4 text-xs">
              
              {/* Bank Destination */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Receiving Malaysian Bank or E-Wallet:
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-amber-500"
                >
                  {MALAYSIAN_BANKS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Account Number */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {selectedBank === 'Touch n Go eWallet' ? 'Registered Mobile Number (DuitNow):' : 'Bank Account Number:'}
                </label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="e.g. 5140-8891-2309 or +60 12-345 6789"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Account Holder Name */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Account Holder Registered Name:
                </label>
                <input
                  type="text"
                  required
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="As per NRIC/Passport"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Payout Amount */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-700 font-bold">Withdrawal Amount (RM):</label>
                  <button
                    type="button"
                    onClick={() => setPayoutAmount(availableBalance)}
                    className="text-[11px] text-amber-700 font-bold hover:underline"
                  >
                    Withdraw Max (RM {availableBalance})
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">RM</span>
                  <input
                    type="number"
                    min={50}
                    max={availableBalance}
                    required
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Quick Presets */}
                <div className="flex gap-2 mt-2">
                  {[100, 250, 500].filter(a => a <= availableBalance).map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPayoutAmount(preset)}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px]"
                    >
                      RM {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant DuitNow Notice */}
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-[11px] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Zero transfer fees. Powered by PayNet DuitNow 24/7 real-time settlement.</span>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPayoutModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-sm"
                >
                  Confirm Instant Payout
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 6. Payout Receipt Modal */}
      {payoutReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-200">
            
            <div className="text-center py-2">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">DuitNow Payout Dispatched</h3>
              <p className="text-xs text-slate-500">Funds transferred successfully to host account</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Code:</span>
                <span className="font-mono font-bold text-slate-900">{payoutReceiptModal.payoutCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">DuitNow Ref:</span>
                <span className="font-mono font-semibold text-slate-800">{payoutReceiptModal.referenceId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Destination:</span>
                <span className="font-semibold text-slate-900">{payoutReceiptModal.bankName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Account Number:</span>
                <span className="font-mono text-slate-800">{payoutReceiptModal.accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Account Holder:</span>
                <span className="font-semibold text-slate-900">{payoutReceiptModal.accountHolder}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline">
                <span className="text-slate-700 font-bold">Total Transferred:</span>
                <span className="text-base font-black text-emerald-700">RM {payoutReceiptModal.amount.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => setPayoutReceiptModal(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
