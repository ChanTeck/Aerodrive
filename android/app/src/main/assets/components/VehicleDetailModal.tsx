import React, { useState, useMemo } from 'react';
import { Vehicle } from '../types';
import { useApp } from '../context/AppContext';
import { 
  X, 
  Users, 
  Gauge, 
  Fuel, 
  Zap, 
  Building2, 
  Sparkles, 
  Calendar, 
  Shield, 
  CheckCircle2, 
  AlertTriangle, 
  MessageSquare, 
  MapPin, 
  Check,
  CreditCard,
  Car
} from 'lucide-react';

interface VehicleDetailModalProps {
  vehicle: Vehicle;
  onClose: () => void;
  onBookNow: (vehicle: Vehicle, startDate: string, endDate: string, includeCDW: boolean) => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({
  vehicle,
  onClose,
  onBookNow,
}) => {
  const { checkVehicleAvailability, setIsChatOpen, sendChatMessage, bookings } = useApp();

  // Helper: Default dates (tomorrow to 3 days later)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultStart = tomorrow.toISOString().split('T')[0];

  const returnDay = new Date(tomorrow);
  returnDay.setDate(returnDay.getDate() + 3);
  const defaultEnd = returnDay.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState<string>(defaultStart);
  const [endDate, setEndDate] = useState<string>(defaultEnd);
  const [includeCDW, setIncludeCDW] = useState<boolean>(true);

  // Check availability
  const availability = useMemo(() => {
    return checkVehicleAvailability(vehicle.id, startDate, endDate);
  }, [vehicle.id, startDate, endDate, checkVehicleAvailability]);

  // Existing bookings for this car to show booked schedule
  const existingCarBookings = useMemo(() => {
    return bookings.filter(b => b.vehicleId === vehicle.id && (b.status === 'Confirmed' || b.status === 'Active' || b.status === 'Pending'));
  }, [bookings, vehicle.id]);

  // Price Calculation Engine (FR11 & 6.6)
  const priceDetails = useMemo(() => {
    if (!startDate || !endDate) {
      return { days: 0, subtotal: 0, deposit: 200, insurance: 0, total: 0 };
    }
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const diffTime = Math.max(0, end - start);
    const days = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    
    const subtotal = vehicle.dailyRate * days;
    const isLuxury = vehicle.performanceTags.includes('Luxury') || vehicle.dailyRate >= 400;
    const deposit = isLuxury ? 400 : 200;
    const insurance = includeCDW ? 15 * days : 0;
    const total = subtotal + deposit + insurance;

    return {
      days,
      subtotal,
      deposit,
      insurance,
      total,
    };
  }, [startDate, endDate, vehicle.dailyRate, vehicle.performanceTags, includeCDW]);

  const handleOpenChatForCar = () => {
    setIsChatOpen(true);
    sendChatMessage(`Hi Admin, I am interested in inquiring about the ${vehicle.name} (${vehicle.plateNumber}, RM ${vehicle.dailyRate}/day). Can you confirm availability and pickup details?`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="vehicle-detail-modal"
        className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh]"
      >
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            {vehicle.ownerType === 'Company' ? (
              <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                <span>Company Fleet</span>
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>P2P Verified Personal Car</span>
              </span>
            )}
            <h2 className="text-lg font-bold text-white line-clamp-1">{vehicle.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          
          {/* Main Visual & Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Image Gallery */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-2xl overflow-hidden h-64 sm:h-72 bg-slate-100 relative shadow-inner">
                <img
                  src={vehicle.imageUrl}
                  alt={vehicle.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-semibold text-white">
                  Plate: {vehicle.plateNumber} • {vehicle.year}
                </div>
              </div>

              {/* Badges & Tags */}
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-medium">
                  {vehicle.category}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-medium">
                  {vehicle.mileage}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold">
                  {vehicle.horsepower} HP ({vehicle.transmission})
                </span>
                {vehicle.ageTag && (
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 text-xs font-medium">
                    {vehicle.ageTag}
                  </span>
                )}
                {vehicle.budgetTags.map(t => (
                  <span key={t} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium">
                    {t}
                  </span>
                ))}
              </div>

              {/* Description */}
              <div className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">Vehicle Description</h4>
                <p>{vehicle.description}</p>
              </div>

              {/* Owner Profile Card if P2P */}
              {vehicle.ownerType === 'P2P' ? (
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
                    P2P
                  </div>
                  <div className="flex-1 text-xs">
                    <h5 className="font-bold text-emerald-950 text-sm">{vehicle.ownerName}</h5>
                    <p className="text-emerald-800 mt-0.5">
                      This is a privately owned personal vehicle verified by AeroDrive Rentals. Insured through our commercial P2P fleet protection policy.
                    </p>
                    <div className="mt-2 text-[11px] text-emerald-900 font-medium">
                      <span>Verified Contact: {vehicle.ownerPhone || '+60 12-*** ****'}</span> • <span>Location: {vehicle.location}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
                  <Building2 className="w-5 h-5 text-amber-500 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-900">AeroDrive Company Fleet Vehicle:</span> Serviced by authorized manufacturer service centers every 10,000 km. Guaranteed pristine interior condition.
                  </div>
                </div>
              )}

              {/* Features List */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Included Amenities &amp; Features</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                  {vehicle.features.map(f => (
                    <div key={f} className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Interactive Date Picker & Rental Price Calculator */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4">
                <div className="flex items-baseline justify-between border-b border-slate-200/80 pb-3">
                  <div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Daily Rate</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs font-bold text-slate-400">RM</span>
                      <span className="text-2xl font-black text-slate-900">{vehicle.dailyRate}</span>
                      <span className="text-xs text-slate-500">/ day</span>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-slate-400 block">Hub Pick-up:</span>
                    <span className="font-semibold text-slate-800 flex items-center justify-end gap-1">
                      <MapPin className="w-3 h-3 text-amber-500" />
                      {vehicle.location}
                    </span>
                  </div>
                </div>

                {/* Date Selectors with Conflict Prevention */}
                <div>
                  <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    Select Rental Duration
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[11px] text-slate-500 block mb-1">Pick-up Date</span>
                      <input
                        type="date"
                        value={startDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full bg-white px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block mb-1">Return Date</span>
                      <input
                        type="date"
                        value={endDate}
                        min={startDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full bg-white px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  {/* Conflict Notice if Overlapping Bookings Exist */}
                  {!availability.isAvailable ? (
                    <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2 animate-shake">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">Booking Conflict Detected:</strong>
                        <p className="mt-0.5 text-[11px] leading-tight">
                          This vehicle is already booked from {availability.conflictingBooking?.startDate} to {availability.conflictingBooking?.endDate}. Please select different dates to prevent double booking.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 text-[11px] text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Vehicle is free and ready for selected period ({priceDetails.days} days)</span>
                    </div>
                  )}

                  {/* Existing Bookings Schedule Hint */}
                  {existingCarBookings.length > 0 && (
                    <div className="mt-2 text-[10px] text-slate-400 bg-white p-2 rounded-lg border border-slate-100">
                      <span className="font-semibold text-slate-600">Reserved dates for this car: </span>
                      {existingCarBookings.map(b => `${b.startDate} to ${b.endDate}`).join(', ')}
                    </div>
                  )}
                </div>

                {/* Optional Insurance Checkbox */}
                <div className="pt-2 border-t border-slate-200/60">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeCDW}
                      onChange={(e) => setIncludeCDW(e.target.checked)}
                      className="mt-0.5 accent-amber-500 rounded"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-slate-900">Collision Damage Waiver (CDW Plus)</span>
                      <span className="text-slate-500 block text-[11px]">
                        RM 15/day — Reduces excess liability to RM 0 in case of minor dents or scratch damage.
                      </span>
                    </div>
                  </label>
                </div>

                {/* Rental Price Calculator Breakdown (Requirement 6.6 & 13.2) */}
                <div className="pt-3 border-t border-slate-200/80 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Daily Rate (RM {vehicle.dailyRate} × {priceDetails.days} days)</span>
                    <span className="font-semibold text-slate-900">RM {priceDetails.subtotal}</span>
                  </div>

                  {includeCDW && (
                    <div className="flex justify-between text-slate-600">
                      <span>CDW Protection (RM 15 × {priceDetails.days} days)</span>
                      <span className="font-semibold text-slate-900">RM {priceDetails.insurance}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-600">
                    <span className="flex items-center gap-1">
                      <span>Refundable Security Deposit</span>
                      <span className="text-[10px] text-slate-400 font-normal">(returned upon drop-off)</span>
                    </span>
                    <span className="font-semibold text-slate-900">RM {priceDetails.deposit}</span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                    <div>
                      <span className="text-xs font-bold text-slate-900">Estimated Total Cost</span>
                      <span className="block text-[10px] text-slate-400">Includes rental + refundable deposit</span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-amber-600">RM {priceDetails.total}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  id="btn-modal-proceed-booking"
                  disabled={!availability.isAvailable || priceDetails.days <= 0}
                  onClick={() => onBookNow(vehicle, startDate, endDate, includeCDW)}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md ${
                    availability.isAvailable && priceDetails.days > 0
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>{availability.isAvailable ? `Book for RM ${priceDetails.total}` : 'Dates Unavailable'}</span>
                </button>

                <button
                  id="btn-modal-chat-admin"
                  onClick={handleOpenChatForCar}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-amber-500" />
                  <span>Chat with Admin About This Vehicle</span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
