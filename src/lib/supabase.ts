import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Vehicle, Booking, ChatMessage, HostPayout, AppUserRecord } from '../types';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const STORAGE_KEY = 'aerodrive_supabase_config';

// Retrieve stored config or fallback to Vite env variables
export function getStoredSupabaseConfig(): SupabaseConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading Supabase config from localStorage:', e);
  }

  return {
    url: ((import.meta as any).env?.VITE_SUPABASE_URL as string) || '',
    anonKey: ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string) || '',
  };
}

let supabaseInstance: SupabaseClient | null = null;
let currentConfigString = '';

export function getSupabaseClient(): SupabaseClient | null {
  const config = getStoredSupabaseConfig();
  if (!config.url || !config.anonKey) {
    return null;
  }

  const configKey = `${config.url}_${config.anonKey}`;
  if (supabaseInstance && currentConfigString === configKey) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    currentConfigString = configKey;
    return supabaseInstance;
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    return null;
  }
}

export function saveSupabaseConfig(url: string, anonKey: string): void {
  const cleanUrl = url.trim().replace(/\/$/, '');
  const cleanKey = anonKey.trim();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
  supabaseInstance = null;
  currentConfigString = '';
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
  supabaseInstance = null;
  currentConfigString = '';
}

export function isSupabaseConfigured(): boolean {
  const config = getStoredSupabaseConfig();
  return Boolean(config.url && config.anonKey && config.url.startsWith('http'));
}

// Test connectivity to Supabase
export async function testSupabaseConnection(config?: SupabaseConfig): Promise<{
  success: boolean;
  message: string;
  tablesFound?: string[];
}> {
  const targetConfig = config || getStoredSupabaseConfig();
  if (!targetConfig.url || !targetConfig.anonKey) {
    return {
      success: false,
      message: 'Please provide both Supabase Project URL and Anon API Key.',
    };
  }

  try {
    const client = createClient(targetConfig.url, targetConfig.anonKey);
    // Ping vehicles table
    const { data, error } = await client.from('vehicles').select('id').limit(1);

    if (error) {
      if (error.code === '42P01' || error.message.includes('relation "vehicles" does not exist')) {
        return {
          success: true,
          message: 'Connected to Supabase! Note: The "vehicles" table has not been created yet. Please run the SQL schema.',
          tablesFound: [],
        };
      }
      return {
        success: false,
        message: `Supabase error (${error.code || 'ERR'}): ${error.message}`,
      };
    }

    return {
      success: true,
      message: 'Successfully connected to Supabase and verified database tables!',
      tablesFound: ['vehicles'],
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Could not reach Supabase endpoint. Check your URL.',
    };
  }
}

// Data Mappers between Local CamelCase and Supabase Postgres columns
export function mapVehicleToDb(v: Vehicle) {
  return {
    id: v.id,
    name: v.name,
    make: v.make,
    model: v.model,
    year: v.year,
    category: v.category,
    transmission: v.transmission,
    fuel_type: v.fuelType,
    seats: v.seats,
    horsepower: v.horsepower,
    daily_rate: v.dailyRate,
    description: v.description,
    image_url: v.imageUrl,
    additional_images: v.additionalImages || [],
    plate_number: v.plateNumber,
    owner_type: v.ownerType,
    owner_name: v.ownerName || null,
    owner_phone: v.ownerPhone || null,
    owner_email: v.ownerEmail || null,
    availability: v.availability,
    performance_tags: v.performanceTags || [],
    budget_tags: v.budgetTags || [],
    age_tag: v.ageTag || null,
    location: v.location,
    university_campus: v.universityCampus || null,
    is_near_university: v.isNearUniversity || false,
    available_days_per_month: v.availableDaysPerMonth || 30,
    remaining_available_days: v.remainingAvailableDays ?? v.availableDaysPerMonth ?? 30,
    blackout_dates: v.blackoutDates || [],
    availability_schedule_note: v.availabilityScheduleNote || null,
    mileage: v.mileage,
    features: v.features || [],
    created_at: v.createdAt || new Date().toISOString(),
  };
}

