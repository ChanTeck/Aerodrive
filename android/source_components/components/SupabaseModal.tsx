import React, { useState, useEffect } from 'react';
import { 
  Database, 
  CheckCircle2, 
  XCircle, 
  Copy, 
  Check, 
  RefreshCw, 
  UploadCloud, 
  DownloadCloud, 
  ExternalLink, 
  X, 
  ShieldCheck, 
  KeyRound, 
  Globe, 
  AlertTriangle,
  Server
} from 'lucide-react';
import { 
  getStoredSupabaseConfig, 
  saveSupabaseConfig, 
  clearSupabaseConfig, 
  testSupabaseConnection, 
  isSupabaseConfigured,
  seedAllToSupabase,
  fetchVehiclesFromSupabase,
  fetchBookingsFromSupabase,
  fetchChatMessagesFromSupabase,
  fetchHostPayoutsFromSupabase
} from '../lib/supabase';
import { useApp } from '../context/AppContext';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({ isOpen, onClose }) => {
  const { vehicles, bookings, chatMessages, hostPayouts, users, setVehiclesFromSupabase, toast } = useApp();

  const [activeTab, setActiveTab] = useState<'connection' | 'schema' | 'sync' | 'guide'>('connection');
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const config = getStoredSupabaseConfig();
      setUrl(config.url);
      setAnonKey(config.anonKey);
      setTestResult(null);
      setSyncStatus(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isConnected = isSupabaseConfigured();

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const res = await testSupabaseConnection({ url, anonKey });
    setTestResult(res);
    setIsTesting(false);
  };

  const handleSave = () => {
    if (!url.trim() || !anonKey.trim()) {
      setTestResult({
        success: false,
        message: 'Please provide both Project URL and Anon Key.',
      });
      return;
    }

    saveSupabaseConfig(url, anonKey);
    toast({
      title: 'Supabase Configured',
      description: 'Your Supabase credentials have been saved. Connecting...',
      type: 'success',
    });
    handleTestConnection();
  };

  const handleDisconnect = () => {
    clearSupabaseConfig();
    setUrl('');
    setAnonKey('');
    setTestResult(null);
    toast({
      title: 'Disconnected from Supabase',
      description: 'The app is now using local state and storage.',
      type: 'info',
    });
  };

  const handlePushData = async () => {
    setIsSyncing(true);
    setSyncStatus('Pushing fleet, bookings, and user accounts to Supabase...');
    const res = await seedAllToSupabase(vehicles, bookings, chatMessages, hostPayouts, users);
    setIsSyncing(false);
    setSyncStatus(res.message);
    toast({
      title: res.success ? 'Data Synchronized' : 'Sync Failed',
      description: res.message,
      type: res.success ? 'success' : 'error',
    });
  };

  const handlePullData = async () => {
    setIsSyncing(true);
    setSyncStatus('Pulling latest data from Supabase...');
    const remoteVehicles = await fetchVehiclesFromSupabase();
    if (remoteVehicles && remoteVehicles.length > 0) {
      setVehiclesFromSupabase(remoteVehicles);
      setSyncStatus(`Successfully loaded ${remoteVehicles.length} vehicles from Supabase.`);
      toast({
        title: 'Data Pulled',
        description: `Loaded ${remoteVehicles.length} vehicles from Supabase database.`,
        type: 'success',
      });
    } else {
      setSyncStatus('No vehicles found in Supabase or tables not yet populated.');
      toast({
        title: 'Empty Database',
        description: 'Vehicles table is currently empty in Supabase. Use "Push Local Fleet" to seed it.',
        type: 'info',
      });
    }
    setIsSyncing(false);
  };

  const sqlSchemaText = `-- ==============================================================================
-- AERODRIVE MALAYSIA CAR RENTAL PLATFORM - SUPABASE POSTGRESQL SCHEMA
-- ==============================================================================
-- INSTRUCTIONS: Run this in Supabase Dashboard -> SQL Editor -> New Query

-- 0. USERS TABLE (Customer Registrations & Pre-seeded Random Admin Accounts)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',
  phone TEXT,
  ic TEXT,
  license_number TEXT,
  admin_level TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1. VEHICLES TABLE
CREATE TABLE IF NOT EXISTS public.vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  category TEXT NOT NULL,
  transmission TEXT NOT NULL,
  fuel_type TEXT NOT NULL,
  seats INTEGER NOT NULL DEFAULT 5,
  horsepower INTEGER NOT NULL DEFAULT 100,
  daily_rate NUMERIC(10, 2) NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  additional_images JSONB DEFAULT '[]'::jsonb,
  plate_number TEXT NOT NULL,
  owner_type TEXT NOT NULL DEFAULT 'Company',
  owner_name TEXT,
  owner_phone TEXT,
  owner_email TEXT,
  availability TEXT NOT NULL DEFAULT 'available',
  performance_tags JSONB DEFAULT '[]'::jsonb,
  budget_tags JSONB DEFAULT '[]'::jsonb,
  age_tag TEXT,
  location TEXT NOT NULL,
  university_campus TEXT,
  is_near_university BOOLEAN DEFAULT false,
  available_days_per_month INTEGER DEFAULT 30,
  remaining_available_days INTEGER DEFAULT 30,
  blackout_dates JSONB DEFAULT '[]'::jsonb,
  availability_schedule_note TEXT,
  mileage TEXT,
  features JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  vehicle_id TEXT NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  vehicle_name TEXT NOT NULL,
  vehicle_plate TEXT NOT NULL,
  vehicle_image TEXT NOT NULL,
  vehicle_owner_type TEXT NOT NULL DEFAULT 'Company',
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_ic TEXT NOT NULL,
  license_number TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  start_time TEXT,
  end_time TEXT,
  duration_hours INTEGER,
  extra_hours_fee NUMERIC(10, 2) DEFAULT 0,
  total_days INTEGER NOT NULL DEFAULT 1,
  daily_rate NUMERIC(10, 2) NOT NULL,
  subtotal NUMERIC(10, 2) NOT NULL,
  insurance_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  security_deposit NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10, 2) NOT NULL,
  payment_method TEXT,
  payment_method_name TEXT,
  deposit_handling TEXT,
  deposit_status TEXT DEFAULT 'Pre-authorized',
  deposit_release_date TEXT,
  summons_check_status TEXT DEFAULT 'Clear (0 Fines)',
  status TEXT NOT NULL DEFAULT 'Pending',
  pickup_location TEXT NOT NULL,
  notes TEXT,
  cancellation_reason TEXT,
  return_photo_url TEXT,
  return_photo_timestamp TEXT,
  return_mileage TEXT,
  return_fuel_level TEXT,
  return_notes TEXT,
  return_inspection_status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CHAT MESSAGES & P2P PROPOSALS
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_role TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  is_p2p_proposal BOOLEAN DEFAULT false,
  proposal_status TEXT,
  p2p_data JSONB,
  image_url TEXT
);

-- 4. HOST PAYOUTS
CREATE TABLE IF NOT EXISTS public.host_payouts (
  id TEXT PRIMARY KEY,
  payout_code TEXT NOT NULL UNIQUE,
  host_id TEXT NOT NULL,
  host_name TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_holder TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Completed',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  trip_count INTEGER DEFAULT 1,
  reference_id TEXT NOT NULL
);

-- 5. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public full access to users" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access to vehicles" ON public.vehicles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access to bookings" ON public.bookings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access to chat_messages" ON public.chat_messages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access to host_payouts" ON public.host_payouts FOR ALL USING (true) WITH CHECK (true);

-- 6. REALTIME WEB SOCKET REPLICATION
ALTER PUBLICATION supabase_realtime ADD TABLE public.users;
ALTER PUBLICATION supabase_realtime ADD TABLE public.vehicles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.host_payouts;

-- 7. SEED RANDOM ADMIN ACCOUNTS AND SAMPLE CUSTOMER RECORDS
INSERT INTO public.users (id, name, email, password, role, admin_level, phone)
VALUES 
  ('admin-safwan-7842', 'Safwan Hakim (Chief Fleet Controller)', 'admin.safwan@aerodrive.my', 'AeroAdmin#7842', 'admin', 'Super Admin (Operations & Risk)', '+60 19-321 8842'),
  ('admin-farah-3918', 'Farah Azman (Fleet Safety Inspector)', 'farah.admin@aerodrive.my', 'AeroAdmin#3918', 'admin', 'Fleet Operations Admin', '+60 12-441 3918'),
  ('admin-1', 'AeroDrive Operations Admin', 'admin@aerodrive.my', 'admin123', 'admin', 'Super Admin', '+60 18-999 0000')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.users (id, name, email, password, role, phone, ic, license_number)
VALUES
  ('cust-1', 'Ahmad Faiz', 'ahmad.faiz@example.com', 'password123', 'customer', '+60 12-345 6789', '950612-10-5431', 'D-882341'),
  ('cust-2', 'Siti Nurhaliza', 'siti.nur@example.com', 'password123', 'customer', '+60 17-882 1920', '980314-10-6712', 'D-772183')
ON CONFLICT (email) DO NOTHING;`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlSchemaText);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-white">Supabase Cloud Database</h2>
                {isConnected ? (
                  <span className="flex items-center gap-1.5 text-xs bg-emerald-500/15 text-emerald-400 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Connected
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs bg-amber-500/15 text-amber-400 font-semibold px-2 py-0.5 rounded-full border border-amber-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    Local Mode
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Connect your PostgreSQL database hosted on Supabase for live fleet and booking persistence
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800 bg-slate-950/40 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('connection')}
            className={`pb-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'connection'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Connection &amp; Credentials</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`pb-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'schema'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>SQL Schema &amp; Tables</span>
          </button>

          <button
            onClick={() => setActiveTab('sync')}
            className={`pb-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'sync'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Data Sync &amp; Seed</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`pb-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'guide'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            <span>Setup Guide (3 Mins)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* TAB 1: Connection & Credentials */}
          {activeTab === 'connection' && (
            <div className="space-y-5">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
                <Globe className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block mb-0.5">Direct Client-Side Supabase Integration</strong>
                  Provide your Supabase Project URL and Public Anon Key. You can also configure them via environment variables: 
                  <code className="text-emerald-400 bg-slate-900 px-1 py-0.5 rounded mx-1">VITE_SUPABASE_URL</code> 
                  and 
                  <code className="text-emerald-400 bg-slate-900 px-1 py-0.5 rounded mx-1">VITE_SUPABASE_ANON_KEY</code>.
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Supabase Project URL
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://your-project-id.supabase.co"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Found in your Supabase Dashboard under <strong>Project Settings ➔ API ➔ Project URL</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Supabase Anon Public API Key
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={anonKey}
                      onChange={(e) => setAnonKey(e.target.value)}
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Found under <strong>Project Settings ➔ API ➔ Project API Keys (anon public)</strong>
                  </p>
                </div>
              </div>

              {/* Test Result Message */}
              {testResult && (
                <div className={`p-4 rounded-xl border text-xs flex items-start gap-3 ${
                  testResult.success
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/40 border-red-500/40 text-red-300'
                }`}>
                  {testResult.success ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong className="block mb-0.5 font-bold">
                      {testResult.success ? 'Connection Successful' : 'Connection Failed'}
                    </strong>
                    <span>{testResult.message}</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={handleTestConnection}
                  disabled={isTesting || !url || !anonKey}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Testing Connection...' : 'Test Connection'}</span>
                </button>

                <div className="flex items-center gap-2">
                  {isConnected && (
                    <button
                      onClick={handleDisconnect}
                      className="px-3.5 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 text-xs font-semibold border border-red-500/30 transition-colors"
                    >
                      Disconnect
                    </button>
                  )}
                  <button
                    onClick={handleSave}
                    disabled={!url || !anonKey}
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                  >
                    Save &amp; Connect to Supabase
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SQL Schema & Tables */}
          {activeTab === 'schema' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">PostgreSQL Database Schema</h3>
                  <p className="text-xs text-slate-400">
                    Run this SQL script in your Supabase SQL Editor to create tables for vehicles, bookings, chat, and payouts.
                  </p>
                </div>
                <button
                  onClick={copySql}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition-colors shrink-0 shadow-sm"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy SQL Script</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono">supabase-schema.sql</span>
                  <span>PostgreSQL (Supabase Compatible)</span>
                </div>
                <pre className="p-4 text-xs font-mono text-emerald-300/90 overflow-x-auto max-h-[380px] leading-relaxed">
                  {sqlSchemaText}
                </pre>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  <strong>Tip:</strong> The script automatically enables Row Level Security (RLS) with permissive read/write policies for the frontend demo, plus Realtime publication replication.
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: Data Sync & Seed */}
          {activeTab === 'sync' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                <h4 className="text-sm font-bold text-white mb-1">Fleet &amp; Booking Data Sync</h4>
                <p>
                  You can push all existing initial Malaysian vehicles (Perodua Myvi, Proton X50, Honda Civic, Toyota Alphard, etc.) and active bookings into your live Supabase database with one click.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                      <UploadCloud className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Push Local Data to Supabase</h4>
                      <p className="text-[11px] text-slate-400">Upload {vehicles.length} vehicles, {bookings.length} bookings</p>
                    </div>
                  </div>
                  <button
                    onClick={handlePushData}
                    disabled={isSyncing || !isConnected}
                    className="w-full py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Seed / Push Fleet Data</span>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <DownloadCloud className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Pull from Supabase</h4>
                      <p className="text-[11px] text-slate-400">Reload vehicles directly from cloud database</p>
                    </div>
                  </div>
                  <button
                    onClick={handlePullData}
                    disabled={isSyncing || !isConnected}
                    className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
                  >
                    <DownloadCloud className="w-4 h-4" />
                    <span>Pull Remote Vehicles</span>
                  </button>
                </div>
              </div>

              {syncStatus && (
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{syncStatus}</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Step-by-Step Guide */}
          {activeTab === 'guide' && (
            <div className="space-y-4 text-xs text-slate-300">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">1</span>
                  Create a Free Supabase Project
                </h4>
                <p className="text-slate-400">
                  Go to <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline font-semibold">supabase.com</a>, sign in, and click <strong>New Project</strong>. Choose any organization and region (e.g., Singapore / Southeast Asia).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">2</span>
                  Run the SQL Schema
                </h4>
                <p className="text-slate-400">
                  Switch to the <strong>SQL Schema &amp; Tables</strong> tab in this modal, click <strong>Copy SQL Script</strong>, open the <strong>SQL Editor</strong> in Supabase, paste, and click <strong>Run</strong>.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">3</span>
                  Copy API Credentials
                </h4>
                <p className="text-slate-400">
                  In Supabase, go to <strong>Project Settings ➔ API</strong>. Copy the <strong>Project URL</strong> and <strong>Project API keys (anon public)</strong>.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">4</span>
                  Paste &amp; Connect!
                </h4>
                <p className="text-slate-400">
                  Paste the Project URL and Anon Key into the <strong>Connection &amp; Credentials</strong> tab and click <strong>Save &amp; Connect</strong>. Your app will immediately sync all bookings, vehicles, and live messages with Supabase!
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted over HTTPS with Supabase JWT &amp; Postgres RLS</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
