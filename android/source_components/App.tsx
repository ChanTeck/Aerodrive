import React, { useState, useMemo } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './components/LoginPage';
import { VehicleFilterBar } from './components/VehicleFilterBar';
import { VehicleCard } from './components/VehicleCard';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { BookingModal } from './components/BookingModal';
import { AddVehicleModal } from './components/AddVehicleModal';
import { LiveChatWidget } from './components/LiveChatWidget';
import { CustomerBookingsView } from './components/CustomerBookingsView';
import { AdminDashboard } from './components/AdminDashboard';
import { HostPortalView } from './components/HostPortalView';
import { AndroidStudioGuideModal } from './components/AndroidStudioGuideModal';
import { SupabaseModal } from './components/SupabaseModal';
import { FilterState, Vehicle } from './types';
import { 
  Car, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Building2, 
  MessageSquare, 
  SlidersHorizontal,
  Info,
  Calendar,
  Code2,
  Database
} from 'lucide-react';

const MainContent: React.FC = () => {
  const { 
    vehicles, 
    bookings,
    activeTab, 
    setActiveTab, 
    selectedVehicleForDetails, 
    setSelectedVehicleForDetails,
    selectedVehicleForBooking,
    setSelectedVehicleForBooking,
    isAddVehicleModalOpen,
    setIsAddVehicleModalOpen,
    isSupabaseModalOpen,
    setIsSupabaseModalOpen,
    openChatToP2PForm,
    setIsAndroidGuideOpen,
    toast,
    currentUser,
    currentRole
  } = useApp();

  // Filter State
  const [filter, setFilter] = useState<FilterState>({
    searchQuery: '',
    minPrice: 50,
    maxPrice: 1000,
    categories: [],
    transmissions: [],
    fuelTypes: [],
    performance: [],
    budgetPicks: [],
    vehicleAge: [],
    ownerType: 'All',
    nearUniversitiesOnly: false,
    startDate: '',
    endDate: '',
    sortBy: 'popular',
  });

  // Booking modal prefill states
  const [bookingPrefill, setBookingPrefill] = useState<{
    startDate: string;
    endDate: string;
    includeCDW: boolean;
  }>({
    startDate: '',
    endDate: '',
    includeCDW: true,
  });

  // Total available vehicles count for customer (excluding booked cars) vs total for admin
  const totalCatalogCount = useMemo(() => {
    if (currentRole === 'customer') {
      return vehicles.filter(v => {
        const isBooked = v.availability === 'rented' || 
          bookings.some(b => b.vehicleId === v.id && (b.status === 'Active' || b.status === 'Confirmed' || b.status === 'Pending'));
        return !isBooked;
      }).length;
    }
    return vehicles.length;
  }, [vehicles, bookings, currentRole]);

  // Filter vehicles
  const filteredVehicles = useMemo(() => {
    const currentYear = new Date().getFullYear();

    return vehicles.filter(v => {
      // 0. Booked Car Visibility Logic:
      // Booked cars are NOT visible to customers, and only visible to admin
      const isBooked = v.availability === 'rented' || 
        bookings.some(b => b.vehicleId === v.id && (b.status === 'Active' || b.status === 'Confirmed' || b.status === 'Pending'));

      if (currentRole === 'customer' && isBooked) {
        return false;
      }

      // 1. Search Query
      if (filter.searchQuery.trim()) {
        const q = filter.searchQuery.toLowerCase();
        const matches = 
          v.name.toLowerCase().includes(q) ||
          v.make.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.location.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          v.plateNumber.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // 2. Price Slider (Daily Rate)
      if (v.dailyRate < filter.minPrice) return false;
      if (filter.maxPrice < 1000 && v.dailyRate > filter.maxPrice) return false;

      // 3. Category
      if (filter.categories.length > 0 && !filter.categories.includes(v.category)) {
        return false;
      }

      // 4. Transmission
      if (filter.transmissions.length > 0 && !filter.transmissions.includes(v.transmission)) {
        return false;
      }

      // 5. Fuel Type
      if (filter.fuelTypes.length > 0 && !filter.fuelTypes.includes(v.fuelType)) {
        return false;
      }

      // 6. Performance Tags (Luxury, Sports Car, High Horsepower)
      if (filter.performance.length > 0) {
        const hasPerfTag = filter.performance.some(tag => v.performanceTags.includes(tag));
        if (!hasPerfTag) return false;
      }

      // 7. Budget Picks (Under RM100/day, Economy, Lowest Price)
      if (filter.budgetPicks.length > 0) {
        const hasBudgetTag = filter.budgetPicks.some(tag => v.budgetTags.includes(tag));
        if (!hasBudgetTag) return false;
      }

      // 8. Vehicle Age Tag (New Cars <3 yrs, Classic/Vintage)
      if (filter.vehicleAge.length > 0) {
        if (!v.ageTag || !filter.vehicleAge.includes(v.ageTag)) {
          return false;
        }
      }

      // 9. Owner Type (All / Company / P2P)
      if (filter.ownerType !== 'All') {
        if (v.ownerType !== filter.ownerType) {
          return false;
        }
      }

      // 10. Near Universities Only (P2P campus hubs)
      if (filter.nearUniversitiesOnly) {
        if (!v.isNearUniversity && !v.universityCampus) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (filter.sortBy === 'price_asc') return a.dailyRate - b.dailyRate;
      if (filter.sortBy === 'price_desc') return b.dailyRate - a.dailyRate;
      if (filter.sortBy === 'horsepower_desc') return b.horsepower - a.horsepower;
      if (filter.sortBy === 'newest') return b.year - a.year;
      return 0; // popular / default order
    });
  }, [vehicles, bookings, currentRole, filter]);

  const handleBookNow = (vehicle: Vehicle) => {
    setBookingPrefill({
      startDate: filter.startDate,
      endDate: filter.endDate,
      includeCDW: true,
    });
    setSelectedVehicleForBooking(vehicle);
  };

  const handleBookFromModal = (vehicle: Vehicle) => {
    setSelectedVehicleForDetails(null);
    setBookingPrefill({
      startDate: filter.startDate,
      endDate: filter.endDate,
      includeCDW: true,
    });
    setSelectedVehicleForBooking(vehicle);
  };

  // IF NOT AUTHENTICATED: Display Dedicated AeroDrive Login Page
  if (!currentUser) {
    return (
      <>
        <LoginPage />
        
        {/* Floating Toast Notification */}
        {toast && (
          <div 
            id="app-toast-auth"
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-bounce border ${
              toast.type === 'success' ? 'bg-emerald-950 text-emerald-200 border-emerald-500/40' :
              toast.type === 'error' ? 'bg-red-950 text-red-200 border-red-500/40' :
              'bg-slate-900 text-slate-200 border-slate-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toast.message}</span>
          </div>
        )}
      </>
    );
  }

  // IF AUTHENTICATED: Render Dedicated Customer or Admin Portal
  const isCustomer = currentRole === 'customer';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Dynamic Role-Aware Navbar */}
      <Navbar />

      {/* Floating Toast Notification */}
      {toast && (
        <div 
          id="app-toast"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-bounce border ${
            toast.type === 'success' ? 'bg-emerald-950 text-emerald-200 border-emerald-500/40' :
            toast.type === 'error' ? 'bg-red-950 text-red-200 border-red-500/40' :
            'bg-slate-900 text-slate-200 border-slate-700'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        
        {/* ============================================================ */}
        {/* SCENARIO A: LOGGED IN AS ADMINISTRATOR (Admin Desk View)     */}
        {/* ============================================================ */}
        {!isCustomer && (
          <div className="space-y-6">
            <AdminDashboard />
          </div>
        )}

        {/* ============================================================ */}
        {/* SCENARIO B: LOGGED IN AS CUSTOMER (Customer Portal View)     */}
        {/* ============================================================ */}
        {isCustomer && (
          <>
            {/* VIEW 1: BROWSE FLEET */}
            {activeTab === 'browse' && (
              <div className="space-y-6">
                
                {/* Hero / Quick Booking Pitch */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
                  <div className="relative z-10 max-w-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                        AERODRIVE MALAYSIA
                      </span>
                      <span className="text-xs text-amber-400 font-medium">
                        Instant Online Booking &amp; P2P Host Rentals
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                      Drive Verified Company Fleet or Rent from Trusted Personal Hosts
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                      From RM 65/day economy runabouts to luxury sports cars and 7-seater MPVs. Transparent pricing with Collision Damage Waiver (CDW) and dynamic conflict protection.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-5 text-xs text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Zero Hidden Fees</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Comprehensive Insurance</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>24/7 Roadside Assistance</span>
                      </div>
                    </div>
                  </div>

                  {/* Decorative background glow */}
                  <div className="absolute -right-16 -top-16 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                </div>

                {/* Filter and Search Bar */}
                <VehicleFilterBar
                  filter={filter}
                  setFilter={setFilter}
                  totalCount={totalCatalogCount}
                  filteredCount={filteredVehicles.length}
                />

                {/* Catalog Grid */}
                {filteredVehicles.length === 0 ? (
                  <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-12 text-center text-slate-400 space-y-3">
                    <Car className="w-12 h-12 mx-auto text-slate-600" />
                    <h3 className="text-base font-bold text-white">No vehicles found matching your criteria</h3>
                    <p className="text-xs max-w-md mx-auto">
                      Try adjusting your price range, fuel category, or clearing one of the filters to see more available cars.
                    </p>
                    <button
                      onClick={() => setFilter({
                        searchQuery: '',
                        minPrice: 50,
                        maxPrice: 1000,
                        categories: [],
                        transmissions: [],
                        fuelTypes: [],
                        performance: [],
                        budgetPicks: [],
                        vehicleAge: [],
                        ownerType: 'All',
                        startDate: '',
                        endDate: '',
                        sortBy: 'popular',
                      })}
                      className="mt-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold transition-colors"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredVehicles.map(vehicle => (
                      <VehicleCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        onSelectDetails={setSelectedVehicleForDetails}
                        onBookNow={handleBookNow}
                        selectedStartDate={filter.startDate}
                        selectedEndDate={filter.endDate}
                      />
                    ))}
                  </div>
                )}

                {/* P2P Personal Car Callout Banner */}
                <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-emerald-500/30 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 font-bold shadow-md">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Own a personal car you don't drive every day?</h3>
                      <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                        AeroDrive P2P connects verified Malaysian car owners with trustworthy renters. We provide comprehensive commercial coverage, secure digital deposits, and instant booking coordination. Contact admin in live chat to list your car now!
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={openChatToP2PForm}
                    className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shrink-0 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Chat Admin to List My Car</span>
                  </button>
                </div>

              </div>
            )}

            {/* VIEW 2: MY BOOKINGS (Customer View) */}
            {activeTab === 'my-bookings' && (
              <CustomerBookingsView />
            )}

            {/* VIEW 3: P2P HOST PORTAL & PAYOUT MANAGEMENT */}
            {activeTab === 'host-portal' && (
              <HostPortalView />
            )}
          </>
        )}

        {/* Allow admin to also view Host Portal if navigated */}
        {!isCustomer && activeTab === 'host-portal' && (
          <HostPortalView />
        )}

      </main>

      {/* Common Modals */}
      {selectedVehicleForDetails && (
        <VehicleDetailModal
          vehicle={selectedVehicleForDetails}
          onClose={() => setSelectedVehicleForDetails(null)}
          onBookNow={handleBookFromModal}
        />
      )}

      {selectedVehicleForBooking && (
        <BookingModal
          vehicle={selectedVehicleForBooking}
          initialStartDate={bookingPrefill.startDate}
          initialEndDate={bookingPrefill.endDate}
          initialIncludeCDW={bookingPrefill.includeCDW}
          onClose={() => setSelectedVehicleForBooking(null)}
          onSuccess={(b) => {
            setSelectedVehicleForBooking(null);
            setActiveTab('my-bookings');
          }}
        />
      )}

      {isAddVehicleModalOpen && (
        <AddVehicleModal
          onClose={() => setIsAddVehicleModalOpen(false)}
        />
      )}

      {/* Floating Live Chat Widget */}
      <LiveChatWidget />

      {/* Lecturer Code & Android Studio Guide Modal */}
      <AndroidStudioGuideModal />

      {/* Supabase Cloud Database Integration Modal */}
      <SupabaseModal 
        isOpen={isSupabaseModalOpen} 
        onClose={() => setIsSupabaseModalOpen(false)} 
      />

      {/* Footer */}
      <footer className="mt-16 bg-slate-900 text-slate-400 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <Car className="w-5 h-5 text-amber-500" />
                <span>AeroDrive</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Premier Car Rental Booking &amp; Management System featuring both company-managed fleets and peer-to-peer (P2P) host rentals in Malaysia.
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => setIsAndroidGuideOpen(true)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all"
                >
                  <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Show Lecturer Components Code</span>
                </button>
                <button
                  onClick={() => setIsSupabaseModalOpen(true)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-600/40 text-xs font-bold transition-all"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Supabase Database</span>
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-white font-bold mb-2">Vehicle Categories</h4>
              <ul className="space-y-1 text-[11px]">
                <li>Sedans &amp; Hatchbacks</li>
                <li>SUVs &amp; 4x4 Pickup Trucks</li>
                <li>MPV / Vans (7-Seaters)</li>
                <li>Coupes &amp; Performance Luxury</li>
                <li>Electric Vehicles (EV)</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-2">P2P Host Program</h4>
              <ul className="space-y-1 text-[11px]">
                <li>Contact Admin via Live Chat</li>
                <li>Submit vehicle photos &amp; road tax</li>
                <li>80% Host Revenue Share</li>
                <li>Automatic Conflict Prevention</li>
                <li>Full Commercial Insurance</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-2">Coverage &amp; Support</h4>
              <ul className="space-y-1 text-[11px]">
                <li>KLIA 1 &amp; KLIA 2 Airport Pickup</li>
                <li>KL Sentral &amp; Klang Valley Delivery</li>
                <li>Penang International Airport Hub</li>
                <li>Johor Bahru City Square Center</li>
                <li>24/7 Emergency Assist: 1-800-88-AERO</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px] gap-2">
            <span>© {new Date().getFullYear()} AeroDrive Car Rental &amp; Management System. All rights reserved.</span>
            <span>Kuala Lumpur • Selangor • Penang • Johor Bahru</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
