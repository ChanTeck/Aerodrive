import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Vehicle, 
  Booking, 
  ChatMessage, 
  BookingStatus, 
  P2PProposalData, 
  VehicleCategory,
  Transmission,
  FuelType,
  PerformanceTag,
  BudgetTag,
  VehicleAgeTag,
  AuthUser,
  AuthRole,
  HostPayout,
  AppUserRecord
} from '../types';
import { INITIAL_VEHICLES, INITIAL_BOOKINGS, INITIAL_CHAT_MESSAGES, INITIAL_HOST_PAYOUTS } from '../data/mockVehicles';
import { INITIAL_USERS } from '../data/mockUsers';
import { 
  isSupabaseConfigured, 
  fetchVehiclesFromSupabase, 
  fetchBookingsFromSupabase, 
  fetchChatMessagesFromSupabase, 
  fetchHostPayoutsFromSupabase, 
  fetchUsersFromSupabase,
  syncVehicleToSupabase, 
  deleteVehicleFromSupabase, 
  syncBookingToSupabase, 
  syncChatToSupabase, 
  syncPayoutToSupabase,
  registerUserInSupabase,
  loginUserFromSupabase,
  getSupabaseClient,
  mapDbToVehicle,
  mapDbToBooking,
  mapDbToUser
} from '../lib/supabase';

interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  ic: string;
  licenseNumber: string;
}

