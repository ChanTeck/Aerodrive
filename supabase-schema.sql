-- ==============================================================================
-- AERODRIVE MALAYSIA CAR RENTAL PLATFORM - SUPABASE POSTGRESQL SCHEMA
-- ==============================================================================
-- INSTRUCTIONS:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/_/sql
-- 2. Click "New Query" in the SQL Editor.
-- 3. Paste this entire SQL script and click "RUN".
-- 4. That's it! Your tables, constraints, indexes, and RLS policies will be ready.
-- ==============================================================================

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

-- 3. CHAT MESSAGES & P2P PROPOSALS TABLE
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

-- 4. HOST PAYOUTS TABLE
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

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_vehicles_category ON public.vehicles(category);
CREATE INDEX IF NOT EXISTS idx_vehicles_owner_type ON public.vehicles(owner_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_availability ON public.vehicles(availability);
CREATE INDEX IF NOT EXISTS idx_bookings_vehicle_id ON public.bookings(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON public.bookings(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_chat_timestamp ON public.chat_messages(timestamp);
CREATE INDEX IF NOT EXISTS idx_payouts_host_id ON public.host_payouts(host_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
-- Enable RLS
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_payouts ENABLE ROW LEVEL SECURITY;

-- Allow anon & authenticated users to perform operations for this rental applet
CREATE POLICY "Public full access to vehicles" ON public.vehicles
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public full access to bookings" ON public.bookings
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public full access to chat_messages" ON public.chat_messages
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public full access to host_payouts" ON public.host_payouts
  FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime replication for dynamic updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.vehicles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.host_payouts;
