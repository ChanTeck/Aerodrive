import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Booking, BookingStatus } from '../types';
import { 
  CalendarDays, 
  Car, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Trash2, 
  Building2, 
  Sparkles,
  Camera,
  UploadCloud,
  Eye,
  X,
  Gauge,
  Fuel,
  FileCheck,
  Check
} from 'lucide-react';

export const CustomerBookingsView: React.FC = () => {
  const { 
    bookings, 
    cancelBooking, 
    submitCarReturn, 
    setActiveTab, 
    setSelectedVehicleForDetails, 
    vehicles,
    showToast
  } = useApp();
  
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [cancelModalBooking, setCancelModalBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Change of travel plans');

  // Return Car modal states
  const [returnModalBooking, setReturnModalBooking] = useState<Booking | null>(null);
  const [returnPhotoPreview, setReturnPhotoPreview] = useState<string>('');
  const [returnMileage, setReturnMileage] = useState<string>('12,850 km');
  const [returnFuelLevel, setReturnFuelLevel] = useState<string>('Full (8/8)');
  const [returnNotes, setReturnNotes] = useState<string>('Car parked at designated return bay. Vehicle washed, keys placed in return lockbox.');
  const [photoError, setPhotoError] = useState<string>('');
  const [isSubmittingReturn, setIsSubmittingReturn] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // View return proof modal
  const [viewingProofBooking, setViewingProofBooking] = useState<Booking | null>(null);

  // Filter bookings for current logged in user ('cust-1' by default)
  const myBookings = bookings.filter(b => b.customerId === 'cust-1');

  const filteredBookings = filterStatus === 'all'
    ? myBookings
    : myBookings.filter(b => b.status === filterStatus);

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'Confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Confirmed</span>
          </span>
        );
      case 'Pending':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Approval</span>
          </span>
        );
      case 'Active':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 flex items-center gap-1 border border-blue-200 animate-pulse">
            <Car className="w-3.5 h-3.5" />
            <span>Active Rental</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Completed</span>
          </span>
        );
      case 'Cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" />
            <span>Cancelled</span>
          </span>
        );
    }
  };

  const handleConfirmCancel = () => {
    if (cancelModalBooking) {
      cancelBooking(cancelModalBooking.id, cancelReason);
      setCancelModalBooking(null);
    }
  };

  // Open return modal and initialize with appropriate vehicle data
  const handleOpenReturnModal = (booking: Booking) => {
    setReturnModalBooking(booking);
    setReturnPhotoPreview('');
    setPhotoError('');
    setReturnMileage(booking.vehiclePlate === 'VHA 8832' ? '12,980 km' : '24,200 km');
    setReturnFuelLevel('Full (8/8)');
    setReturnNotes(`Parked at ${booking.pickupLocation} designated car return bay. Keys placed in lockbox.`);
  };

  // Handle image file selection (from phone camera or desktop file picker)
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (under 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Image file is too large. Please select a photo under 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReturnPhotoPreview(reader.result);
        setPhotoError('');
      }
    };
    reader.readAsDataURL(file);
  };

  // Choose preset sample photo (for quick desktop testing)
  const handleChooseSamplePhoto = (url: string) => {
    setReturnPhotoPreview(url);
    setPhotoError('');
  };

  // Submit return proof
  const handleSubmitReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnModalBooking) return;

    if (!returnPhotoPreview) {
      setPhotoError('Please snap or upload a photo showing proof of the returned car condition.');
      return;
    }

    setIsSubmittingReturn(true);

    setTimeout(() => {
      const res = submitCarReturn(returnModalBooking.id, {
        returnPhotoUrl: returnPhotoPreview,
        returnMileage: returnMileage || '12,980 km',
        returnFuelLevel: returnFuelLevel || 'Full',
        returnNotes: returnNotes,
      });

      setIsSubmittingReturn(false);

      if (res.success) {
        setReturnModalBooking(null);
      }
    }, 600);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* View Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">My Rental Reservations</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-xs">
              {myBookings.length} total
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track your car reservation statuses, return cars with proof photo upload, or request cancellations.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 text-xs font-medium bg-slate-100 p-1 rounded-xl">
          {['all', 'Active', 'Confirmed', 'Pending', 'Completed', 'Cancelled'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg transition-all capitalize ${
                filterStatus === st
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
            <CalendarDays className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No Reservations Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {filterStatus === 'all'
              ? 'You have not made any car reservations yet. Explore our company fleet or verified P2P personal cars!'
              : `No reservations with status "${filterStatus}".`}
          </p>
          <button
            onClick={() => setActiveTab('browse')}
            className="mt-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20"
          >
            Browse Available Vehicles
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map(booking => {
            const vehicle = vehicles.find(v => v.id === booking.vehicleId);
            const canCancel = booking.status === 'Pending' || booking.status === 'Confirmed';
            const canReturn = booking.status === 'Active' || booking.status === 'Confirmed';

            return (
              <div
                key={booking.id}
                id={`booking-card-${booking.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col lg:flex-row gap-5 justify-between"
              >
                
                {/* Left: Vehicle & Code */}
                <div className="flex gap-4 items-start">
                  <img
                    src={booking.vehicleImage}
                    alt={booking.vehicleName}
                    className="w-28 h-20 sm:w-36 sm:h-24 object-cover rounded-xl border border-slate-200 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {booking.bookingCode}
                      </span>
                      {getStatusBadge(booking.status)}
                      {booking.vehicleOwnerType === 'Company' ? (
                        <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-amber-500" />
                          <span>Company Fleet</span>
                        </span>
                      ) : (
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-semibold flex items-center gap-1 border border-emerald-200">
                          <Sparkles className="w-3 h-3 text-emerald-500" />
                          <span>P2P Car</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{booking.vehicleName}</h3>
                    <p className="text-xs text-slate-500">
                      Registration Plate: <strong className="text-slate-800">{booking.vehiclePlate}</strong>
                    </p>

                    <div className="flex items-center gap-1 text-xs text-slate-600 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Handover Hub: {booking.pickupLocation}</span>
                    </div>

                    {/* Return Proof Thumbnail Preview if uploaded */}
                    {booking.returnPhotoUrl && (
                      <div className="mt-2 p-2 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-3">
                        <img
                          src={booking.returnPhotoUrl}
                          alt="Return proof"
                          onClick={() => setViewingProofBooking(booking)}
                          className="w-14 h-11 object-cover rounded-lg border border-emerald-300 shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
                        />
                        <div className="text-[11px]">
                          <div className="font-bold text-emerald-900 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Return Photo Proof Attached</span>
                          </div>
                          <span className="text-emerald-700 text-[10px] block">
                            Mileage: {booking.returnMileage || 'Verified'} • {booking.returnInspectionStatus || 'Submitted for inspection'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Middle: Rental Schedule & Timeline */}
                <div className="border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-5 flex flex-col justify-center space-y-1.5 text-xs text-slate-600 min-w-[240px]">
                  <div className="flex items-center justify-between text-slate-800">
                    <span className="text-[11px] text-slate-400">Duration:</span>
                    <strong className="font-bold">
                      {booking.totalDays} Days {booking.durationHours ? `(${booking.durationHours} hrs)` : ''}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Schedule:</span>
                    <span>{booking.startDate} to {booking.endDate}</span>
                  </div>
                  {(booking.startTime || booking.endTime) && (
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Handover Time:</span>
                      <span className="font-semibold text-slate-700">{booking.startTime || '09:00 AM'} → {booking.endTime || '09:00 AM'}</span>
                    </div>
                  )}
                  {booking.paymentMethod && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Paid Via:</span>
                      <span className="font-bold text-slate-800">{booking.paymentMethod}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Deposit:</span>
                    <span className="font-medium text-emerald-700">
                      RM {booking.securityDeposit} ({booking.depositStatus || 'Pre-Auth Held'})
                    </span>
                  </div>
                  {booking.summonsCheckStatus && (
                    <div className="flex items-center justify-between text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
                      <span>PDRM Summons:</span>
                      <span className="font-semibold text-emerald-600">{booking.summonsCheckStatus}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 font-bold text-slate-900">
                    <span>Total Amount:</span>
                    <span className="text-sm font-black text-amber-600">RM {booking.totalAmount}</span>
                  </div>

                  {booking.cancellationReason && (
                    <div className="text-[11px] text-rose-600 bg-rose-50 p-1.5 rounded mt-1">
                      Reason: {booking.cancellationReason}
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-5 flex lg:flex-col justify-end items-end gap-2 shrink-0">
                  
                  {/* RETURN CAR BUTTON with photo proof requirement */}
                  {canReturn && (
                    <button
                      id={`return-car-btn-${booking.id}`}
                      onClick={() => handleOpenReturnModal(booking)}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all hover:scale-102"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Return Car (Upload Proof)</span>
                    </button>
                  )}

                  {/* View return proof button if already uploaded */}
                  {booking.returnPhotoUrl && (
                    <button
                      onClick={() => setViewingProofBooking(booking)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 border border-emerald-200 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      <span>View Return Proof</span>
                    </button>
                  )}

                  {vehicle && (
                    <button
                      onClick={() => setSelectedVehicleForDetails(vehicle)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Car className="w-3.5 h-3.5" />
                      <span>View Vehicle</span>
                    </button>
                  )}

                  {canCancel && (
                    <button
                      onClick={() => setCancelModalBooking(booking)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Cancel Booking</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* RETURN CAR MODAL (Snap picture and upload proof) */}
      {/* ------------------------------------------------------------- */}
      {returnModalBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 my-8 animate-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Return Car &amp; Submit Proof</h3>
                  <p className="text-xs text-slate-500">Booking {returnModalBooking.bookingCode} • {returnModalBooking.vehiclePlate}</p>
                </div>
              </div>
              <button
                onClick={() => setReturnModalBooking(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Vehicle Summary Card */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <img
                src={returnModalBooking.vehicleImage}
                alt=""
                className="w-16 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div className="text-xs">
                <h4 className="font-bold text-slate-900">{returnModalBooking.vehicleName}</h4>
                <p className="text-slate-500">Return Hub: <strong className="text-slate-800">{returnModalBooking.pickupLocation}</strong></p>
                <p className="text-emerald-700 font-semibold mt-0.5">Deposit to be released: RM {returnModalBooking.securityDeposit}</p>
              </div>
            </div>

            {/* Instruction banner */}
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Proof of Return Requirement:</strong>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Please snap a photo of the car parked at the drop-off bay, or capture the dashboard (fuel gauge &amp; mileage) to show proof of return condition.
                </p>
              </div>
            </div>

            {/* Hidden file input for camera/photo upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoSelect}
              className="hidden"
            />

            {/* Photo Upload Area */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Vehicle Return Proof Photo <span className="text-rose-600">*</span>
              </label>

              {returnPhotoPreview ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500 bg-slate-900">
                  <img
                    src={returnPhotoPreview}
                    alt="Uploaded return proof"
                    className="w-full h-56 object-cover"
                  />
                  <div className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1 shadow-md">
                    <Check className="w-3.5 h-3.5" />
                    <span>Proof Photo Attached</span>
                  </div>
                  <div className="absolute bottom-2 right-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white font-semibold text-xs backdrop-blur-xs shadow-sm flex items-center gap-1"
                    >
                      <Camera className="w-3.5 h-3.5 text-amber-400" />
                      <span>Retake / Change Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReturnPhotoPreview('')}
                      className="px-2 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold shadow-sm"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-3 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs">Snap a Picture or Upload Photo Proof</h5>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Supports JPG, PNG, WEBP from your phone camera or gallery
                    </p>
                  </div>

                  {/* Primary "Upload photo" Button */}
                  <button
                    type="button"
                    id="snap-upload-return-photo-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 inline-flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload Photo / Snap Picture</span>
                  </button>

                  {/* Quick sample photos for instant testing */}
                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-[10px] text-slate-400 block mb-1.5">Or choose a quick return photo preset:</span>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleChooseSamplePhoto('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-amber-400 text-[11px] text-slate-700 font-medium"
                      >
                        🚗 Bay Parked View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChooseSamplePhoto('https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-amber-400 text-[11px] text-slate-700 font-medium"
                      >
                        ⛽ Dashboard &amp; Fuel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChooseSamplePhoto('https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1000&q=80')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-amber-400 text-[11px] text-slate-700 font-medium"
                      >
                        🏢 Return Bay Hub
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {photoError && (
                <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{photoError}</span>
                </p>
              )}
            </div>

            {/* Form details: Mileage, Fuel, Notes */}
            <form onSubmit={handleSubmitReturn} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-slate-500" />
                    <span>Return Mileage</span>
                  </label>
                  <input
                    type="text"
                    value={returnMileage}
                    onChange={(e) => setReturnMileage(e.target.value)}
                    placeholder="e.g. 12,850 km"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Fuel className="w-3.5 h-3.5 text-slate-500" />
                    <span>Fuel Gauge Level</span>
                  </label>
                  <select
                    value={returnFuelLevel}
                    onChange={(e) => setReturnFuelLevel(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:outline-none focus:border-amber-500"
                  >
                    <option value="Full (8/8)">Full (8/8)</option>
                    <option value="7/8 Tank">7/8 Tank</option>
                    <option value="3/4 Tank">3/4 Tank</option>
                    <option value="1/2 Tank">1/2 Tank</option>
                    <option value="1/4 Tank">1/4 Tank</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Drop-off Bay &amp; Vehicle Condition Notes
                </label>
                <textarea
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  rows={2}
                  placeholder="e.g. Parked at Bay 12, no scratches, keys dropped in key deposit box."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturnModalBooking(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="confirm-submit-return-proof-btn"
                  disabled={isSubmittingReturn}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmittingReturn ? 'Submitting Return...' : 'Confirm Return & Submit Proof'}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* VIEW RETURN PROOF MODAL (Full inspection preview) */}
      {/* ------------------------------------------------------------- */}
      {viewingProofBooking && viewingProofBooking.returnPhotoUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-sm">Car Return Proof Record</h3>
                  <span className="text-[11px] text-slate-400">{viewingProofBooking.bookingCode} • {viewingProofBooking.vehicleName}</span>
                </div>
              </div>
              <button
                onClick={() => setViewingProofBooking(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 max-h-72">
                <img
                  src={viewingProofBooking.returnPhotoUrl}
                  alt="Return proof"
                  className="w-full h-full object-contain mx-auto"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 block">Submitted At:</span>
                  <span className="font-bold text-slate-800">
                    {viewingProofBooking.returnPhotoTimestamp
                      ? new Date(viewingProofBooking.returnPhotoTimestamp).toLocaleString()
                      : 'Recorded on return'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Return Mileage:</span>
                  <span className="font-bold text-slate-800">{viewingProofBooking.returnMileage || 'Verified'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Fuel Level:</span>
                  <span className="font-bold text-emerald-700">{viewingProofBooking.returnFuelLevel || 'Full'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Inspection Status:</span>
                  <span className="font-bold text-emerald-600">{viewingProofBooking.returnInspectionStatus || 'Verified'}</span>
                </div>
              </div>

              {viewingProofBooking.returnNotes && (
                <div className="text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block mb-0.5">Return Notes:</span>
                  <p className="text-slate-700 italic">"{viewingProofBooking.returnNotes}"</p>
                </div>
              )}

              <div className="pt-1 flex justify-end">
                <button
                  onClick={() => setViewingProofBooking(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                >
                  Close Proof
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-bold text-base">Cancel Reservation?</h3>
            </div>
            <p className="text-xs text-slate-600">
              Are you sure you want to cancel booking <strong>{cancelModalBooking.bookingCode}</strong> for {cancelModalBooking.vehicleName}?
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for cancellation:</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
              >
                <option value="Change of travel plans">Change of travel plans</option>
                <option value="Found alternative transportation">Found alternative transportation</option>
                <option value="Date modification required">Date modification required</option>
                <option value="Other reason">Other reason</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCancelModalBooking(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Keep Booking
              </button>
              <button
                onClick={handleConfirmCancel}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-sm"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
