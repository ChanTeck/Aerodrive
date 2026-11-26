import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Smartphone, 
  X, 
  Copy, 
  Check, 
  Terminal, 
  Layers, 
  CheckCircle2, 
  ExternalLink, 
  Code2, 
  FolderTree, 
  Play, 
  FileCode, 
  Monitor, 
  AlertTriangle, 
  FolderCheck,
  Cpu,
  BookOpen,
  ArrowRight
} from 'lucide-react';

interface CodeFileItem {
  id: string;
  name: string;
  path: string;
  assetPath: string;
  type: string;
  description: string;
  lecturerNotes: string;
  code: string;
}

const COMPONENT_FILES: CodeFileItem[] = [
  {
    id: 'SupabaseClient',
    name: 'supabase.ts',
    path: 'src/lib/supabase.ts',
    assetPath: 'src/lib/supabase.ts',
    type: 'Supabase Data Layer',
    description: 'Cloud PostgreSQL database client using @supabase/supabase-js with real-time sync, data mappers, and offline fallback.',
    lecturerNotes: 'Shows database abstraction layer, real-time WebSocket subscriptions, offline localStorage fallback, and bidirectional data mapping.',
    code: `import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Vehicle, Booking, ChatMessage, HostPayout } from '../types';

export function getSupabaseClient(): SupabaseClient | null {
  const config = getStoredSupabaseConfig();
  if (!config.url || !config.anonKey) return null;
  return createClient(config.url, config.anonKey);
}

// Live bidirectional sync for vehicles, bookings, chat, and host payouts
export async function syncVehicleToSupabase(v: Vehicle) {
  const client = getSupabaseClient();
  if (!client) return false;
  const { error } = await client.from('vehicles').upsert(mapVehicleToDb(v));
  return !error;
}`,
  },
  {
    id: 'SupabaseSchema',
    name: 'supabase-schema.sql',
    path: 'supabase-schema.sql',
    assetPath: 'supabase-schema.sql',
    type: 'PostgreSQL Database Schema',
    description: 'Complete PostgreSQL schema for Supabase: vehicles, bookings, chat messages, and host payouts with RLS policies.',
    lecturerNotes: 'Demonstrates relational database design, foreign keys, performance indexes, and PostgreSQL Row-Level Security (RLS) policies.',
    code: `-- 1. VEHICLES TABLE
CREATE TABLE IF NOT EXISTS public.vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  category TEXT NOT NULL,
  transmission TEXT NOT NULL,
  fuel_type TEXT NOT NULL,
  daily_rate NUMERIC(10, 2) NOT NULL,
  plate_number TEXT NOT NULL,
  owner_type TEXT NOT NULL DEFAULT 'Company',
  availability TEXT NOT NULL DEFAULT 'available',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  vehicle_id TEXT NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);`,
  },
  {
    id: 'VehicleCard',
    name: 'VehicleCard.tsx',
    path: 'src/components/VehicleCard.tsx',
    assetPath: 'android/app/src/main/assets/components/VehicleCard.tsx',
    type: 'React Component',
    description: 'Displays car cards with real-time RM daily pricing, P2P/Company badge, specs & availability check.',
    lecturerNotes: 'Demonstrates modular UI, dynamic conditional rendering (Company Fleet vs P2P Personal Car), discount calculations, and modal trigger handlers.',
    code: `import React from 'react';
import { Vehicle } from '../types';
import { useApp } from '../context/AppContext';
import { Users, Fuel, Sparkles, Building2, CheckCircle2, ArrowRight } from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  selectedStartDate?: string;
  selectedEndDate?: string;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ 
  vehicle,
  selectedStartDate,
  selectedEndDate
}) => {
  const { setSelectedVehicleForDetails, setSelectedVehicleForBooking, checkVehicleAvailability, bookings } = useApp();

  const isBooked = vehicle.availability === 'rented' || 
    bookings.some(b => b.vehicleId === vehicle.id && (b.status === 'Active' || b.status === 'Confirmed' || b.status === 'Pending'));

  const availability = selectedStartDate && selectedEndDate
    ? checkVehicleAvailability(vehicle.id, selectedStartDate, selectedEndDate)
    : { isAvailable: vehicle.availability === 'available' && !isBooked };

  const isAvailable = availability.isAvailable && vehicle.availability === 'available' && !isBooked;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col justify-between">
      <div>
        <div className="relative h-52 bg-slate-100 overflow-hidden">
          <img src={vehicle.imageUrl} alt={vehicle.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-slate-900/90 text-amber-400">
              {vehicle.ownerType === 'Company' ? 'Company Fleet' : 'P2P Host'}
            </span>
            <span className={\`px-2 py-0.5 rounded text-[11px] font-bold \${isAvailable ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}\`}>
              {isAvailable ? 'Available' : 'Reserved'}
            </span>
          </div>
        </div>
        <div className="p-5">
          <h3 className="font-bold text-slate-900 text-lg">{vehicle.name}</h3>
          <p className="text-xs text-slate-500">{vehicle.brand} • {vehicle.year} • {vehicle.locationCity}</p>
          <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
            <div>
              <span className="text-xs text-slate-400">From</span>
              <div className="text-xl font-black text-slate-900">RM {vehicle.dailyRate}<span className="text-xs font-normal text-slate-500">/day</span></div>
            </div>
            <button 
              onClick={() => setSelectedVehicleForBooking(vehicle)}
              disabled={!isAvailable}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs disabled:opacity-50"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};`
  },
  {
    id: 'BookingModal',
    name: 'BookingModal.tsx',
    path: 'src/components/BookingModal.tsx',
    assetPath: 'android/app/src/main/assets/components/BookingModal.tsx',
    type: 'React Modal Component',
    description: 'Complete booking checkout dialog with CDW insurance toggle, date calculations, security deposit & Malaysian payment methods.',
    lecturerNotes: 'Demonstrates dynamic state machine, date-conflict validation, Malaysian IC/Passport verification, FPX/Touch n Go payment handling, and live cost calculation.',
    code: `import React, { useState } from 'react';
import { Vehicle, Booking, MalaysianPaymentMethod } from '../types';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Calendar, CreditCard, CheckCircle } from 'lucide-react';

export const BookingModal: React.FC<BookingModalProps> = ({ vehicle, onClose, onSuccess }) => {
  const { createBooking, customerProfile, checkVehicleAvailability } = useApp();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includeCDW, setIncludeCDW] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<MalaysianPaymentMethod>('FPX Online Banking');

  // Calculates day duration and pricing breakdown
  const calculateTotal = () => {
    if (!startDate || !endDate) return { days: 0, subtotal: 0, cdwFee: 0, deposit: 200, total: 0 };
    const diff = Math.max(1, Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)));
    const subtotal = diff * vehicle.dailyRate;
    const cdwFee = includeCDW ? diff * 35 : 0;
    const deposit = vehicle.securityDeposit || 200;
    return { days: diff, subtotal, cdwFee, deposit, total: subtotal + cdwFee + deposit };
  };

  const totals = calculateTotal();

  const handleConfirm = () => {
    const newBooking = createBooking({
      vehicleId: vehicle.id,
      startDate,
      endDate,
      totalAmount: totals.total,
      paymentMethod,
      includeCDW,
      status: 'Confirmed'
    });
    onSuccess(newBooking);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
        <h2 className="text-xl font-black text-slate-900">Book {vehicle.name}</h2>
        {/* Date inputs, Insurance toggle, FPX/TnG, and Grand Total */}
        <div className="mt-4 space-y-3">
          <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-3 rounded-xl border">
            <input type="checkbox" checked={includeCDW} onChange={(e) => setIncludeCDW(e.target.checked)} />
            <span className="text-xs font-semibold">Collision Damage Waiver (CDW RM35/day)</span>
          </label>
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
            <div className="flex justify-between font-bold text-slate-900">
              <span>Total Payable ({totals.days} Days):</span>
              <span className="text-amber-600">RM {totals.total}</span>
            </div>
          </div>
        </div>
        <button onClick={handleConfirm} className="w-full mt-6 py-3 rounded-xl bg-amber-500 font-bold text-slate-950">
          Confirm Reservation
        </button>
      </div>
    </div>
  );
};`
  },
  {
    id: 'AdminDashboard',
    name: 'AdminDashboard.tsx',
    path: 'src/components/AdminDashboard.tsx',
    assetPath: 'android/app/src/main/assets/components/AdminDashboard.tsx',
    type: 'React Admin View',
    description: 'Fleet management desk, booking confirmation workflow, P2P personal vehicle listing approvals & revenue analytics.',
    lecturerNotes: 'Shows Role-Based Access Control (RBAC), multi-tab table management, audit trail inspection, and status mutation dispatchers.',
    code: `import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Car, CalendarCheck, CheckCircle2, XCircle } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { vehicles, bookings, updateBookingStatus, approveP2PProposal, rejectP2PProposal } = useApp();
  const [activeAdminTab, setActiveAdminTab] = useState<'bookings' | 'vehicles' | 'p2p-proposals'>('bookings');

  const pendingBookings = bookings.filter(b => b.status === 'Pending').length;
  const totalFleetRevenue = bookings.filter(b => b.status === 'Completed' || b.status === 'Active')
    .reduce((acc, b) => acc + b.totalAmount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400">Total Vehicles</span>
          <p className="text-2xl font-bold">{vehicles.length}</p>
        </div>
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400">Pending Actions</span>
          <p className="text-2xl font-bold text-amber-400">{pendingBookings}</p>
        </div>
      </div>
      {/* Management Tables with approve / reject actions */}
    </div>
  );
};`
  },
  {
    id: 'HostPortalView',
    name: 'HostPortalView.tsx',
    path: 'src/components/HostPortalView.tsx',
    assetPath: 'android/app/src/main/assets/components/HostPortalView.tsx',
    type: 'React View',
    description: 'Peer-to-Peer (P2P) host portal where personal car owners list cars, track 80% earnings, and manage bookings.',
    lecturerNotes: 'Demonstrates P2P sharing economy architecture, 80/20 revenue commission calculation, host payout tracking, and conflict prevention.',
    code: `import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Wallet, Car, TrendingUp, Sparkles } from 'lucide-react';

export const HostPortalView: React.FC = () => {
  const { vehicles, hostPayouts, openChatToP2PForm } = useApp();
  const hostVehicles = vehicles.filter(v => v.ownerType === 'P2P_Host');
  const totalEarnings = hostPayouts.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 p-8 rounded-3xl border border-emerald-500/30 text-white">
        <h2 className="text-2xl font-bold">P2P Host Partner Portal</h2>
        <p className="text-slate-300 text-sm mt-1">Earn 80% revenue by renting out your personal vehicle safely.</p>
        <div className="mt-6 flex gap-4">
          <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700">
            <span className="text-xs text-slate-400">Host Lifetime Payouts</span>
            <div className="text-xl font-bold text-emerald-400">RM {totalEarnings.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};`
  },
  {
    id: 'CustomerBookingsView',
    name: 'CustomerBookingsView.tsx',
    path: 'src/components/CustomerBookingsView.tsx',
    assetPath: 'android/app/src/main/assets/components/CustomerBookingsView.tsx',
    type: 'React View',
    description: 'Customer reservations ledger, digital PDF-styled invoice download, cancellation & status tracking.',
    lecturerNotes: 'Demonstrates customer self-service, booking lifecycle management (Pending -> Confirmed -> Active -> Completed), and invoice receipt generation.',
    code: `import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CalendarDays, Car, Download, CheckCircle, Clock } from 'lucide-react';

export const CustomerBookingsView: React.FC = () => {
  const { bookings, cancelBooking, currentUser } = useApp();
  const myBookings = bookings.filter(b => b.customerId === currentUser?.id || !b.customerId);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-slate-900">My Trips & Reservations</h2>
      <div className="mt-6 space-y-4">
        {myBookings.map(booking => (
          <div key={booking.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">{booking.bookingNumber}</span>
              <h4 className="font-bold text-slate-900 text-lg mt-1">{booking.vehicleName}</h4>
              <p className="text-xs text-slate-500">{booking.startDate} to {booking.endDate} • RM {booking.totalAmount}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">{booking.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};`
  },
  {
    id: 'AppContext',
    name: 'AppContext.tsx',
    path: 'src/context/AppContext.tsx',
    assetPath: 'android/app/src/main/assets/components/AppContext.tsx',
    type: 'React Context & Store',
    description: 'Centralized state management store handling fleet items, reservation mutations, live chat proposals & localStorage sync.',
    lecturerNotes: 'Architecture showcase: Clean Single Source of Truth using React Context API + Custom Hooks with immutable dispatchers.',
    code: `import React, { createContext, useContext, useState, useEffect } from 'react';
import { Vehicle, Booking, ChatMessage, AuthRole } from '../types';
import { INITIAL_VEHICLES, INITIAL_BOOKINGS } from '../data/mockVehicles';

interface AppContextType {
  vehicles: Vehicle[];
  bookings: Booking[];
  currentRole: AuthRole;
  createBooking: (booking: Partial<Booking>) => Booking;
  checkVehicleAvailability: (id: string, start: string, end: string) => { isAvailable: boolean; conflictReason?: string };
}

export const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('aerodrive_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('aerodrive_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  // Date conflict checker preventing double booking of any vehicle
  const checkVehicleAvailability = (vehicleId: string, startDate: string, endDate: string) => {
    const targetStart = new Date(startDate).getTime();
    const targetEnd = new Date(endDate).getTime();

    const hasConflict = bookings.some(b => {
      if (b.vehicleId !== vehicleId || b.status === 'Cancelled' || b.status === 'Refunded') return false;
      const bStart = new Date(b.startDate).getTime();
      const bEnd = new Date(b.endDate).getTime();
      return (targetStart <= bEnd && targetEnd >= bStart);
    });

    return { isAvailable: !hasConflict, conflictReason: hasConflict ? 'Dates clash with existing reservation' : undefined };
  };

  return (
    <AppContext.Provider value={{ vehicles, bookings, checkVehicleAvailability, /* other dispatchers */ }}>
      {children}
    </AppContext.Provider>
  );
};`
  },
  {
    id: 'types',
    name: 'types.ts',
    path: 'src/types.ts',
    assetPath: 'android/app/src/main/assets/components/types.ts',
    type: 'TypeScript Definitions',
    description: 'Strict typing for Vehicle specs, Booking status state machines, P2P Host models, and Audit logs.',
    lecturerNotes: 'Demonstrates enterprise-grade static typing, Discriminated Unions, and strict type safety.',
    code: `export type VehicleCategory = 'Sedan' | 'SUV' | 'MPV' | 'Coupe' | 'Hatchback' | 'Pickup';
export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
export type Transmission = 'Automatic' | 'Manual';
export type OwnerType = 'Company' | 'P2P_Host';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Active' | 'Completed' | 'Cancelled';

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  year: number;
  category: VehicleCategory;
  dailyRate: number;
  ownerType: OwnerType;
  availability: 'available' | 'rented' | 'maintenance';
  locationCity: string;
  imageUrl: string;
  securityDeposit: number;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  vehicleId: string;
  vehicleName: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: BookingStatus;
  includeCDW: boolean;
}`
  },
  {
    id: 'MainActivity',
    name: 'MainActivity.java',
    path: 'android/app/src/main/java/com/aerodrive/app/MainActivity.java',
    assetPath: 'android/app/src/main/java/com/aerodrive/app/MainActivity.java',
    type: 'Native Android Java',
    description: 'Official Capacitor Bridge Activity running the React application natively on Android devices and emulators.',
    lecturerNotes: 'Shows the Native Android Host wrapper extending BridgeActivity which connects the Android WebView with native OS APIs.',
    code: `package com.aerodrive.app;

import com.getcapacitor.BridgeActivity;

// BridgeActivity initializes Android WebView hardware acceleration, 
// assets protocol (https://localhost or https://aerodrive.app),
// and bridges native camera/storage permissions.
public class MainActivity extends BridgeActivity {}`
  }
];

