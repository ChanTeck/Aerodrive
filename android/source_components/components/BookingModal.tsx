import React, { useState } from 'react';
import { Vehicle, Booking, MalaysianPaymentMethod, DepositHandlingType } from '../types';
import { useApp } from '../context/AppContext';
import { 
  X, 
  CheckCircle, 
  Calendar, 
  Car, 
  ShieldCheck, 
  AlertCircle, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  CreditCard,
  Clock,
  QrCode,
  Building,
  Smartphone,
  Banknote,
  Info,
  GraduationCap
} from 'lucide-react';

interface BookingModalProps {
  vehicle: Vehicle;
  initialStartDate?: string;
  initialEndDate?: string;
  initialIncludeCDW?: boolean;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

const PICKUP_TIME_SLOTS = [
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '05:00 PM',
  '07:00 PM',
  '09:00 PM'
];

export const BookingModal: React.FC<BookingModalProps> = ({
  vehicle,
  initialStartDate,
  initialEndDate,
  initialIncludeCDW = true,
  onClose,
  onSuccess,
}) => {
  const { customerProfile, createBooking, checkVehicleAvailability } = useApp();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultStart = initialStartDate || tomorrow.toISOString().split('T')[0];

  const returnDay = new Date(tomorrow);
  returnDay.setDate(returnDay.getDate() + 2);
  const defaultEnd = initialEndDate || returnDay.toISOString().split('T')[0];

  // Schedule & Time
  const [startDate, setStartDate] = useState<string>(defaultStart);
  const [endDate, setEndDate] = useState<string>(defaultEnd);
  const [startTime, setStartTime] = useState<string>('09:00 AM');
  const [endTime, setEndTime] = useState<string>('09:00 AM');
  const [extraHours, setExtraHours] = useState<number>(0);
  
  // Handover Location
  const defaultLocation = vehicle.universityCampus 
    ? `${vehicle.universityCampus} (Campus Hub Handover)`
    : vehicle.location;
  const [pickupLocation, setPickupLocation] = useState<string>(defaultLocation);
  
  const [notes, setNotes] = useState<string>('');
  const [includeCDW, setIncludeCDW] = useState<boolean>(initialIncludeCDW);

  // Malaysia Payment & Deposit Handling
  const [paymentMethod, setPaymentMethod] = useState<MalaysianPaymentMethod>('DuitNow QR');
  const [fpxBank, setFpxBank] = useState<string>('Maybank2u');
  const [depositHandling, setDepositHandling] = useState<DepositHandlingType>('Pre-Authorization Hold');

  // Customer Form details
  const [fullName, setFullName] = useState<string>(customerProfile.name);
  const [email, setEmail] = useState<string>(customerProfile.email);
  const [phone, setPhone] = useState<string>(customerProfile.phone);
  const [icNumber, setIcNumber] = useState<string>(customerProfile.ic);
  const [licenseNumber, setLicenseNumber] = useState<string>(customerProfile.licenseNumber);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Calculate duration and pricing
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const diffTime = Math.max(0, end - start);
  const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  
  // Hourly rate for extra time extension (RM 25/hr)
  const hourlyRate = 25;
  const extraHoursFee = extraHours * hourlyRate;
  const durationHours = totalDays * 24 + extraHours;

  const subtotal = (vehicle.dailyRate * totalDays) + extraHoursFee;
  const isLuxury = vehicle.performanceTags.includes('Luxury') || vehicle.dailyRate >= 400;
  const securityDeposit = isLuxury ? 400 : 200;
  const insuranceFee = includeCDW ? 15 * totalDays : 0;
  
  // Total payable now depends on deposit handling
  const totalAmount = subtotal + insuranceFee + (depositHandling === 'Paid Refundable Deposit' ? securityDeposit : 0);

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName || !email || !phone || !icNumber || !licenseNumber) {
      setErrorMsg('Please fill in all customer identification fields.');
      return;
    }

    // Check conflict & host blackout dates
    const availability = checkVehicleAvailability(vehicle.id, startDate, endDate);
    if (!availability.isAvailable) {
      if (availability.isBlackoutConflict) {
        setErrorMsg(`Vehicle host is using this car on: ${availability.blackoutDatesMatched?.join(', ')}. Please select different dates.`);
      } else {
        setErrorMsg(`Vehicle is already booked from ${availability.conflictingBooking?.startDate} to ${availability.conflictingBooking?.endDate}. Please choose different dates.`);
      }
      return;
    }