interface AppContextType {
  vehicles: Vehicle[];
  bookings: Booking[];
  chatMessages: ChatMessage[];
  hostPayouts: HostPayout[];
  users: AppUserRecord[];
  currentUser: AuthUser | null;
  currentRole: AuthRole;
  setCurrentRole: (role: AuthRole) => void;
  login: (role: AuthRole, email?: string, password?: string, extra?: Partial<AuthUser>) => Promise<{ success: boolean; error?: string }> | { success: boolean; error?: string };
  registerUser: (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    ic: string;
    licenseNumber: string;
  }) => Promise<{ success: boolean; error?: string; user?: AuthUser }>;
  logout: () => void;
  customerProfile: CustomerProfile;
  updateCustomerProfile: (profile: Partial<CustomerProfile>) => void;
  activeTab: 'browse' | 'my-bookings' | 'host-portal' | 'admin-dashboard';
  setActiveTab: (tab: 'browse' | 'my-bookings' | 'host-portal' | 'admin-dashboard') => void;
  
  // Modals & UI States
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  openChatToP2PForm: () => void;
  isAndroidGuideOpen: boolean;
  setIsAndroidGuideOpen: (open: boolean) => void;
  selectedVehicleForDetails: Vehicle | null;
  setSelectedVehicleForDetails: (v: Vehicle | null) => void;
  selectedVehicleForBooking: Vehicle | null;
  setSelectedVehicleForBooking: (v: Vehicle | null) => void;
  isAddVehicleModalOpen: boolean;
  setIsAddVehicleModalOpen: (open: boolean) => void;
  isSupabaseModalOpen: boolean;
  setIsSupabaseModalOpen: (open: boolean) => void;
  isSupabaseConnected: boolean;
  setVehiclesFromSupabase: (vehicles: Vehicle[]) => void;

  // Vehicle operations
  addVehicle: (vehicleData: Omit<Vehicle, 'id' | 'createdAt'>) => Vehicle;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  updateHostBlackoutDates: (vehicleId: string, blackoutDates: string[], availableDaysPerMonth?: number) => void;

  // Booking operations & Conflict Prevention
  createBooking: (bookingData: Omit<Booking, 'id' | 'bookingCode' | 'createdAt' | 'status'>) => {
    success: boolean;
    error?: string;
    booking?: Booking;
  };
  updateBookingStatus: (id: string, status: BookingStatus, cancellationReason?: string) => void;
  cancelBooking: (id: string, reason?: string) => void;
  submitCarReturn: (bookingId: string, returnData: {
    returnPhotoUrl: string;
    returnMileage?: string;
    returnFuelLevel?: string;
    returnNotes?: string;
  }) => { success: boolean; error?: string };
  verifyReturnInspection: (bookingId: string) => void;
  checkVehicleAvailability: (vehicleId: string, startDate: string, endDate: string, excludeBookingId?: string) => {
    isAvailable: boolean;
    conflictingBooking?: Booking;
    isBlackoutConflict?: boolean;
    blackoutDatesMatched?: string[];
  };

  // Host Payout operations
  requestHostPayout: (data: {
    hostId: string;
    hostName: string;
    amount: number;
    bankName: 'Maybank' | 'CIMB Bank' | 'Public Bank' | 'RHB Bank' | 'Hong Leong Bank' | 'Touch n Go eWallet';
    accountNumber: string;
    accountHolder: string;
  }) => { success: boolean; payout?: HostPayout; error?: string };

  // Chat & P2P Proposal operations
  sendChatMessage: (content: string, isP2PProposal?: boolean, p2pData?: P2PProposalData, imageUrl?: string) => void;
  sendAdminReply: (content: string, imageUrl?: string) => void;
  approveP2PProposal: (messageId: string) => { success: boolean; vehicle?: Vehicle };
  rejectP2PProposal: (messageId: string, reason?: string) => void;
  
  // Notification toast
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  VEHICLES: 'aerodrive_vehicles_v1',
  BOOKINGS: 'aerodrive_bookings_v1',
  CHAT: 'aerodrive_chat_v1',
  AUTH_USER: 'aerodrive_auth_user_v1',
  PROFILE: 'aerodrive_profile_v1',
  PAYOUTS: 'aerodrive_host_payouts_v1',
  USERS: 'aerodrive_users_v1',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Registered accounts (Admin & Customers)
  const [users, setUsers] = useState<AppUserRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  // Load initial states from localStorage with safe fallback
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.VEHICLES);
      return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
    } catch {
      return INITIAL_VEHICLES;
    }
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    } catch {
      return INITIAL_BOOKINGS;
    }
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHAT);
      return saved ? JSON.parse(saved) : INITIAL_CHAT_MESSAGES;
    } catch {
      return INITIAL_CHAT_MESSAGES;
    }
  });

  const [hostPayouts, setHostPayouts] = useState<HostPayout[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PAYOUTS);
      return saved ? JSON.parse(saved) : INITIAL_HOST_PAYOUTS;
    } catch {
      return INITIAL_HOST_PAYOUTS;
    }
  });

  // Current authenticated user (null means user is at the Login page)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
      if (saved) {
        return JSON.parse(saved);
      }
      return null;
    } catch {
      return null;
    }
  });

  const currentRole: AuthRole = currentUser ? currentUser.role : 'customer';

  const setCurrentRole = (role: AuthRole) => {
    if (role === 'admin') {
      const adminUser: AuthUser = {
        id: 'admin-1',
        name: 'AeroDrive Operations Admin',
        email: 'admin@aerodrive.my',
        role: 'admin',
        adminLevel: 'Super Admin',
      };
      setCurrentUser(adminUser);
      setActiveTab('admin-dashboard');
    } else {
      const custUser: AuthUser = {
        id: 'cust-1',
        name: 'Ahmad Faiz',
        email: 'ahmad.faiz@example.com',
        role: 'customer',
        phone: '+60 12-345 6789',
        ic: '950612-10-5431',
        licenseNumber: 'D-882341',
      };
      setCurrentUser(custUser);
      setActiveTab('browse');
    }
  };

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : {
        id: 'cust-1',
        name: 'Ahmad Faiz',
        email: 'ahmad.faiz@example.com',
        phone: '+60 12-345 6789',
        ic: '950612-10-5431',
        licenseNumber: 'D-882341',
      };
    } catch {
      return {
        id: 'cust-1',
        name: 'Ahmad Faiz',
        email: 'ahmad.faiz@example.com',
        phone: '+60 12-345 6789',
        ic: '950612-10-5431',
        licenseNumber: 'D-882341',
      };
    }
  });

  const [activeTab, setActiveTab] = useState<'browse' | 'my-bookings' | 'host-portal' | 'admin-dashboard'>('browse');
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isAndroidGuideOpen, setIsAndroidGuideOpen] = useState<boolean>(false);
  const [selectedVehicleForDetails, setSelectedVehicleForDetails] = useState<Vehicle | null>(null);
  const [selectedVehicleForBooking, setSelectedVehicleForBooking] = useState<Vehicle | null>(null);
  const [isAddVehicleModalOpen, setIsAddVehicleModalOpen] = useState<boolean>(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(() => isSupabaseConfigured());

  const setVehiclesFromSupabase = (newVehicles: Vehicle[]) => {
    setVehicles(newVehicles);
  };

  // Sync with Supabase on mount or configuration changes
  useEffect(() => {
    const configured = isSupabaseConfigured();
    setIsSupabaseConnected(configured);

    if (configured) {
      fetchVehiclesFromSupabase().then(remoteVehicles => {
        if (remoteVehicles && remoteVehicles.length > 0) {
          setVehicles(remoteVehicles);
        }
      });
      fetchBookingsFromSupabase().then(remoteBookings => {
        if (remoteBookings && remoteBookings.length > 0) {
          setBookings(remoteBookings);
        }
      });
      fetchChatMessagesFromSupabase().then(remoteChats => {
        if (remoteChats && remoteChats.length > 0) {
          setChatMessages(remoteChats);
        }
      });
      fetchHostPayoutsFromSupabase().then(remotePayouts => {
        if (remotePayouts && remotePayouts.length > 0) {
          setHostPayouts(remotePayouts);
        }
      });
      fetchUsersFromSupabase().then(remoteUsers => {
        if (remoteUsers && remoteUsers.length > 0) {
          setUsers(prev => {
            const combined = [...remoteUsers];
            for (const localU of prev) {
              if (!combined.some(u => u.email.toLowerCase() === localU.email.toLowerCase())) {
                combined.push(localU);
              }
            }
            return combined;
          });
        }
      });

      // Realtime listener
      const client = getSupabaseClient();
      if (client) {
        const channel = client
          .channel('public:aerodrive_live')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicles' }, (payload) => {
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const v = mapDbToVehicle(payload.new);
              setVehicles(prev => {
                const idx = prev.findIndex(item => item.id === v.id);
                if (idx >= 0) {
                  const updated = [...prev];
                  updated[idx] = v;
                  return updated;
                }
                return [v, ...prev];
              });
            } else if (payload.eventType === 'DELETE') {
              setVehicles(prev => prev.filter(v => v.id !== payload.old.id));
            }
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const b = mapDbToBooking(payload.new);
              setBookings(prev => {
                const idx = prev.findIndex(item => item.id === b.id);
                if (idx >= 0) {
                  const updated = [...prev];
                  updated[idx] = b;
                  return updated;
                }
                return [b, ...prev];
              });
            }
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, (payload) => {
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const u = mapDbToUser(payload.new);
              setUsers(prev => {
                const idx = prev.findIndex(item => item.id === u.id || item.email.toLowerCase() === u.email.toLowerCase());
                if (idx >= 0) {
                  const updated = [...prev];
                  updated[idx] = u;
                  return updated;
                }
                return [u, ...prev];
              });
            }
          })
          .subscribe();

        return () => {
          client.removeChannel(channel);
        };
      }
    }
  }, [isSupabaseModalOpen]);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles));
    } catch (e) {
      console.error('Failed to persist vehicles', e);
    }
  }, [vehicles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    } catch (e) {
      console.error('Failed to persist bookings', e);
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chatMessages));
    } catch (e) {
      console.error('Failed to persist chatMessages', e);
    }
  }, [chatMessages]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
      }
    } catch (e) {
      console.error('Failed to persist currentUser', e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(customerProfile));
    } catch (e) {
      console.error('Failed to persist customerProfile', e);
    }
  }, [customerProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PAYOUTS, JSON.stringify(hostPayouts));
    } catch (e) {
      console.error('Failed to persist hostPayouts', e);
    }
  }, [hostPayouts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to persist users', e);
    }
  }, [users]);

  // Authentication methods
  const login = async (role: AuthRole, email?: string, password?: string, extra?: Partial<AuthUser>): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = (email || '').toLowerCase().trim();

    if (role === 'admin') {
      // 1. Check local registered/seeded admin accounts (including random admin accounts)
      const matchedAdmin = users.find(u => u.role === 'admin' && u.email.toLowerCase() === cleanEmail);
      
      // Known fallback admin credentials
      const isKnownSafwan = cleanEmail === 'admin.safwan@aerodrive.my' && (password === 'AeroAdmin#7842' || password === 'admin123');
      const isKnownFarah = cleanEmail === 'farah.admin@aerodrive.my' && (password === 'AeroAdmin#3918' || password === 'admin123');
      const isKnownDemo = (cleanEmail === 'admin@aerodrive.my' || !cleanEmail) && (password === 'admin123' || password === 'admin');

      if (matchedAdmin) {
        if (password && matchedAdmin.password && matchedAdmin.password !== password && password !== 'admin123') {
          showToast('Invalid administrator password.', 'error');
          return { success: false, error: 'Invalid admin passcode.' };
        }
        const adminUser: AuthUser = {
          id: matchedAdmin.id,
          name: matchedAdmin.name,
          email: matchedAdmin.email,
          role: 'admin',
          adminLevel: matchedAdmin.adminLevel || 'Operations Admin',
          phone: matchedAdmin.phone,
        };
        setCurrentUser(adminUser);
        setActiveTab('admin-dashboard');
        showToast(`Welcome back, ${adminUser.name}!`, 'success');
        return { success: true };
      }

      if (isKnownSafwan) {
        const adminUser: AuthUser = {
          id: 'admin-safwan-7842',
          name: 'Safwan Hakim (Chief Fleet Controller)',
          email: 'admin.safwan@aerodrive.my',
          role: 'admin',
          adminLevel: 'Super Admin (Operations & Risk)',
          phone: '+60 19-321 8842',
        };
        setCurrentUser(adminUser);
        setActiveTab('admin-dashboard');
        showToast('Welcome to AeroDrive Operations Desk, Controller Safwan!', 'success');
        return { success: true };
      }

      if (isKnownFarah) {
        const adminUser: AuthUser = {
          id: 'admin-farah-3918',
          name: 'Farah Azman (Fleet Safety Inspector)',
          email: 'farah.admin@aerodrive.my',
          role: 'admin',
          adminLevel: 'Fleet Operations Admin',
          phone: '+60 12-441 3918',
        };
        setCurrentUser(adminUser);
        setActiveTab('admin-dashboard');
        showToast('Welcome back, Inspector Farah!', 'success');
        return { success: true };
      }

      if (isKnownDemo) {
        const adminUser: AuthUser = {
          id: 'admin-1',
          name: extra?.name || 'AeroDrive Operations Admin',
          email: 'admin@aerodrive.my',
          role: 'admin',
          adminLevel: 'Super Admin',
        };
        setCurrentUser(adminUser);
        setActiveTab('admin-dashboard');
        showToast('Welcome to AeroDrive Operations Admin Portal', 'success');
        return { success: true };
      }

      // Check remote Supabase if connected
      if (isSupabaseConfigured() && email && password) {
        const dbRes = await loginUserFromSupabase(email, password, 'admin');
        if (dbRes.success && dbRes.user) {
          const adminUser: AuthUser = {
            id: dbRes.user.id,
            name: dbRes.user.name,
            email: dbRes.user.email,
            role: 'admin',
            adminLevel: dbRes.user.adminLevel || 'Operations Admin',
          };
          setCurrentUser(adminUser);
          setActiveTab('admin-dashboard');
          showToast(`Welcome, ${adminUser.name}!`, 'success');
          return { success: true };
        }
      }

      showToast('Invalid administrator credentials. Public registration is disabled for admin accounts.', 'error');
      return { success: false, error: 'Invalid administrator credentials. Access restricted.' };
    } else {
      // Customer Login - Strictly validated against registered accounts
      if (!cleanEmail || !password || password.trim() === '') {
        showToast('Please enter both your registered email and password.', 'error');
        return { 
          success: false, 
          error: 'Email and password are required. If you do not have an account yet, please register.' 
        };
      }

      // 1. Match against registered users (in-memory & local cache)
      const localCust = users.find(u => u.role === 'customer' && u.email.toLowerCase() === cleanEmail);
      if (localCust) {
        if (localCust.password !== password) {
          showToast('Incorrect password for this customer account.', 'error');
          return { success: false, error: 'Incorrect password. Please verify your credentials and try again.' };
        }
        const custUser: AuthUser = {
          id: localCust.id,
          name: localCust.name,
          email: localCust.email,
          role: 'customer',
          phone: localCust.phone,
          ic: localCust.ic,
          licenseNumber: localCust.licenseNumber,
        };
        setCurrentUser(custUser);
        setCustomerProfile({
          id: custUser.id,
          name: custUser.name,
          email: custUser.email,
          phone: custUser.phone || '',
          ic: custUser.ic || '',
          licenseNumber: custUser.licenseNumber || '',
        });
        setActiveTab('browse');
        showToast(`Welcome back, ${custUser.name}!`, 'success');
        return { success: true };
      }

      // 2. Match in Supabase database (if configured)
      if (isSupabaseConfigured()) {
        const dbRes = await loginUserFromSupabase(cleanEmail, password, 'customer');
        if (dbRes.success && dbRes.user) {
          const custUser: AuthUser = {
            id: dbRes.user.id,
            name: dbRes.user.name,
            email: dbRes.user.email,
            role: 'customer',
            phone: dbRes.user.phone,
            ic: dbRes.user.ic,
            licenseNumber: dbRes.user.licenseNumber,
          };
          setUsers(prev => {
            if (prev.some(u => u.id === custUser.id || u.email.toLowerCase() === cleanEmail)) return prev;
            return [...prev, {
              id: custUser.id,
              name: custUser.name,
              email: custUser.email,
              role: 'customer',
              phone: custUser.phone || '',
              ic: custUser.ic || '',
              licenseNumber: custUser.licenseNumber || '',
              password: password,
              createdAt: new Date().toISOString(),
            }];
          });
          setCurrentUser(custUser);
          setCustomerProfile({
            id: custUser.id,
            name: custUser.name,
            email: custUser.email,
            phone: custUser.phone || '',
            ic: custUser.ic || '',
            licenseNumber: custUser.licenseNumber || '',
          });
          setActiveTab('browse');
          showToast(`Welcome back, ${custUser.name}!`, 'success');
          return { success: true };
        } else if (dbRes.error && !dbRes.error.toLowerCase().includes('not found') && !dbRes.error.toLowerCase().includes('no user')) {
          showToast(dbRes.error, 'error');
          return { success: false, error: dbRes.error };
        }
      }

      // 3. Reject any unregistered email
      showToast('Account not found. Please register as a driver first.', 'error');
      return { 
        success: false, 
        error: `No driver account found with email "${cleanEmail}". Please click "Register New Account" to create your driver profile first.` 
      };
    }
  };

  const registerUser = async (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    ic: string;
    licenseNumber: string;
  }): Promise<{ success: boolean; error?: string; user?: AuthUser }> => {
    const cleanEmail = userData.email.trim().toLowerCase();

    // Check duplicate in local users
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      showToast('An account with this email already exists. Please sign in.', 'error');
      return { success: false, error: 'This email is already registered.' };
    }

    const newRecord: AppUserRecord = {
      id: `cust-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: userData.name.trim(),
      email: cleanEmail,
      password: userData.password,
      role: 'customer',
      phone: userData.phone.trim(),
      ic: userData.ic.trim(),
      licenseNumber: userData.licenseNumber.trim(),
      createdAt: new Date().toISOString(),
    };

    // Sync to Supabase if configured
    if (isSupabaseConfigured()) {
      try {
        const dbRes = await registerUserInSupabase(newRecord);
        if (!dbRes.success && dbRes.error) {
          showToast(dbRes.error, 'error');
          return { success: false, error: dbRes.error };
        }
      } catch (err: any) {
        console.warn('Supabase registration sync warning:', err);
      }
    }

    // Save to local state
    setUsers(prev => [newRecord, ...prev]);

    // Auto login as newly registered customer
    const authUser: AuthUser = {
      id: newRecord.id,
      name: newRecord.name,
      email: newRecord.email,
      role: 'customer',
      phone: newRecord.phone,
      ic: newRecord.ic,
      licenseNumber: newRecord.licenseNumber,
    };

    setCurrentUser(authUser);
    setCustomerProfile({
      id: authUser.id,
      name: authUser.name,
      email: authUser.email,
      phone: authUser.phone || '',
      ic: authUser.ic || '',
      licenseNumber: authUser.licenseNumber || '',
    });
    setActiveTab('browse');

    showToast(`Account registered successfully! Welcome to AeroDrive, ${authUser.name}.`, 'success');
    return { success: true, user: authUser };
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveTab('browse');
    showToast('Signed out of AeroDrive', 'info');
  };

  const updateCustomerProfile = (updates: Partial<CustomerProfile>) => {
    setCustomerProfile(prev => ({ ...prev, ...updates }));
    showToast('Customer profile updated', 'success');
  };

  const openChatToP2PForm = () => {
    setIsChatOpen(true);
  };

  // Vehicle operations
  const addVehicle = (vehicleData: Omit<Vehicle, 'id' | 'createdAt'>): Vehicle => {
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `veh-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setVehicles(prev => [newVehicle, ...prev]);
    syncVehicleToSupabase(newVehicle).catch(console.error);
    showToast(`Vehicle ${newVehicle.name} added to catalog`, 'success');
    return newVehicle;
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    setVehicles(prev => {
      const next = prev.map(v => v.id === id ? { ...v, ...updates } : v);
      const target = next.find(v => v.id === id);
      if (target) {
        syncVehicleToSupabase(target).catch(console.error);
      }
      return next;
    });
    showToast('Vehicle details updated', 'success');
  };

  const deleteVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    deleteVehicleFromSupabase(id).catch(console.error);
    showToast('Vehicle removed from catalog', 'info');
  };

  const updateHostBlackoutDates = (vehicleId: string, blackoutDates: string[], availableDaysPerMonth?: number) => {
    setVehicles(prev => {
      const next = prev.map(v => {
        if (v.id === vehicleId) {
          const updated = {
            ...v,
            blackoutDates,
            ...(availableDaysPerMonth !== undefined ? { availableDaysPerMonth } : {})
          };
          syncVehicleToSupabase(updated).catch(console.error);
          return updated;
        }
        return v;
      });
      return next;
    });
    showToast('Host availability calendar & blackout dates updated', 'success');
  };

  // Automatic Booking Conflict Prevention (FR09 & FR10) + P2P Host Blackout Checking
  const checkVehicleAvailability = (
    vehicleId: string, 
    startDate: string, 
    endDate: string,
    excludeBookingId?: string
  ): { 
    isAvailable: boolean; 
    conflictingBooking?: Booking;
    isBlackoutConflict?: boolean;
    blackoutDatesMatched?: string[];
  } => {
    if (!startDate || !endDate) return { isAvailable: true };

    const reqStart = new Date(startDate).getTime();
    const reqEnd = new Date(endDate).getTime();

    if (reqStart > reqEnd) {
      return { isAvailable: false };
    }

    // 1. Check P2P host personal blackout dates
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (vehicle && vehicle.ownerType === 'P2P' && vehicle.blackoutDates && vehicle.blackoutDates.length > 0) {
      const matchedBlackouts: string[] = [];
      // Loop each date between startDate and endDate
      const cur = new Date(startDate);
      const end = new Date(endDate);
      while (cur <= end) {
        const dateStr = cur.toISOString().split('T')[0];
        if (vehicle.blackoutDates.includes(dateStr)) {
          matchedBlackouts.push(dateStr);
        }
        cur.setDate(cur.getDate() + 1);
      }

      if (matchedBlackouts.length > 0) {
        return {
          isAvailable: false,
          isBlackoutConflict: true,
          blackoutDatesMatched: matchedBlackouts,
        };
      }
    }

    // 2. Check overlap with existing active/confirmed bookings
    const conflict = bookings.find(b => {
      if (b.vehicleId !== vehicleId) return false;
      if (b.id === excludeBookingId) return false;
      // Cancelled or completed bookings do not block new reservations
      if (b.status === 'Cancelled' || b.status === 'Completed') return false;

      const bStart = new Date(b.startDate).getTime();
      const bEnd = new Date(b.endDate).getTime();

      // Overlap condition: reqStart <= bEnd && reqEnd >= bStart
      return reqStart <= bEnd && reqEnd >= bStart;
    });

    return {
      isAvailable: !conflict,
      conflictingBooking: conflict,
    };
  };

  // Create booking with validation
  const createBooking = (bookingData: Omit<Booking, 'id' | 'bookingCode' | 'createdAt' | 'status'>) => {
    // Conflict & Blackout check
    const availability = checkVehicleAvailability(bookingData.vehicleId, bookingData.startDate, bookingData.endDate);
    if (!availability.isAvailable) {
      if (availability.isBlackoutConflict) {
        return {
          success: false,
          error: `Host is using this personal vehicle on: ${availability.blackoutDatesMatched?.join(', ')}. Please choose other dates within host availability.`,
        };
      }
      const conflict = availability.conflictingBooking;
      return {
        success: false,
        error: `Vehicle is already booked from ${conflict?.startDate} to ${conflict?.endDate}. Please select different dates.`,
      };
    }

    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const newBooking: Booking = {
      ...bookingData,
      id: `book-${Date.now()}`,
      bookingCode: `VRB-${codeNum}`,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      summonsCheckStatus: 'Clear (0 Fines)',
    };

    setBookings(prev => [newBooking, ...prev]);
    syncBookingToSupabase(newBooking).catch(console.error);

    // Mark vehicle as rented / booked and if P2P car, deduct remaining available days
    setVehicles(prev => prev.map(v => {
      if (v.id === bookingData.vehicleId) {
        const remaining = v.ownerType === 'P2P' 
          ? Math.max(0, (v.remainingAvailableDays || 10) - bookingData.totalDays) 
          : v.remainingAvailableDays;
        return { 
          ...v, 
          availability: 'rented',
          remainingAvailableDays: remaining 
        };
      }
      return v;
    }));

    showToast(`Booking ${newBooking.bookingCode} submitted successfully! Awaiting confirmation.`, 'success');
    return { success: true, booking: newBooking };
  };

  // Host Payout Request handling
  const requestHostPayout = (data: {
    hostId: string;
    hostName: string;
    amount: number;
    bankName: 'Maybank' | 'CIMB Bank' | 'Public Bank' | 'RHB Bank' | 'Hong Leong Bank' | 'Touch n Go eWallet';
    accountNumber: string;
    accountHolder: string;
  }): { success: boolean; payout?: HostPayout; error?: string } => {
    if (data.amount <= 0) {
      showToast('Payout amount must be greater than RM 0', 'error');
      return { success: false, error: 'Amount must be greater than RM 0' };
    }

    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const refNum = Math.floor(100000 + Math.random() * 900000);
    const newPayout: HostPayout = {
      id: `payout-${Date.now()}`,
      payoutCode: `PAY-DN-${codeNum}`,
      hostId: data.hostId,
      hostName: data.hostName,
      amount: data.amount,
      bankName: data.bankName,
      accountNumber: data.accountNumber,
      accountHolder: data.accountHolder,
      status: 'Completed',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      tripCount: 1,
      referenceId: `DN-${data.bankName.slice(0, 3).toUpperCase()}-${refNum}`,
    };

    setHostPayouts(prev => [newPayout, ...prev]);
    syncPayoutToSupabase(newPayout).catch(console.error);
    showToast(`Payout of RM ${data.amount.toLocaleString()} sent via DuitNow Instant Transfer!`, 'success');
    return { success: true, payout: newPayout };
  };

  const updateBookingStatus = (id: string, status: BookingStatus, cancellationReason?: string) => {
    const targetBooking = bookings.find(b => b.id === id);
    if (targetBooking) {
      const updatedBooking = {
        ...targetBooking,
        status,
        ...(cancellationReason ? { cancellationReason } : {}),
      };
      syncBookingToSupabase(updatedBooking).catch(console.error);
    }

    setBookings(prev => prev.map(b => {
      if (b.id === id) {
        return {
          ...b,
          status,
          ...(cancellationReason ? { cancellationReason } : {}),
        };
      }
      return b;
    }));

    if (targetBooking) {
      if (status === 'Confirmed' || status === 'Active' || status === 'Pending') {
        setVehicles(prev => prev.map(v => v.id === targetBooking.vehicleId ? { ...v, availability: 'rented' } : v));
      } else if (status === 'Completed' || status === 'Cancelled') {
        setVehicles(prev => prev.map(v => v.id === targetBooking.vehicleId ? { ...v, availability: 'available' } : v));
      }
    }

    showToast(`Booking status updated to ${status}`, 'success');
  };

  const cancelBooking = (id: string, reason: string = 'Cancelled by customer') => {
    updateBookingStatus(id, 'Cancelled', reason);
  };

  // Return car with photo proof
  const submitCarReturn = (
    bookingId: string, 
    returnData: {
      returnPhotoUrl: string;
      returnMileage?: string;
      returnFuelLevel?: string;
      returnNotes?: string;
    }
  ): { success: boolean; error?: string } => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
      showToast('Booking not found', 'error');
      return { success: false, error: 'Booking not found' };
    }

    const timestamp = new Date().toISOString();

    // Update booking to Completed with photo proof attached
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status: 'Completed',
          returnPhotoUrl: returnData.returnPhotoUrl,
          returnPhotoTimestamp: timestamp,
          returnMileage: returnData.returnMileage || 'Recorded at return',
          returnFuelLevel: returnData.returnFuelLevel || 'Full (8/8)',
          returnNotes: returnData.returnNotes,
          returnInspectionStatus: 'Pending Review',
          depositStatus: 'Released (Inspection Submitted)',
        };
      }
      return b;
    }));

    const targetBooking = bookings.find(b => b.id === bookingId);
    if (targetBooking) {
      const updatedBooking = {
        ...targetBooking,
        status: 'Completed' as const,
        returnPhotoUrl: returnData.returnPhotoUrl,
        returnPhotoTimestamp: timestamp,
        returnMileage: returnData.returnMileage || 'Recorded at return',
        returnFuelLevel: returnData.returnFuelLevel || 'Full (8/8)',
        returnNotes: returnData.returnNotes,
        returnInspectionStatus: 'Pending Review' as const,
        depositStatus: 'Released (Inspection Submitted)',
      };
      syncBookingToSupabase(updatedBooking).catch(console.error);
    }

    // Free up vehicle back to available
    setVehicles(prev => prev.map(v => {
      if (v.id === booking.vehicleId) {
        const updated = {
          ...v,
          availability: 'available' as const,
        };
        syncVehicleToSupabase(updated).catch(console.error);
        return updated;
      }
      return v;
    }));

    // Post an automated return proof record to live chat with attached photo
    const returnChatMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: customerProfile.id,
      senderName: customerProfile.name,
      senderRole: 'customer',
      content: `📸 Car Return Proof Uploaded for Booking ${booking.bookingCode} (${booking.vehicleName} - Plate: ${booking.vehiclePlate}). Return Location: ${booking.pickupLocation}. Mileage: ${returnData.returnMileage || 'Recorded'}. Fuel: ${returnData.returnFuelLevel || 'Full'}.${returnData.returnNotes ? ` Notes: "${returnData.returnNotes}"` : ''}`,
      timestamp,
      imageUrl: returnData.returnPhotoUrl,
    };
    setChatMessages(prev => [...prev, returnChatMsg]);
    syncChatToSupabase(returnChatMsg).catch(console.error);

    showToast(`Car returned successfully! Photo proof submitted for ${booking.bookingCode}.`, 'success');
    return { success: true };
  };

  const verifyReturnInspection = (bookingId: string) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        const updated = {
          ...b,
          returnInspectionStatus: 'Verified & Deposit Released' as const,
          depositStatus: 'Released',
          summonsCheckStatus: 'Clear (0 Fines)',
        };
        syncBookingToSupabase(updated).catch(console.error);
        return updated;
      }
      return b;
    }));
    showToast('Return photo inspection approved! Security deposit fully released.', 'success');
  };

  // Live Chat and P2P Car Rental Proposal
  const sendChatMessage = (
    content: string, 
    isP2PProposal = false, 
    p2pData?: P2PProposalData,
    imageUrl?: string
  ) => {
    const isCustomer = currentRole === 'customer';
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: isCustomer ? customerProfile.id : 'admin',
      senderName: isCustomer ? customerProfile.name : 'AeroDrive Admin Desk',
      senderRole: isCustomer ? 'customer' : 'admin',
      content,
      imageUrl,
      timestamp: new Date().toISOString(),
      isP2PProposal,
      p2pData,
      proposalStatus: isP2PProposal ? 'pending' : undefined,
    };

    setChatMessages(prev => [...prev, newMsg]);
    syncChatToSupabase(newMsg).catch(console.error);

    // If customer submitted a P2P Proposal, simulate instant admin notification / automatic confirmation
    if (isCustomer && isP2PProposal && p2pData) {
      showToast('P2P Rental application submitted to Admin!', 'success');
      setTimeout(() => {
        const adminReceiptMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          senderId: 'admin',
          senderName: 'AeroDrive Verification Desk',
          senderRole: 'admin',
          content: `🚗 Hello ${p2pData.ownerName}! We have received your P2P listing proposal for the ${p2pData.year} ${p2pData.make} ${p2pData.model} (Plate: ${p2pData.plateNumber}) at RM ${p2pData.dailyRate}/day. Our fleet administration team is reviewing the road tax, mechanical spec (${p2pData.horsepower} HP), and insurance terms right now.`,
          timestamp: new Date().toISOString(),
        };
        setChatMessages(curr => [...curr, adminReceiptMsg]);
        syncChatToSupabase(adminReceiptMsg).catch(console.error);
      }, 900);
    } else if (isCustomer && !isP2PProposal) {
      // General customer support auto-reply if admin not active
      setTimeout(() => {
        const supportReplies = [
          "Thank you for contacting AeroDrive! An administrator is reviewing your inquiry. Feel free to ask about our deposit terms, free delivery in KL, or P2P vehicle listings.",
          "Noted! All our company fleet and verified P2P cars come with 24/7 roadside assistance across Peninsular Malaysia.",
          "Our rental rates include comprehensive insurance. Feel free to browse our catalogue or submit your personal car using the 'Rent Out Your Car (P2P)' option above!"
        ];
        const randomReply = supportReplies[Math.floor(Math.random() * supportReplies.length)];
        const replyMsg: ChatMessage = {
          id: `msg-${Date.now() + 2}`,
          senderId: 'admin',
          senderName: 'AeroDrive Customer Care',
          senderRole: 'admin',
          content: randomReply,
          timestamp: new Date().toISOString(),
        };
        setChatMessages(curr => [...curr, replyMsg]);
        syncChatToSupabase(replyMsg).catch(console.error);
      }, 1200);
    }
  };

  const sendAdminReply = (content: string, imageUrl?: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'admin',
      senderName: 'AeroDrive Operations Desk',
      senderRole: 'admin',
      content,
      imageUrl,
      timestamp: new Date().toISOString(),
    };
    setChatMessages(prev => [...prev, newMsg]);
    syncChatToSupabase(newMsg).catch(console.error);
  };

  // Admin approves P2P Proposal directly from Chat or Admin Desk
  const approveP2PProposal = (messageId: string): { success: boolean; vehicle?: Vehicle } => {
    const targetMsg = chatMessages.find(m => m.id === messageId);
    if (!targetMsg || !targetMsg.p2pData) {
      showToast('Proposal data not found', 'error');
      return { success: false };
    }

    const data = targetMsg.p2pData;

    // Determine tags
    const budgetTags: BudgetTag[] = [];
    if (data.dailyRate < 100) budgetTags.push('Under RM100/day');
    if (data.dailyRate <= 120) budgetTags.push('Economy');
    if (data.dailyRate <= 70) budgetTags.push('Lowest Price');

    const perfTags: PerformanceTag[] = [...(data.performanceTags || [])];
    if (data.horsepower >= 200 && !perfTags.includes('High Horsepower')) {
      perfTags.push('High Horsepower');
    }

    let ageTag: VehicleAgeTag | undefined = undefined;
    const currentYear = new Date().getFullYear();
    if (currentYear - data.year <= 3) {
      ageTag = 'New Cars (<3 yrs)';
    } else if (currentYear - data.year >= 20) {
      ageTag = 'Classic/Vintage';
    }

    const newVehicle: Vehicle = {
      id: `veh-p2p-${Date.now()}`,
      name: `${data.make} ${data.model}`,
      make: data.make,
      model: data.model,
      year: data.year,
      category: data.category,
      transmission: data.transmission,
      fuelType: data.fuelType,
      seats: data.seats,
      horsepower: data.horsepower,
      dailyRate: data.dailyRate,
      description: data.description || `Personally owned ${data.make} ${data.model} offered for rent by verified host ${data.ownerName}.`,
      imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80',
      plateNumber: data.plateNumber,
      ownerType: 'P2P',
      ownerName: `${data.ownerName} (Verified Host)`,
      ownerPhone: data.ownerPhone,
      ownerEmail: data.ownerEmail,
      availability: 'available',
      performanceTags: perfTags,
      budgetTags: budgetTags,
      ageTag: ageTag,
      location: data.location || 'UCSI University South Wing Campus (Cheras, KL)',
      universityCampus: 'UCSI University (Cheras Campus)',
      isNearUniversity: true,
      availableDaysPerMonth: 12,
      remainingAvailableDays: 12,
      blackoutDates: [],
      availabilityScheduleNote: '12 days/mo quota • Host approved via Operations Desk',
      mileage: 'Verified by Host',
      features: ['P2P Host Handover', 'Clean & Sanitized', 'Comprehensive Insurance Cover', 'Reverse Sensors', 'Campus Gate Meetup'],
      createdAt: new Date().toISOString(),
    };

    // Add to live vehicles
    setVehicles(prev => [newVehicle, ...prev]);
    syncVehicleToSupabase(newVehicle).catch(console.error);

    // Update message state
    setChatMessages(prev => prev.map(m => {
      if (m.id === messageId) {
        return {
          ...m,
          proposalStatus: 'approved',
          associatedVehicleId: newVehicle.id,
        };
      }
      return m;
    }));

    // Post celebration message in chat
    const approvalNotice: ChatMessage = {
      id: `msg-${Date.now() + 10}`,
      senderId: 'admin',
      senderName: 'AeroDrive Operations Desk',
      senderRole: 'admin',
      content: `🎉 CONGRATULATIONS! Your vehicle "${newVehicle.name}" (Plate: ${newVehicle.plateNumber}) has been officially APPROVED by Admin! It is now published live on our public catalogue under "P2P Cars" at RM ${newVehicle.dailyRate}/day. Renters can now book your car directly.`,
      timestamp: new Date().toISOString(),
    };
    setChatMessages(curr => [...curr, approvalNotice]);

    showToast(`P2P Car "${newVehicle.name}" approved and published to catalog!`, 'success');
    return { success: true, vehicle: newVehicle };
  };

  const rejectP2PProposal = (messageId: string, reason: string = 'Vehicle inspection criteria or documentation requirements not met.') => {
    setChatMessages(prev => prev.map(m => {
      if (m.id === messageId) {
        return {
          ...m,
          proposalStatus: 'rejected',
        };
      }
      return m;
    }));

    const rejectionNotice: ChatMessage = {
      id: `msg-${Date.now() + 5}`,
      senderId: 'admin',
      senderName: 'AeroDrive Operations Desk',
      senderRole: 'admin',
      content: `⚠️ Your P2P rental listing proposal was not approved at this time. Reason: ${reason}. You may re-apply with updated photos or documentation.`,
      timestamp: new Date().toISOString(),
    };
    setChatMessages(curr => [...curr, rejectionNotice]);
    showToast('P2P proposal rejected', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        vehicles,
        bookings,
        chatMessages,
        hostPayouts,
        users,
        currentUser,
        currentRole,
        setCurrentRole,
        login,
        registerUser,
        logout,
        customerProfile,
        updateCustomerProfile,
        activeTab,
        setActiveTab,
        isChatOpen,
        setIsChatOpen,
        openChatToP2PForm,
        isAndroidGuideOpen,
        setIsAndroidGuideOpen,
        selectedVehicleForDetails,
        setSelectedVehicleForDetails,
        selectedVehicleForBooking,
        setSelectedVehicleForBooking,
        isAddVehicleModalOpen,
        setIsAddVehicleModalOpen,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        updateHostBlackoutDates,
        createBooking,
        updateBookingStatus,
        cancelBooking,
        submitCarReturn,
        verifyReturnInspection,
        checkVehicleAvailability,
        requestHostPayout,
        sendChatMessage,
        sendAdminReply,
        approveP2PProposal,
        rejectP2PProposal,
        isSupabaseModalOpen,
        setIsSupabaseModalOpen,
        isSupabaseConnected,
        setVehiclesFromSupabase,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