export const AndroidStudioGuideModal: React.FC = () => {
  const { isAndroidGuideOpen, setIsAndroidGuideOpen } = useApp();
  const [activeTab, setActiveTab] = useState<'as-fix' | 'code-viewer' | 'run-app' | 'cli'>('as-fix');
  const [selectedFileId, setSelectedFileId] = useState<string>('VehicleCard');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isAndroidGuideOpen) return null;

  const currentFile = COMPONENT_FILES.find(f => f.id === selectedFileId) || COMPONENT_FILES[0];

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const capacitorCommands = `# 1. Build the production web bundle
npm run build

# 2. Sync React components & dist assets to the Android Studio project
npx cap sync android

# 3. Launch Android Studio directly with the native project
npx cap open android`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-5xl h-[92vh] max-h-[850px] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Lecturer Code Review &amp; Android Studio Guide
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                  Ready to Show Lecturer
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                How to view component source files in Android Studio or inspect them live in this app
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAndroidGuideOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/90 px-4 sm:px-6 pt-3 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('as-fix')}
            className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'as-fix'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FolderTree className="w-4 h-4" />
            <span>Why Hidden in Android Studio? (1-Click Fix)</span>
          </button>

          <button
            onClick={() => setActiveTab('code-viewer')}
            className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'code-viewer'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span>Interactive Component Code Viewer</span>
          </button>

          <button
            onClick={() => setActiveTab('run-app')}
            className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'run-app'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Run on Android Emulator / APK Build</span>
          </button>

          <button
            onClick={() => setActiveTab('cli')}
            className={`pb-3 px-3 text-xs font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'cli'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Terminal Sync Commands</span>
          </button>
        </div>

        {/* Tab 1: Android Studio Fix & Where is the Code */}
        {activeTab === 'as-fix' && (
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-6 text-slate-300 text-xs">
            
            {/* The Urgent Answer Banner */}
            <div className="bg-gradient-to-r from-amber-500/15 via-slate-800 to-slate-800 p-5 rounded-2xl border border-amber-500/30">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-white">Why isn't the component code showing in Android Studio?</h4>
                  <p className="mt-1 text-slate-300 text-xs leading-relaxed">
                    By default, Android Studio opens in <strong>"Android" view mode</strong>. This mode <em>intentionally filters out</em> all non-Android files (.tsx, .ts, .css, web assets) so that only native Java/Kotlin classes are shown!
                  </p>
                </div>
              </div>
            </div>

            {/* The 2 Solutions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Solution 1 */}
              <div className="bg-slate-800/80 rounded-2xl p-5 border border-slate-700 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">1</span>
                    <span>Method 1: Change Android Studio View (Instant 1-Click)</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    Look at the top of the left sidebar in Android Studio. There is a dropdown that says <strong className="text-amber-300">Android ▾</strong>.
                  </p>
                  <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1">
                    <div className="text-slate-400">// Change dropdown from:</div>
                    <div className="text-red-400">❌ Android</div>
                    <div className="text-slate-400">// To:</div>
                    <div className="text-emerald-400 font-bold">✅ Project (or Project Files)</div>
                  </div>
                  <p className="mt-3 text-slate-400 text-[11px]">
                    Once changed to <strong>Project</strong>, you can immediately see the entire folder tree, including all React components in <code>source_components/</code> or <code>src/components/</code>!
                  </p>
                </div>
              </div>

              {/* Solution 2 */}
              <div className="bg-slate-800/80 rounded-2xl p-5 border border-slate-700 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">2</span>
                    <span>Method 2: Inside Android View (Under app &gt; assets)</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    We also copied every single component directly into the Android native <code>assets</code> folder! Even in standard "Android" view:
                  </p>
                  <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300">
                    <div>📁 app</div>
                    <div className="ml-3">├── 📁 manifests</div>
                    <div className="ml-3">├── 📁 java (MainActivity.java)</div>
                    <div className="ml-3 text-emerald-400 font-bold">└── 📁 assets</div>
                    <div className="ml-6 text-emerald-300 font-semibold">└── 📁 components/</div>
                    <div className="ml-9 text-slate-400">├── VehicleCard.tsx</div>
                    <div className="ml-9 text-slate-400">├── BookingModal.tsx</div>
                    <div className="ml-9 text-slate-400">├── AdminDashboard.tsx</div>
                    <div className="ml-9 text-slate-400">└── ... (all 12 components)</div>
                  </div>
                  <p className="mt-3 text-slate-400 text-[11px]">
                    In Android Studio, simply expand <strong>app &gt; assets &gt; components</strong> and double-click any component file to show your lecturer!
                  </p>
                </div>
              </div>

            </div>

            {/* Architecture Explanation for Lecturer */}
            <div className="bg-slate-800/60 rounded-2xl p-5 border border-slate-700">
              <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-amber-400" />
                How to Explain the Architecture to Your Lecturer:
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="font-bold text-amber-400 block mb-1">1. Modern Hybrid Architecture</span>
                  <p className="text-slate-400">
                    AeroDrive is built using <strong>React 19 + TypeScript + Tailwind CSS</strong> wrapped into a native Android application using <strong>Capacitor (Ionic)</strong>.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="font-bold text-emerald-400 block mb-1">2. Native Android Bridge</span>
                  <p className="text-slate-400">
                    Android Studio compiles <code>MainActivity.java</code> (which extends <code>BridgeActivity</code>) and serves the app locally via high-speed hardware-accelerated Android WebView.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="font-bold text-sky-400 block mb-1">3. File Separation</span>
                  <p className="text-slate-400">
                    The UI and business logic live in <code>src/components/</code>. The Android OS packaging files live in <code>android/</code>.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <div>
                <span className="font-bold text-white block text-xs">Want to show the code right now during your presentation?</span>
                <span className="text-[11px] text-slate-400">Use our in-app Component Code Viewer with syntax formatting and notes!</span>
              </div>
              <button
                onClick={() => setActiveTab('code-viewer')}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shrink-0 shadow-md"
              >
                <span>Open Code Viewer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* Tab 2: Interactive Component Code Viewer */}
        {activeTab === 'code-viewer' && (
          <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
            
            {/* Left Sidebar: Component Files List */}
            <div className="w-full md:w-64 bg-slate-950/60 border-r border-slate-800 p-3 overflow-y-auto shrink-0 flex md:flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 hidden md:block">
                Project Components ({COMPONENT_FILES.length})
              </span>
              {COMPONENT_FILES.map((file) => (
                <button
                  key={file.id}
                  onClick={() => setSelectedFileId(file.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs transition-all w-full shrink-0 ${
                    selectedFileId === file.id
                      ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 shadow-xs'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <FileCode className={`w-3.5 h-3.5 shrink-0 ${selectedFileId === file.id ? 'text-amber-400' : 'text-slate-500'}`} />
                  <div className="truncate min-w-0">
                    <span className="block truncate">{file.name}</span>
                    <span className="text-[9px] text-slate-500 block truncate">{file.type}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Right: Code Inspector */}
            <div className="flex-1 flex flex-col min-h-0 bg-slate-900 overflow-hidden">
              
              {/* File Info Bar */}
              <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-mono text-sm font-bold text-white">{currentFile.name}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                      {currentFile.path}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{currentFile.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => copyToClipboard(currentFile.path, 'path')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition-colors"
                    title="Copy File Path"
                  >
                    {copiedKey === 'path' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'path' ? 'Copied Path!' : 'Copy Path'}</span>
                  </button>

                  <button
                    onClick={() => copyToClipboard(currentFile.code, 'code')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-sm"
                  >
                    {copiedKey === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'code' ? 'Copied Code!' : 'Copy Code'}</span>
                  </button>
                </div>
              </div>

              {/* Lecturer Explanation Note */}
              <div className="px-4 py-2.5 bg-emerald-950/30 border-b border-emerald-500/20 text-[11px] text-emerald-300 flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Key point for lecturer: </strong>
                  <span>{currentFile.lecturerNotes}</span>
                </div>
              </div>

              {/* Code Display Area */}
              <div className="flex-1 overflow-auto p-4 bg-slate-950 font-mono text-[11px] leading-relaxed text-slate-200">
                <pre className="whitespace-pre">
                  {currentFile.code}
                </pre>
              </div>

              {/* Footer location helper */}
              <div className="p-2.5 bg-slate-950/80 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                <span>📁 Also found in Android Studio at: <code className="text-amber-300">{currentFile.assetPath}</code></span>
                <span className="text-slate-500">{currentFile.code.split('\n').length} lines</span>
              </div>

            </div>

          </div>
        )}

        {/* Tab 3: Run on Android Emulator / Physical Device */}
        {activeTab === 'run-app' && (
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-5 text-slate-300 text-xs">
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700">
              <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
                <Play className="w-4 h-4 text-emerald-400" />
                How to Run AeroDrive in Android Studio (Step-by-Step)
              </h4>
              <p className="text-slate-300 leading-relaxed">
                Follow these exact steps to run the application on an Android Virtual Device (AVD Emulator) or plug in your physical Android phone via USB:
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-xs">1</span>
                <div>
                  <span className="font-bold text-white text-xs block">Sync Project with Gradle</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    When Android Studio opens, click the <strong>"Sync Project with Gradle Files"</strong> elephant icon in the top toolbar. It will download the Android Gradle plugin and dependencies.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-xs">2</span>
                <div>
                  <span className="font-bold text-white text-xs block">Select Target Device (Emulator or USB)</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    In the top device selector, choose <strong>Pixel 7 / 8 API 34</strong> (or create an AVD via <em>Device Manager</em>). If using a real phone, enable <em>Developer Options &gt; USB Debugging</em>.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-xs">3</span>
                <div>
                  <span className="font-bold text-white text-xs block">Click Green Run Button (Shift + F10)</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Click the green <strong>"Run" ▶</strong> triangle in Android Studio toolbar. The app will compile and launch instantly on your device!
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-xs">4</span>
                <div>
                  <span className="font-bold text-white text-xs block">Generating an APK for Lecturer Submission</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Go to top menu: <strong>Build &gt; Build Bundle(s) / APK(s) &gt; Build APK(s)</strong>. Once finished, click <em>locate</em> to get <code>app-debug.apk</code> to send to your lecturer.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: CLI Commands */}
        {activeTab === 'cli' && (
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-4 text-slate-300 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-xs">Commands to Sync Code &amp; Open Android Studio</span>
              <button
                onClick={() => copyToClipboard(capacitorCommands, 'cli')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                {copiedKey === 'cli' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'cli' ? 'Copied!' : 'Copy Commands'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-[11px] border border-slate-800 overflow-x-auto whitespace-pre">
              {capacitorCommands}
            </pre>
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 text-slate-400 text-[11px] space-y-1.5">
              <p>💡 <strong>Pro-Tip:</strong> Whenever you change any React component in <code>src/components/</code>, just run <code>npm run build && npx cap sync android</code> to push all updates into the Android Studio build.</p>
            </div>
          </div>
        )}

        {/* Modal Bottom Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <FolderCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Components synced to <code>android/app/src/main/assets/components/</code></span>
          </div>
          <button
            onClick={() => setIsAndroidGuideOpen(false)}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