    setIsSubmitting(true);

    const result = createBooking({
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      vehiclePlate: vehicle.plateNumber,
      vehicleImage: vehicle.imageUrl,
      vehicleOwnerType: vehicle.ownerType,
      customerId: customerProfile.id,
      customerName: fullName,
      customerEmail: email,
      customerPhone: phone,
      customerIC: icNumber,
      licenseNumber: licenseNumber,
      startDate,
      endDate,
      startTime,
      endTime,
      durationHours,
      extraHoursFee: extraHoursFee > 0 ? extraHoursFee : undefined,
      totalDays,
      dailyRate: vehicle.dailyRate,
      subtotal,
      insuranceFee,
      securityDeposit,
      totalAmount,
      pickupLocation,
      paymentMethod,
      depositHandling,
      depositStatus: depositHandling === 'Pre-Authorization Hold' ? 'Pre-Auth Held' : 'Collected (Pending Return Check)',
      summonsCheckStatus: 'Clear (0 Fines)',
      notes,
    });

    setIsSubmitting(false);

    if (result.success && result.booking) {
      onSuccess(result.booking);
    } else {
      setErrorMsg(result.error || 'Failed to submit booking');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        id="booking-checkout-modal"
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[95vh]"
      >
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Car className="w-5 h-5 text-amber-400" />
              <span>Rental Booking &amp; Handover</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              <span>{vehicle.name} ({vehicle.plateNumber})</span>
              <span>•</span>
              <span className={vehicle.ownerType === 'Company' ? 'text-amber-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                {vehicle.ownerType === 'Company' ? 'AeroDrive Official Fleet' : 'P2P Host Partner'}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmitBooking} className="overflow-y-auto p-6 space-y-5 flex-1 text-xs">
          
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="text-xs font-semibold">{errorMsg}</span>
            </div>
          )}

          {/* Vehicle Snapshot Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={vehicle.imageUrl}
                alt={vehicle.name}
                className="w-20 h-16 object-cover rounded-xl border border-slate-200 shrink-0"
              />
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{vehicle.name}</h4>
                <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap gap-1.5">
                  <span>{vehicle.category}</span> • 
                  <span>{vehicle.transmission}</span> • 
                  <span>{vehicle.horsepower} HP</span>
                </div>
                {vehicle.universityCampus && (
                  <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{vehicle.universityCampus}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4 self-stretch sm:self-auto flex sm:flex-col justify-between items-end">
              <span className="text-[11px] text-slate-500">Daily Rate:</span>
              <span className="text-base font-black text-slate-900">RM {vehicle.dailyRate} <span className="text-xs font-normal text-slate-500">/day</span></span>
            </div>
          </div>

          {/* 1. Rental Schedule, Time & Flexible Duration Selection */}
          <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>Select Rental Time &amp; Duration</span>
              </h4>
              <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                {totalDays} Day{totalDays > 1 ? 's' : ''}{extraHours > 0 ? ` + ${extraHours} Hrs` : ''} ({durationHours} Hours Total)
              </span>
            </div>

            {/* Date Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Pick-up Date:</label>
                <input
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Return Date:</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
            </div>

            {/* Time Slot Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Pick-up Handover Time:</label>
                <select
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                >
                  {PICKUP_TIME_SLOTS.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Return Drop-off Time:</label>
                <select
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                >
                  {PICKUP_TIME_SLOTS.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Extra Hours / Flexible Extension */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-slate-700 font-bold block">Need Extra Hours Beyond 24-hr cycle?</span>
                <span className="text-[10px] text-slate-400">Convenient late returns charged at RM 25/hour instead of full day</span>
              </div>
              <div className="flex items-center gap-1.5">
                {[0, 2, 4, 6].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setExtraHours(hrs)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-all ${
                      extraHours === hrs
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {hrs === 0 ? 'Exact 24h' : `+${hrs} Hrs`}
                  </button>
                ))}
              </div>
            </div>

