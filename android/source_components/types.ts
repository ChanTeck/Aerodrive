export type AuthRole = 'customer' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  phone?: string;
  ic?: string;
  licenseNumber?: string;
  adminLevel?: string;
}

export interface AppUserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AuthRole;
  phone?: string;
  ic?: string;
  licenseNumber?: string;
  adminLevel?: string;
  createdAt: string;
}

export type VehicleCategory = 
  | 'Sedan' 
  | 'SUV' 
  | 'Hatchback' 
  | 'MPV/Van' 
  | 'Coupe' 
  | 'Pickup Truck';

export type Transmission = 'Automatic' | 'Manual';

export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric (EV)';

export type PerformanceTag = 'Luxury' | 'Sports Car' | 'High Horsepower';

export type BudgetTag = 'Under RM100/day' | 'Economy' | 'Lowest Price';

export type VehicleAgeTag = 'New Cars (<3 yrs)' | 'Classic/Vintage';

export type OwnerType = 'Company' | 'P2P';

export type VehicleAvailability = 'available' | 'rented' | 'maintenance';

export interface Vehicle {
  id: string;
  name: string;
  make: string;
  model: string;
  year: number;
  category: VehicleCategory;
  transmission: Transmission;
  fuelType: FuelType;
  seats: number;
  horsepower: number; // HP
  dailyRate: number; // in RM
  description: string;
  imageUrl: string;
  additionalImages?: string[];
  plateNumber: string;
  ownerType: OwnerType;
  ownerName?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  availability: VehicleAvailability;
  performanceTags: PerformanceTag[];
  budgetTags: BudgetTag[];
  ageTag?: VehicleAgeTag;
  location: string;
  universityCampus?: string; // Near Malaysian university (e.g. UM, Sunway, UiTM)
  isNearUniversity?: boolean;
  availableDaysPerMonth?: number; // P2P availability quota (e.g. 10-15 days/month)
  remainingAvailableDays?: number; // Remaining days available for rent this month
  blackoutDates?: string[]; // Specific dates blocked out by host for personal commute (YYYY-MM-DD)
  availabilityScheduleNote?: string; // e.g. "Available Fri–Sun only • Owner commutes Mon–Thu"
  mileage: string;
  features: string[];
  createdAt: string;
}

export type BookingStatus = 
  | 'Pending' 
  | 'Confirmed' 
  | 'Active' 
  | 'Completed' 
  | 'Cancelled';

export type PaymentMethod = 'tng' | 'fpx' | 'duitnow' | 'card';

export type MalaysianPaymentMethod = 
  | 'DuitNow QR'
  | 'FPX Online Banking'
  | 'Touch n Go eWallet'
  | 'Credit/Debit Card'
  | 'Cash on Delivery';

export type DepositHandlingType = 
  | 'Pre-Authorization Hold'
  | 'Paid Refundable Deposit';

export interface Booking {
  id: string;
  bookingCode: string;
  vehicleId: string;
  vehicleName: string;
  vehiclePlate: string;
  vehicleImage: string;
  vehicleOwnerType: OwnerType;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerIC: string;
  licenseNumber: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  startTime?: string; // e.g. "09:00 AM" (Custom company car pickup hour)
  endTime?: string; // e.g. "06:00 PM"
  durationHours?: number;
  extraHoursFee?: number;
  totalDays: number;
  dailyRate: number;
  subtotal: number;
  insuranceFee: number;
  securityDeposit: number;
  totalAmount: number;
  paymentMethod?: MalaysianPaymentMethod | PaymentMethod | string;
  paymentMethodName?: string; // e.g. "Touch 'n Go eWallet", "Maybank2u FPX"
  depositHandling?: DepositHandlingType | 'pre_auth_hold' | 'paid_upfront';
  depositStatus?: 'Pre-authorized' | 'Held' | 'Released' | 'Pre-Auth Held' | 'Collected (Pending Return Check)' | string;
  depositReleaseDate?: string;
  summonsCheckStatus?: 'Clear (0 Fines)' | 'Checking JPJ/PDRM' | string;
  status: BookingStatus;
  createdAt: string;
  pickupLocation: string;
  notes?: string;
  cancellationReason?: string;
  returnPhotoUrl?: string;
  returnPhotoTimestamp?: string;
  returnMileage?: string;
  returnFuelLevel?: string;
  returnNotes?: string;
  returnInspectionStatus?: 'Pending Review' | 'Verified & Deposit Released' | 'Needs Follow-up';
}

export interface HostPayout {
  id: string;
  payoutCode: string;
  hostId: string;
  hostName: string;
  amount: number; // in RM
  bankName: 'Maybank' | 'CIMB Bank' | 'Public Bank' | 'RHB Bank' | 'Hong Leong Bank' | 'Touch n Go eWallet';
  accountNumber: string;
  accountHolder: string;
  status: 'Completed' | 'Processing' | 'Pending';
  createdAt: string;
  completedAt?: string;
  tripCount: number;
  referenceId: string;
}

export interface P2PProposalData {
  make: string;
  model: string;
  year: number;
  category: VehicleCategory;
  transmission: Transmission;
  fuelType: FuelType;
  seats: number;
  horsepower: number;
  dailyRate: number;
  plateNumber: string;
  location: string;
  description: string;
  imageUrl: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  performanceTags: PerformanceTag[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'admin' | 'system';
  content: string;
  timestamp: string;
  imageUrl?: string;
  isP2PProposal?: boolean;
  p2pData?: P2PProposalData;
  proposalStatus?: 'pending' | 'approved' | 'rejected';
  associatedVehicleId?: string;
}

export interface FilterState {
  searchQuery: string;
  minPrice: number;
  maxPrice: number;
  categories: VehicleCategory[];
  transmissions: Transmission[];
  fuelTypes: FuelType[];
  performance: PerformanceTag[];
  budgetPicks: BudgetTag[];
  vehicleAge: VehicleAgeTag[];
  ownerType: 'All' | 'Company' | 'P2P';
  nearUniversitiesOnly: boolean;
  startDate: string;
  endDate: string;
  sortBy: 'price_asc' | 'price_desc' | 'popular' | 'newest' | 'horsepower_desc';
}
