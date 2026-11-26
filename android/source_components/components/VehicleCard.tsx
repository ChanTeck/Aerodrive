import React from 'react';
import { Vehicle } from '../types';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  Gauge, 
  Fuel, 
  Zap, 
  Sparkles, 
  Building2, 
  User, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ArrowRight,
  GraduationCap,
  Calendar
} from 'lucide-react';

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
  const { 
    setSelectedVehicleForDetails, 
    setSelectedVehicleForBooking, 
    checkVehicleAvailability,
    currentRole,
    bookings
  } = useApp();

  const isBooked = vehicle.availability === 'rented' || 
    bookings.some(b => b.vehicleId === vehicle.id && (b.status === 'Active' || b.status === 'Confirmed' || b.status === 'Pending'));

  // Check availability against selected dates
  const availability = selectedStartDate && selectedEndDate
    ? checkVehicleAvailability(vehicle.id, selectedStartDate, selectedEndDate)
    : { isAvailable: vehicle.availability === 'available' && !isBooked };

  const isAvailable = availability.isAvailable && vehicle.availability === 'available' && !isBooked;

  return (
    <div 
      id={`vehicle-card-${vehicle.id}`}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Image Container with Badges */}
        <div className="relative h-52 bg-slate-100 overflow-hidden">
          <img
            src={vehicle.imageUrl}
            alt={vehicle.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            {/* Owner Type Badge: Company vs P2P */}
            {vehicle.ownerType === 'Company' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-slate-900/90 text-amber-400 backdrop-blur-sm border border-amber-400/20 shadow-sm">
                <Building2 className="w-3 h-3 text-amber-400" />
                <span>Company Fleet</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-950/90 text-emerald-300 backdrop-blur-sm border border-emerald-500/30 shadow-sm">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>P2P Verified Host</span>
              </span>
            )}

            {/* Availability Badge */}
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold backdrop-blur-sm shadow-sm ${
              isAvailable 
                ? 'bg-emerald-500/90 text-white' 
                : 'bg-rose-600/90 text-white'
            }`}>
              {isAvailable ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Available</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3 h-3" />
                  <span>{currentRole === 'admin' ? 'Booked (Admin Only)' : 'Booked'}</span>
                </>
              )}
            </span>
          </div>

          {/* Bottom Overlay Info on Image */}
          <div className="absolute bottom-3 left-3 right-3 text-white flex items-center justify-between">
            <span className="text-xs font-medium bg-black/50 px-2 py-0.5 rounded backdrop-blur-sm">
              {vehicle.category} • {vehicle.year}
            </span>
            <span className="text-xs text-slate-200">
              📍 {vehicle.location}
            </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-4 sm:p-5">
          
          {/* Title & Owner Subtext */}
          <div className="mb-2.5">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1">
              {vehicle.name}
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              {vehicle.ownerType === 'Company' ? (
                <span>Official AeroDrive fleet vehicle • Reg: {vehicle.plateNumber}</span>
              ) : (
                <span className="text-emerald-700 font-medium">Owner: {vehicle.ownerName}</span>
              )}
            </p>

            {/* University Campus Hub Badge */}
            {vehicle.universityCampus && (
              <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="line-clamp-1">{vehicle.universityCampus}</span>
              </div>
            )}

            {/* P2P Limited Availability Quota Notice */}
            {vehicle.ownerType === 'P2P' && (
              <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-800 font-medium">
                <Calendar className="w-3 h-3 text-amber-600 shrink-0" />
                <span>
                  Host Availability: <strong>{vehicle.remainingAvailableDays !== undefined ? vehicle.remainingAvailableDays : 6} of {vehicle.availableDaysPerMonth || 12} days left this month</strong>
                </span>
              </div>
            )}
          </div>

          {/* Tags (Performance, Budget, Age) */}
          <div className="flex flex-wrap gap-1.5 mb-3.5">
            {vehicle.budgetTags.map(tag => (
              <span key={tag} className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                {tag}
              </span>
            ))}
            {vehicle.performanceTags.map(tag => (
              <span key={tag} className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/60">
                {tag}
              </span>
            ))}
            {vehicle.ageTag && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {vehicle.ageTag}
              </span>
            )}
          </div>

          {/* Key Specs Row */}
          <div className="grid grid-cols-4 gap-1.5 py-2.5 px-3 bg-slate-50 rounded-xl text-center text-slate-600 border border-slate-100 mb-3">
            <div className="flex flex-col items-center">
              <Users className="w-3.5 h-3.5 text-slate-400 mb-1" />
              <span className="text-[11px] font-bold text-slate-800">{vehicle.seats} Seats</span>
            </div>
            <div className="flex flex-col items-center">
              <Gauge className="w-3.5 h-3.5 text-slate-400 mb-1" />
              <span className="text-[11px] font-bold text-slate-800">{vehicle.transmission}</span>
            </div>
            <div className="flex flex-col items-center">
              <Fuel className="w-3.5 h-3.5 text-slate-400 mb-1" />
              <span className="text-[11px] font-bold text-slate-800 line-clamp-1">{vehicle.fuelType}</span>
            </div>
            <div className="flex flex-col items-center">
              <Zap className="w-3.5 h-3.5 text-amber-500 mb-1" />
              <span className="text-[11px] font-bold text-slate-800">{vehicle.horsepower} HP</span>
            </div>
          </div>

          {/* Date Conflict Warning if Applicable */}
          {!isAvailable && selectedStartDate && selectedEndDate && (
            <div className="mb-3 text-[11px] text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Unavailable on selected dates ({selectedStartDate} to {selectedEndDate})</span>
            </div>
          )}

        </div>
      </div>

      {/* Footer: Price & Action Buttons */}
      <div className="p-4 sm:p-5 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-xs font-semibold text-slate-400">RM</span>
            <span className="text-xl font-black text-slate-900 tracking-tight">{vehicle.dailyRate}</span>
            <span className="text-xs text-slate-500 font-medium">/ day</span>
          </div>
          <span className="text-[10px] text-slate-400 block">Inc. basic insurance</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id={`btn-details-${vehicle.id}`}
            onClick={() => setSelectedVehicleForDetails(vehicle)}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Details
          </button>
          
          <button
            id={`btn-book-${vehicle.id}`}
            disabled={!isAvailable}
            onClick={() => setSelectedVehicleForBooking(vehicle)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all shadow-sm ${
              isAvailable
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/10'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>{isAvailable ? 'Book' : 'Booked'}</span>
            {isAvailable && <ArrowRight className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </div>
  );
};