export function mapDbToVehicle(row: any): Vehicle {
  return {
    id: row.id,
    name: row.name,
    make: row.make,
    model: row.model,
    year: row.year,
    category: row.category,
    transmission: row.transmission,
    fuelType: row.fuel_type,
    seats: row.seats,
    horsepower: row.horsepower,
    dailyRate: Number(row.daily_rate),
    description: row.description,
    imageUrl: row.image_url,
    additionalImages: row.additional_images || [],
    plateNumber: row.plate_number,
    ownerType: row.owner_type,
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone,
    ownerEmail: row.owner_email,
    availability: row.availability,
    performanceTags: row.performance_tags || [],
    budgetTags: row.budget_tags || [],
    ageTag: row.age_tag,
    location: row.location,
    universityCampus: row.university_campus,
    isNearUniversity: row.is_near_university,
    availableDaysPerMonth: row.available_days_per_month,
    remainingAvailableDays: row.remaining_available_days,
    blackoutDates: row.blackout_dates || [],
    availabilityScheduleNote: row.availability_schedule_note,
    mileage: row.mileage,
    features: row.features || [],
    createdAt: row.created_at,
  };
}

export function mapBookingToDb(b: Booking) {
  return {
    id: b.id,
    booking_code: b.bookingCode,
    vehicle_id: b.vehicleId,
    vehicle_name: b.vehicleName,
    vehicle_plate: b.vehiclePlate,
    vehicle_image: b.vehicleImage,
    vehicle_owner_type: b.vehicleOwnerType,
    customer_id: b.customerId,
    customer_name: b.customerName,
    customer_email: b.customerEmail,
    customer_phone: b.customerPhone,
    customer_ic: b.customerIC,
    license_number: b.licenseNumber,
    start_date: b.startDate,
    end_date: b.endDate,
    start_time: b.startTime || null,
    end_time: b.endTime || null,
    duration_hours: b.durationHours || null,
    extra_hours_fee: b.extraHoursFee || 0,
    total_days: b.totalDays,
    daily_rate: b.dailyRate,
    subtotal: b.subtotal,
    insurance_fee: b.insuranceFee,
    security_deposit: b.securityDeposit,
    total_amount: b.totalAmount,
    payment_method: b.paymentMethod || null,
    payment_method_name: b.paymentMethodName || null,
    deposit_handling: b.depositHandling || null,
    deposit_status: b.depositStatus || null,
    deposit_release_date: b.depositReleaseDate || null,
    summons_check_status: b.summonsCheckStatus || null,
    status: b.status,
    created_at: b.createdAt,
    pickup_location: b.pickupLocation,
    notes: b.notes || null,
    cancellation_reason: b.cancellationReason || null,
    return_photo_url: b.returnPhotoUrl || null,
    return_photo_timestamp: b.returnPhotoTimestamp || null,
    return_mileage: b.returnMileage || null,
    return_fuel_level: b.returnFuelLevel || null,
    return_notes: b.returnNotes || null,
    return_inspection_status: b.returnInspectionStatus || null,
  };
}

export function mapDbToBooking(row: any): Booking {
  return {
    id: row.id,
    bookingCode: row.booking_code,
    vehicleId: row.vehicle_id,
    vehicleName: row.vehicle_name,
    vehiclePlate: row.vehicle_plate,
    vehicleImage: row.vehicle_image,
    vehicleOwnerType: row.vehicle_owner_type,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    customerIC: row.customer_ic,
    licenseNumber: row.license_number,
    startDate: row.start_date,
    endDate: row.end_date,
    startTime: row.start_time,
    endTime: row.end_time,
    durationHours: row.duration_hours,
    extraHoursFee: row.extra_hours_fee,
    totalDays: row.total_days,
    dailyRate: Number(row.daily_rate),
    subtotal: Number(row.subtotal),
    insuranceFee: Number(row.insurance_fee),
    securityDeposit: Number(row.security_deposit),
    totalAmount: Number(row.total_amount),
    paymentMethod: row.payment_method,
    paymentMethodName: row.payment_method_name,
    depositHandling: row.deposit_handling,
    depositStatus: row.deposit_status,
    depositReleaseDate: row.deposit_release_date,
    summonsCheckStatus: row.summons_check_status,
    status: row.status,
    createdAt: row.created_at,
    pickupLocation: row.pickup_location,
    notes: row.notes,
    cancellationReason: row.cancellation_reason,
    returnPhotoUrl: row.return_photo_url,
    returnPhotoTimestamp: row.return_photo_timestamp,
    returnMileage: row.return_mileage,
    returnFuelLevel: row.return_fuel_level,
    returnNotes: row.return_notes,
    returnInspectionStatus: row.return_inspection_status,
  };
}

export function mapChatToDb(m: ChatMessage) {
  return {
    id: m.id,
    sender_id: m.senderId,
    sender_name: m.senderName,
    sender_role: m.senderRole,
    content: m.content,
    timestamp: m.timestamp,
    is_p2p_proposal: m.isP2PProposal || false,
    proposal_status: m.proposalStatus || null,
    p2p_data: m.p2pData || null,
    image_url: m.imageUrl || null,
  };
}