            {/* Handover Location */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-slate-600 mb-1 font-semibold">Handover / Pickup Location:</label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="e.g. KL Sentral, Subang Airport, Sunway University Gate..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 font-medium focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* 2. Malaysia-Specific Payment Method Selection */}
          <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-amber-500" />
              <span>Malaysia Payment Method</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              
              {/* DuitNow QR */}
              <button
                type="button"
                onClick={() => setPaymentMethod('DuitNow QR')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'DuitNow QR'
                    ? 'border-pink-500 bg-pink-50/50 text-pink-950 font-bold shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <QrCode className="w-4 h-4 text-pink-600" />
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-pink-100 text-pink-700 font-bold">Instant</span>
                </div>
                <div>
                  <span className="font-bold text-xs block">DuitNow QR</span>
                  <span className="text-[10px] text-slate-500">All Malaysian Banks</span>
                </div>
              </button>

              {/* FPX Online Banking */}
              <button
                type="button"
                onClick={() => setPaymentMethod('FPX Online Banking')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'FPX Online Banking'
                    ? 'border-blue-500 bg-blue-50/50 text-blue-950 font-bold shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Building className="w-4 h-4 text-blue-600" />
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold">FPX</span>
                </div>
                <div>
                  <span className="font-bold text-xs block">FPX Banking</span>
                  <span className="text-[10px] text-slate-500">Maybank, CIMB, PBB</span>
                </div>
              </button>

              {/* Touch 'n Go eWallet */}
              <button
                type="button"
                onClick={() => setPaymentMethod('Touch n Go eWallet')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'Touch n Go eWallet'
                    ? 'border-blue-600 bg-blue-50/60 text-blue-950 font-bold shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Smartphone className="w-4 h-4 text-blue-700" />
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">TNG</span>
                </div>
                <div>
                  <span className="font-bold text-xs block">TNG eWallet</span>
                  <span className="text-[10px] text-slate-500">Scan &amp; Pay Instant</span>
                </div>
              </button>

              {/* Credit / Debit Card */}
              <button
                type="button"
                onClick={() => setPaymentMethod('Credit/Debit Card')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'Credit/Debit Card'
                    ? 'border-amber-500 bg-amber-50/50 text-amber-950 font-bold shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <CreditCard className="w-4 h-4 text-amber-600" />
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">3D Secure</span>
                </div>
                <div>
                  <span className="font-bold text-xs block">Card (Visa/MC)</span>
                  <span className="text-[10px] text-slate-500">Pre-auth capable</span>
                </div>
              </button>

              {/* Cash upon Handover */}
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash on Delivery')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-950 font-bold shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Banknote className="w-4 h-4 text-emerald-600" />
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Handover</span>
                </div>
                <div>
                  <span className="font-bold text-xs block">Cash Handover</span>
                  <span className="text-[10px] text-slate-500">Pay at Meetup</span>
                </div>
              </button>

            </div>

            {/* If FPX selected, bank dropdown */}
            {paymentMethod === 'FPX Online Banking' && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-slate-700 font-bold mb-1">Select Malaysian Bank (FPX):</label>
                <select
                  value={fpxBank}
                  onChange={(e) => setFpxBank(e.target.value)}
                  className="w-full bg-white p-2 rounded-lg border border-slate-200 font-semibold text-slate-800 focus:outline-none focus:border-blue-500 text-xs"
                >
                  <option value="Maybank2u">Maybank (Maybank2u)</option>
                  <option value="CIMB Clicks">CIMB Bank (CIMB Clicks)</option>
                  <option value="Public Bank PB Engage">Public Bank (PBe / PB Engage)</option>
                  <option value="RHB Now">RHB Bank (RHB Now)</option>
                  <option value="Hong Leong Connect">Hong Leong Bank (HLB Connect)</option>
                  <option value="AmOnline">AmBank (AmOnline)</option>
                </select>
              </div>
            )}
          </div>

          {/* 3. Malaysia Deposit Handling Policy (Pre-Auth vs Paid Refundable) */}
          <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                <span>Deposit Handling &amp; Traffic Summons Policy</span>
              </h4>
              <span className="text-[11px] font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                Deposit: RM {securityDeposit}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              <label 
                className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  depositHandling === 'Pre-Authorization Hold'
                    ? 'border-amber-500 bg-amber-50/50 text-slate-950 font-bold'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <input
                      type="radio"
                      name="depositHandling"
                      checked={depositHandling === 'Pre-Authorization Hold'}
                      onChange={() => setDepositHandling('Pre-Authorization Hold')}
                      className="mr-2 accent-amber-500"
                    />
                    <span className="font-bold text-xs">Pre-Authorization Hold</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">No Cash Out</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">
                  Temporary RM {securityDeposit} hold on your card or eWallet. Automatically released 48h after return &amp; JPJ summons check.
                </p>
              </label>

              <label 
                className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  depositHandling === 'Paid Refundable Deposit'
                    ? 'border-amber-500 bg-amber-50/50 text-slate-950 font-bold'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <input
                      type="radio"
                      name="depositHandling"
                      checked={depositHandling === 'Paid Refundable Deposit'}
                      onChange={() => setDepositHandling('Paid Refundable Deposit')}
                      className="mr-2 accent-amber-500"
                    />
                    <span className="font-bold text-xs">Upfront Refundable Deposit</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">Bank Transfer</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">
                  Pay RM {securityDeposit} upfront via DuitNow/FPX. Transferred back to your Malaysian bank account once vehicle returned clean.
                </p>
              </label>

            </div>

            {/* JPJ / PDRM Traffic Summons Notice */}
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-950 text-[11px] flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>PDRM / JPJ Traffic Summons Check:</strong> In accordance with Malaysian car rental standards, security deposits are held for 48 hours post-return to allow the Royal Malaysia Police (PDRM) &amp; JPJ speed camera database to synchronize and verify zero outstanding traffic fines.
              </div>
            </div>
          </div>

          {/* 4. Customer Identification */}
          <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-500" />
              <span>Customer Identification &amp; Verification</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Full Name (as in IC/Passport):</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Malaysian IC / Passport Number:</label>
                <input
                  type="text"
                  value={icNumber}
                  onChange={(e) => setIcNumber(e.target.value)}
                  placeholder="e.g. 950612-10-5431"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Valid Driving License No:</label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="e.g. D-882341 (Valid JPJ Class D)"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Phone (WhatsApp for Handover):</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+60 12-345 6789"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-semibold">Email Address for Booking Receipt:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-semibold">Special Instructions / Meetup Notes:</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="e.g., Meeting at University Gate 3, child booster seat needed, Touch 'n Go card requested..."
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Pricing Confirmation Box */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
            <div className="flex justify-between text-slate-700">
              <span>Rental Duration:</span>
              <span className="font-semibold">{totalDays} Days ({durationHours} Hours Total)</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Rental Base Rate:</span>
              <span className="font-semibold">{totalDays} × RM {vehicle.dailyRate} = RM {vehicle.dailyRate * totalDays}</span>
            </div>
            {extraHours > 0 && (
              <div className="flex justify-between text-slate-700">
                <span>Flexible Extra Hours ({extraHours} hrs @ RM 25/hr):</span>
                <span className="font-semibold text-amber-800">+RM {extraHoursFee}</span>
              </div>
            )}
            {includeCDW && (
              <div className="flex justify-between text-slate-700">
                <span>CDW Comprehensive Insurance:</span>
                <span className="font-semibold">RM {insuranceFee}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-700">
              <span>Deposit ({depositHandling}):</span>
              <span className="font-semibold">
                {depositHandling === 'Pre-Authorization Hold' ? `RM ${securityDeposit} (Pre-Auth Hold)` : `RM ${securityDeposit} (Paid Now)`}
              </span>
            </div>
            <div className="pt-2 border-t border-amber-200 flex justify-between items-baseline font-bold text-sm text-slate-900">
              <div>
                <span>Payable Amount Now via {paymentMethod}:</span>
                <span className="text-[10px] block text-slate-500 font-normal">
                  {depositHandling === 'Pre-Authorization Hold' ? 'Security deposit held separately on card' : 'Includes refundable security deposit'}
                </span>
              </div>
              <span className="text-lg text-amber-700 font-black">RM {totalAmount}</span>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              id="submit-booking-confirm-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>{isSubmitting ? 'Processing Malaysia Booking...' : `Confirm & Pay RM ${totalAmount} via ${paymentMethod}`}</span>
            </button>
            <p className="text-[11px] text-slate-400 text-center mt-2">
              Protected by AeroDrive SafeHold • Direct WhatsApp notification sent upon confirmation.
            </p>
          </div>

        </form>

      </div>
    </div>
  );
};
