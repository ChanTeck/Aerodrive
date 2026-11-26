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
  HostPayout
} from '../types';
import { INITIAL_VEHICLES, INITIAL_BOOKINGS, INITIAL_CHAT_MESSAGES, INITIAL_HOST_PAYOUTS } from '../data/mockVehicles';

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
  currentUser: AuthUser | null;
  currentRole: AuthRole;
  setCurrentRole: (role: AuthRole) => void;
  login: (role: AuthRole, email?: string, password?: string, extra?: Partial<AuthUser>) => { success: boolean; error?: string };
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
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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

  // Authentication methods
  const login = (role: AuthRole, email?: string, password?: string, extra?: Partial<AuthUser>): { success: boolean; error?: string } => {
    if (role === 'admin') {
      // Validate admin password if entered
      if (password && password !== 'admin123' && password !== 'admin') {
        showToast('Invalid administrator password. (Demo passcode is admin123)', 'error');
        return { success: false, error: 'Invalid password. Demo passcode is admin123' };
      }
      const adminUser: AuthUser = {
        id: 'admin-1',
        name: extra?.name || 'AeroDrive Operations Admin',
        email: email || 'admin@aerodrive.my',
        role: 'admin',
        adminLevel: 'Super Admin',
      };
      setCurrentUser(adminUser);
      setActiveTab('admin-dashboard');
      showToast('Welcome to AeroDrive Operations Admin Portal', 'success');
      return { success: true };
    } else {
      // Customer Login
      const custUser: AuthUser = {
        id: extra?.id || 'cust-1',
        name: extra?.name || (email ? email.split('@')[0] : 'Ahmad Faiz'),
        email: email || 'ahmad.faiz@example.com',
        role: 'customer',
        phone: extra?.phone || '+60 12-345 6789',
        ic: extra?.ic || '950612-10-5431',
        licenseNumber: extra?.licenseNumber || 'D-882341',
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
    showToast(`Vehicle ${newVehicle.name} added to catalog`, 'success');
    return newVehicle;
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, ...updates } : v));
    showToast('Vehicle details updated', 'success');
  };

  const deleteVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    showToast('Vehicle removed from catalog', 'info');
  };

  const updateHostBlackoutDates = (vehicleId: string, blackoutDates: string[], availableDaysPerMonth?: number) => {
    setVehicles(prev => prev.map(v => {
      if (v.id === vehicleId) {
        return {
          ...v,
          blackoutDates,
          ...(availableDaysPerMonth !== undefined ? { availableDaysPerMonth } : {})
        };
      }
      return v;
    }));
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
    showToast(`Payout of RM ${data.amount.toLocaleString()} sent via DuitNow Instant Transfer!`, 'success');
    return { success: true, payout: newPayout };
  };

  const updateBookingStatus = (id: string, status: BookingStatus, cancellationReason?: string) => {
    const targetBooking = bookings.find(b => b.id === id);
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

    // Free up vehicle back to available
    setVehicles(prev => prev.map(v => {
      if (v.id === booking.vehicleId) {
        return {
          ...v,
          availability: 'available',
        };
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

    showToast(`Car returned successfully! Photo proof submitted for ${booking.bookingCode}.`, 'success');
    return { success: true };
  };

  const verifyReturnInspection = (bookingId: string) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          returnInspectionStatus: 'Verified & Deposit Released',
          depositStatus: 'Released',
          summonsCheckStatus: 'Clear (0 Fines)',
        };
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
        currentUser,
        currentRole,
        setCurrentRole,
        login,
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