export function mapDbToChat(row: any): ChatMessage {
  return {
    id: row.id,
    senderId: row.sender_id || row.sender || 'user',
    senderName: row.sender_name,
    senderRole: row.sender_role,
    content: row.content,
    timestamp: row.timestamp,
    isP2PProposal: row.is_p2p_proposal,
    proposalStatus: row.proposal_status,
    p2pData: row.p2p_data,
    imageUrl: row.image_url,
  };
}

export function mapPayoutToDb(p: HostPayout) {
  return {
    id: p.id,
    payout_code: p.payoutCode,
    host_id: p.hostId,
    host_name: p.hostName,
    amount: p.amount,
    bank_name: p.bankName,
    account_number: p.accountNumber,
    account_holder: p.accountHolder,
    status: p.status,
    created_at: p.createdAt,
    completed_at: p.completedAt || null,
    trip_count: p.tripCount,
    reference_id: p.referenceId,
  };
}

export function mapDbToPayout(row: any): HostPayout {
  return {
    id: row.id,
    payoutCode: row.payout_code,
    hostId: row.host_id,
    hostName: row.host_name,
    amount: Number(row.amount),
    bankName: row.bank_name,
    accountNumber: row.account_number,
    accountHolder: row.account_holder,
    status: row.status,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    tripCount: row.trip_count,
    referenceId: row.reference_id,
  };
}

export function mapUserToDb(u: AppUserRecord) {
  return {
    id: u.id,
    name: u.name,
    email: u.email.toLowerCase().trim(),
    password: u.password,
    role: u.role,
    phone: u.phone || null,
    ic: u.ic || null,
    license_number: u.licenseNumber || null,
    admin_level: u.adminLevel || null,
    created_at: u.createdAt || new Date().toISOString(),
  };
}

export function mapDbToUser(row: any): AppUserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    password: row.password || '',
    role: (row.role as any) || 'customer',
    phone: row.phone || '',
    ic: row.ic || '',
    licenseNumber: row.license_number || '',
    adminLevel: row.admin_level || '',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

// Fetch all from Supabase
export async function fetchVehiclesFromSupabase(): Promise<Vehicle[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('vehicles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!data) return [];
    return data.map(mapDbToVehicle);
  } catch (err) {
    console.warn('Supabase fetchVehicles error:', err);
    return null;
  }
}

export async function fetchBookingsFromSupabase(): Promise<Booking[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!data) return [];
    return data.map(mapDbToBooking);
  } catch (err) {
    console.warn('Supabase fetchBookings error:', err);
    return null;
  }
}

export async function fetchChatMessagesFromSupabase(): Promise<ChatMessage[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('chat_messages')
      .select('*')
      .order('timestamp', { ascending: true });

    if (error) throw error;
    if (!data) return [];
    return data.map(mapDbToChat);
  } catch (err) {
    console.warn('Supabase fetchChatMessages error:', err);
    return null;
  }
}

export async function fetchHostPayoutsFromSupabase(): Promise<HostPayout[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('host_payouts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!data) return [];
    return data.map(mapDbToPayout);
  } catch (err) {
    console.warn('Supabase fetchHostPayouts error:', err);
    return null;
  }
}

export async function fetchUsersFromSupabase(): Promise<AppUserRecord[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('users')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      if (error.code === '42P01') {
        // Table doesn't exist yet
        return null;
      }
      throw error;
    }
    if (!data) return [];
    return data.map(mapDbToUser);
  } catch (err) {
    console.warn('Supabase fetchUsers error:', err);
    return null;
  }
}

// User Registration in Supabase
export async function registerUserInSupabase(user: AppUserRecord): Promise<{
  success: boolean;
  error?: string;
  user?: AppUserRecord;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      error: 'Supabase client is not connected.',
    };
  }

  try {
    // Check if email already registered
    const { data: existing, error: checkError } = await client
      .from('users')
      .select('id, email')
      .eq('email', user.email.toLowerCase().trim())
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') {
      console.warn('Check user email error:', checkError);
    }

    if (existing) {
      return {
        success: false,
        error: 'This email address is already registered in AeroDrive.',
      };
    }

    const dbPayload = mapUserToDb(user);
    const { data, error } = await client
      .from('users')
      .insert(dbPayload)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      user: data ? mapDbToUser(data) : user,
    };
  } catch (err: any) {
    console.error('Failed to register user in Supabase:', err);
    return {
      success: false,
      error: err.message || 'Registration failed in database.',
    };
  }
}

// User Login check in Supabase
export async function loginUserFromSupabase(
  email: string,
  passcode: string,
  role?: 'customer' | 'admin'
): Promise<{ success: boolean; user?: AppUserRecord; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, error: 'Supabase not connected' };
  }

  try {
    let query = client
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase().trim());

    if (role) {
      query = query.eq('role', role);
    }

    const { data, error } = await query.maybeSingle();

    if (error) throw error;
    if (!data) {
      return {
        success: false,
        error: `No ${role || 'user'} account found with this email address.`,
      };
    }

    if (data.password !== passcode) {
      return {
        success: false,
        error: 'Invalid password. Please check your credentials.',
      };
    }

    return {
      success: true,
      user: mapDbToUser(data),
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Database authentication check failed.',
    };
  }
}

export async function syncUserToSupabase(user: AppUserRecord): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client
      .from('users')
      .upsert(mapUserToDb(user), { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Failed to sync user to Supabase:', err);
    return false;
  }
}

// Write operations
export async function syncVehicleToSupabase(vehicle: Vehicle): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client
      .from('vehicles')
      .upsert(mapVehicleToDb(vehicle), { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Failed to sync vehicle to Supabase:', err);
    return false;
  }
}

export async function deleteVehicleFromSupabase(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client.from('vehicles').delete().eq('id', id);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Failed to delete vehicle from Supabase:', err);
    return false;
  }
}

export async function syncBookingToSupabase(booking: Booking): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client
      .from('bookings')
      .upsert(mapBookingToDb(booking), { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Failed to sync booking to Supabase:', err);
    return false;
  }
}

export async function syncChatToSupabase(message: ChatMessage): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client
      .from('chat_messages')
      .upsert(mapChatToDb(message), { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Failed to sync chat message to Supabase:', err);
    return false;
  }
}

export async function syncPayoutToSupabase(payout: HostPayout): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client
      .from('host_payouts')
      .upsert(mapPayoutToDb(payout), { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Failed to sync payout to Supabase:', err);
    return false;
  }
}

// 1-Click Push all local fleet and bookings into Supabase
export async function seedAllToSupabase(
  vehicles: Vehicle[],
  bookings: Booking[],
  chats: ChatMessage[],
  payouts: HostPayout[],
  users?: AppUserRecord[]
): Promise<{ success: boolean; message: string; count: { vehicles: number; bookings: number; chats: number; payouts: number; users: number } }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      message: 'Supabase client is not connected. Please enter URL and Key first.',
      count: { vehicles: 0, bookings: 0, chats: 0, payouts: 0, users: 0 },
    };
  }

  try {
    let vCount = 0;
    let bCount = 0;
    let cCount = 0;
    let pCount = 0;
    let uCount = 0;

    if (users && users.length > 0) {
      const uDb = users.map(mapUserToDb);
      const { error: uErr } = await client.from('users').upsert(uDb, { onConflict: 'id' });
      if (uErr) {
        console.warn('Users table seed skipped or failed (table may not exist yet):', uErr.message);
      } else {
        uCount = users.length;
      }
    }

    if (vehicles.length > 0) {
      const vDb = vehicles.map(mapVehicleToDb);
      const { error: vErr } = await client.from('vehicles').upsert(vDb, { onConflict: 'id' });
      if (vErr) throw new Error(`Vehicles sync failed: ${vErr.message}`);
      vCount = vehicles.length;
    }

    if (bookings.length > 0) {
      const bDb = bookings.map(mapBookingToDb);
      const { error: bErr } = await client.from('bookings').upsert(bDb, { onConflict: 'id' });
      if (bErr) throw new Error(`Bookings sync failed: ${bErr.message}`);
      bCount = bookings.length;
    }

    if (chats.length > 0) {
      const cDb = chats.map(mapChatToDb);
      const { error: cErr } = await client.from('chat_messages').upsert(cDb, { onConflict: 'id' });
      if (cErr) throw new Error(`Chat sync failed: ${cErr.message}`);
      cCount = chats.length;
    }

    if (payouts.length > 0) {
      const pDb = payouts.map(mapPayoutToDb);
      const { error: pErr } = await client.from('host_payouts').upsert(pDb, { onConflict: 'id' });
      if (pErr) throw new Error(`Payouts sync failed: ${pErr.message}`);
      pCount = payouts.length;
    }

    return {
      success: true,
      message: `Successfully synchronized ${vCount} vehicles, ${bCount} bookings, ${cCount} messages, ${pCount} payouts, and ${uCount} accounts to Supabase!`,
      count: { vehicles: vCount, bookings: bCount, chats: cCount, payouts: pCount, users: uCount },
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Unknown error occurred while pushing data to Supabase.',
      count: { vehicles: 0, bookings: 0, chats: 0, payouts: 0, users: 0 },
    };
  }
}
