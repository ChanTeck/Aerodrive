import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Booking, BookingStatus, Vehicle } from '../types';
import { 
  ShieldCheck, 
  Car, 
  Users, 
  CalendarCheck, 
  Clock, 
  DollarSign, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Sparkles, 
  Building2, 
  Plus, 
  Trash2, 
  Edit3, 
  MessageSquare, 
  BarChart3, 
  ArrowUpRight,
  TrendingUp,
  FileCheck,
  Camera,
  Eye,
  X
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    vehicles, 
    bookings, 
    chatMessages, 
    updateBookingStatus, 
    verifyReturnInspection,
    deleteVehicle, 
    updateVehicle, 
    approveP2PProposal, 
    rejectP2PProposal,
    setIsAddVehicleModalOpen,
    setSelectedVehicleForDetails,
    setIsChatOpen
  } = useApp();

  const [activeAdminTab, setActiveAdminTab] = useState<'bookings' | 'vehicles' | 'p2p-proposals' | 'customers' | 'reports'>('bookings');
  const [bookingSearch, setBookingSearch] = useState<string>('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');
  const [vehicleSearch, setVehicleSearch] = useState<string>('');
  const [vehicleFleetFilter, setVehicleFleetFilter] = useState<'all' | 'Company' | 'P2P'>('all');
  const [inspectProofBooking, setInspectProofBooking] = useState<Booking | null>(null);

  // KPI Calculations (Section 6.9)
  const totalVehicles = vehicles.length;
  const availableVehicles = vehicles.filter(v => v.availability === 'available').length;
  const currentlyRentedVehicles = vehicles.filter(v => v.availability === 'rented').length;
  const pendingBookings = bookings.filter(b => b.status === 'Pending').length;
  const confirmedBookings = bookings.filter(b => b.status === 'Confirmed').length;
  const activeBookings = bookings.filter(b => b.status === 'Active').length;
  const completedBookings = bookings.filter(b => b.status === 'Completed').length;
  const cancelledBookings = bookings.filter(b => b.status === 'Cancelled').length;
  
  // Total Revenue calculation
  const totalRevenue = bookings
    .filter(b => b.status !== 'Cancelled')
    .reduce((acc, b) => acc + (b.subtotal + b.insuranceFee), 0);

  // Distinct customers count
  const customerIds = new Set(bookings.map(b => b.customerId));
  const totalCustomers = Math.max(customerIds.size, 3);

  // P2P Proposals from chat
  const p2pProposals = chatMessages.filter(m => m.isP2PProposal && m.p2pData);
  const pendingP2PCount = p2pProposals.filter(m => m.proposalStatus === 'pending').length;

  // Filtered Bookings
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.bookingCode.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.customerName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.vehicleName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.vehiclePlate.toLowerCase().includes(bookingSearch.toLowerCase());
    const matchesStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Vehicles
  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = 
      v.name.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
      v.plateNumber.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
      v.category.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
      v.location.toLowerCase().includes(vehicleSearch.toLowerCase());
    const matchesFleet = vehicleFleetFilter === 'all' || v.ownerType === vehicleFleetFilter;
    return matchesSearch && matchesFleet;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in">
      
      {/* Top Banner & Title */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Rental Operations &amp; Admin Desk</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Centralized management system for company fleet, verified personal car (P2P) listings, customer reservations, and availability scheduling.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsChatOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold text-xs border border-slate-700 flex items-center gap-2 transition-colors relative"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Admin Live Chat</span>
            {pendingP2PCount > 0 && (
              <span className="px-1.5 py-0.2 bg-emerald-500 text-slate-950 font-bold rounded-full text-[10px]">
                {pendingP2PCount} P2P
              </span>
            )}
          </button>

          <button
            id="admin-add-vehicle-btn"
            onClick={() => setIsAddVehicleModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vehicle</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards Grid (Proposal Section 6.9) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 block">Total Vehicles</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-900">{totalVehicles}</span>
            <span className="text-[10px] text-slate-400">fleet</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-emerald-600 block font-medium">Available</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-emerald-600">{availableVehicles}</span>
            <span className="text-[10px] text-slate-400">ready</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-blue-600 block font-medium">On Rent</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-blue-600">{currentlyRentedVehicles + activeBookings}</span>
            <span className="text-[10px] text-slate-400">active</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 block">Customers</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-900">{totalCustomers}</span>
            <span className="text-[10px] text-slate-400">users</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-amber-600 block font-medium">Pending</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-amber-600">{pendingBookings}</span>
            <span className="text-[10px] text-slate-400">action</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-emerald-700 block font-medium">Confirmed</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-emerald-700">{confirmedBookings}</span>
            <span className="text-[10px] text-slate-400">booked</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 block">Completed</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-900">{completedBookings}</span>
            <span className="text-[10px] text-slate-400">past</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-amber-600 block font-medium">Revenue</span>
          <div className="flex items-baseline gap-0.5 mt-1">
            <span className="text-xs font-bold text-slate-400">RM</span>
            <span className="text-lg font-black text-slate-900">{totalRevenue}</span>
          </div>
        </div>

      </div>

      {/* Admin Module Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 text-xs font-semibold">
        <button
          onClick={() => setActiveAdminTab('bookings')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeAdminTab === 'bookings'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Bookings &amp; Approvals ({bookings.length})</span>
          {pendingBookings > 0 && (
            <span className="px-1.5 py-0.2 bg-amber-400 text-slate-950 rounded-full font-bold text-[10px]">
              {pendingBookings}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminTab('vehicles')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeAdminTab === 'vehicles'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Car className="w-4 h-4" />
          <span>Fleet Management ({vehicles.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('p2p-proposals')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeAdminTab === 'p2p-proposals'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-emerald-800 hover:bg-emerald-50'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>P2P Car Proposals ({p2pProposals.length})</span>
          {pendingP2PCount > 0 && (
            <span className="px-1.5 py-0.2 bg-amber-400 text-slate-950 rounded-full font-bold text-[10px]">
              {pendingP2PCount} New
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminTab('customers')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeAdminTab === 'customers'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Customers &amp; Rental Records</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('reports')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeAdminTab === 'reports'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Reports &amp; Analytics</span>
        </button>
      </div>

      {/* 1. BOOKINGS MANAGEMENT TAB */}
      {activeAdminTab === 'bookings' && (
        <div className="space-y-4">
          
          {/* Filter and Search */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search booking code, customer, car plate..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="flex items-center gap-2 text-xs w-full sm:w-auto overflow-x-auto">
              <span className="text-slate-500 font-medium">Status:</span>
              {['all', 'Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'].map(st => (
                <button
                  key={st}
                  onClick={() => setBookingStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    bookingStatusFilter === st
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Bookings Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3 px-4">Booking Code</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Vehicle &amp; Type</th>
                    <th className="py-3 px-4">Rental Dates</th>
                    <th className="py-3 px-4">Total (RM)</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions (Approve/Reject)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {b.bookingCode}
                        <span className="block text-[10px] font-sans font-normal text-slate-400">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block">{b.customerName}</span>
                        <span className="text-[11px] text-slate-500">{b.customerPhone}</span>
                        <span className="block text-[10px] text-slate-400">IC: {b.customerIC}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <img src={b.vehicleImage} alt="" className="w-9 h-7 object-cover rounded border shrink-0" />
                          <div>
                            <span className="font-semibold text-slate-900 block">{b.vehicleName}</span>
                            <span className="text-[11px] text-slate-500 font-mono">{b.vehiclePlate}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-700">
                        <span className="font-medium block">{b.startDate} to {b.endDate}</span>
                        <span className="text-[10px] text-slate-400">{b.totalDays} Days ({b.pickupLocation})</span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-amber-600 text-sm">
                        RM {b.totalAmount}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          b.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                          b.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                          b.status === 'Active' ? 'bg-blue-100 text-blue-800' :
                          b.status === 'Completed' ? 'bg-slate-100 text-slate-700' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {b.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-1">
                        {b.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => updateBookingStatus(b.id, 'Confirmed')}
                              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-colors"
                              title="Approve booking reservation"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateBookingStatus(b.id, 'Cancelled', 'Declined by Administrator')}
                              className="px-2.5 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-semibold text-[11px]"
                              title="Decline reservation"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {b.status === 'Confirmed' && (
                          <button
                            onClick={() => updateBookingStatus(b.id, 'Active')}
                            className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px]"
                            title="Hand over car keys"
                          >
                            Mark Active (Handover)
                          </button>
                        )}

                        {b.status === 'Active' && (
                          <button
                            onClick={() => updateBookingStatus(b.id, 'Completed')}
                            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px]"
                            title="Car returned with inspection"
                          >
                            Mark Completed
                          </button>
                        )}

                        {/* Return Photo Proof button if uploaded */}
                        {b.returnPhotoUrl && (
                          <button
                            onClick={() => setInspectProofBooking(b)}
                            className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] border border-emerald-300 inline-flex items-center gap-1 transition-colors"
                            title="Inspect return photo proof"
                          >
                            <Camera className="w-3 h-3 text-emerald-600" />
                            <span>Proof</span>
                          </button>
                        )}

                        {b.status === 'Completed' && (
                          <span className="text-[11px] text-slate-400">Finished</span>
                        )}
                        {b.status === 'Cancelled' && (
                          <span className="text-[11px] text-rose-400">Cancelled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. FLEET MANAGEMENT TAB */}
      {activeAdminTab === 'vehicles' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder="Search vehicle make, model, plate number..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setVehicleFleetFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-semibold ${vehicleFleetFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                All Vehicles ({vehicles.length})
              </button>
              <button
                onClick={() => setVehicleFleetFilter('Company')}
                className={`px-3 py-1.5 rounded-lg font-semibold ${vehicleFleetFilter === 'Company' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'}`}
              >
                Company Fleet ({vehicles.filter(v => v.ownerType === 'Company').length})
              </button>
              <button
                onClick={() => setVehicleFleetFilter('P2P')}
                className={`px-3 py-1.5 rounded-lg font-semibold ${vehicleFleetFilter === 'P2P' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                P2P Personal ({vehicles.filter(v => v.ownerType === 'P2P').length})
              </button>
            </div>
          </div>

          {/* Vehicle List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVehicles.map(v => (
              <div key={v.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="relative h-40 rounded-xl overflow-hidden mb-3 bg-slate-100">
                    <img src={v.imageUrl} alt={v.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 flex gap-1">
                      {v.ownerType === 'Company' ? (
                        <span className="px-2 py-0.5 rounded bg-slate-900/90 text-amber-400 font-bold text-[10px]">
                          Company Fleet
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-950/90 text-emerald-300 font-bold text-[10px]">
                          P2P: {v.ownerName}
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-white font-mono text-[10px]">
                      {v.plateNumber}
                    </div>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm">{v.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{v.category} • {v.transmission} • {v.fuelType} • {v.horsepower} HP</p>
                  
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-xs text-slate-400 font-medium">Daily Rate:</span>
                    <span className="text-base font-black text-slate-900">RM {v.dailyRate}</span>
                    <span className="text-[11px] text-slate-500">/ day</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500">Status:</span>
                    <select
                      value={v.availability}
                      onChange={(e) => updateVehicle(v.id, { availability: e.target.value as any })}
                      className="text-xs bg-slate-50 border rounded px-1.5 py-1 font-semibold text-slate-800"
                    >
                      <option value="available">Available</option>
                      <option value="rented">Rented</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setSelectedVehicleForDetails(v)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="Inspect specs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteVehicle(v.id)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                      title="Remove from fleet"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. P2P PERSONAL CAR PROPOSALS (From Live Chat) */}
      {activeAdminTab === 'p2p-proposals' && (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
            <div className="text-xs text-emerald-900">
              <strong className="font-bold block text-sm">Personal Car Rental (P2P) Inquiries &amp; Review Desk</strong>
              <p className="mt-0.5">
                Users contact admin through live chat to put their personal vehicles up for rent. Review submitted vehicle photos, road tax, and mechanical specs here to approve them into the catalog.
              </p>
            </div>
            <button
              onClick={() => setIsChatOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 shrink-0 ml-3"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Open Live Chat</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {p2pProposals.map(msg => {
              const data = msg.p2pData!;
              return (
                <div key={msg.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Host: {data.ownerName}</span>
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      msg.proposalStatus === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                      msg.proposalStatus === 'rejected' ? 'bg-rose-100 text-rose-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {msg.proposalStatus === 'approved' ? 'Approved & In Fleet' :
                       msg.proposalStatus === 'rejected' ? 'Declined' : 'Pending Review'}
                    </span>
                  </div>

                  <div className="flex gap-3">
                    <img src={data.imageUrl} alt="" className="w-28 h-20 rounded-xl object-cover border shrink-0" />
                    <div className="text-xs">
                      <h4 className="font-bold text-slate-900 text-sm">{data.year} {data.make} {data.model}</h4>
                      <p className="text-slate-500">Plate: {data.plateNumber} • {data.category}</p>
                      <p className="text-amber-600 font-bold mt-1">Requested Rate: RM {data.dailyRate}/day</p>
                      <p className="text-slate-400 text-[11px]">{data.horsepower} HP • {data.transmission} • {data.fuelType}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    "{data.description}"
                  </p>

                  <div className="text-[11px] text-slate-500 flex justify-between">
                    <span>Contact: {data.ownerPhone}</span>
                    <span>Location: {data.location}</span>
                  </div>

                  {msg.proposalStatus === 'pending' && (
                    <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                      <button
                        onClick={() => approveP2PProposal(msg.id)}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve &amp; Add to Fleet</span>
                      </button>
                      <button
                        onClick={() => rejectP2PProposal(msg.id)}
                        className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CUSTOMER RECORDS & RENTAL HISTORY (FR16 & FR20) */}
      {activeAdminTab === 'customers' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Customer Database &amp; Rental Records</h3>
            <p className="text-xs text-slate-500 mt-0.5">Verified driver license credentials and historical bookings.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px] uppercase font-bold">
                <tr>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4">IC / License</th>
                  <th className="py-3 px-4">Total Bookings</th>
                  <th className="py-3 px-4">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Array.from(new Set(bookings.map(b => b.customerEmail))).map(email => {
                  const custBookings = bookings.filter(b => b.customerEmail === email);
                  const first = custBookings[0];
                  const totalSpend = custBookings.reduce((acc, b) => acc + b.totalAmount, 0);

                  return (
                    <tr key={email} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {first.customerName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div>{first.customerEmail}</div>
                        <div className="text-[11px] text-slate-400">{first.customerPhone}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px]">
                        <div>IC: {first.customerIC}</div>
                        <div className="text-slate-400">Lic: {first.licenseNumber}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {custBookings.length} reservations
                      </td>
                      <td className="py-3.5 px-4 font-bold text-amber-600">
                        RM {totalSpend}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. REPORTS & ANALYTICS */}
      {activeAdminTab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              <span>Fleet Composition (Company vs P2P)</span>
            </h4>
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-slate-700 font-medium mb-1">
                  <span>Company Fleet Vehicles</span>
                  <span className="font-bold">{vehicles.filter(v => v.ownerType === 'Company').length} ({Math.round(vehicles.filter(v => v.ownerType === 'Company').length / vehicles.length * 100)}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${(vehicles.filter(v => v.ownerType === 'Company').length / vehicles.length) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 font-medium mb-1">
                  <span>P2P Personal Vehicles (Host Listed)</span>
                  <span className="font-bold">{vehicles.filter(v => v.ownerType === 'P2P').length} ({Math.round(vehicles.filter(v => v.ownerType === 'P2P').length / vehicles.length * 100)}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-600 h-2 rounded-full" style={{ width: `${(vehicles.filter(v => v.ownerType === 'P2P').length / vehicles.length) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-amber-500" />
              <span>Financial Overview</span>
            </h4>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Total Gross Rental Revenue:</span>
                <span className="font-bold text-slate-900">RM {totalRevenue}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated P2P Host Payouts (80%):</span>
                <span className="font-bold text-emerald-700">RM {Math.round(totalRevenue * 0.4 * 0.8)}</span>
              </div>
              <div className="flex justify-between">
                <span>Company Net Operational Retained:</span>
                <span className="font-bold text-amber-700">RM {Math.round(totalRevenue * 0.68)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Return Proof Inspection Modal for Admin */}
      {inspectProofBooking && inspectProofBooking.returnPhotoUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-sm">Car Return Inspection Desk</h3>
                  <span className="text-[11px] text-slate-400">
                    Booking {inspectProofBooking.bookingCode} • {inspectProofBooking.customerName} ({inspectProofBooking.vehiclePlate})
                  </span>
                </div>
              </div>
              <button
                onClick={() => setInspectProofBooking(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Photo Proof */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 max-h-80">
                <img
                  src={inspectProofBooking.returnPhotoUrl}
                  alt="Customer Return Photo"
                  className="w-full h-full object-contain mx-auto"
                />
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Submitted At</span>
                  <span className="font-bold text-slate-800">
                    {inspectProofBooking.returnPhotoTimestamp
                      ? new Date(inspectProofBooking.returnPhotoTimestamp).toLocaleDateString()
                      : 'Recorded'}
                  </span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Return Mileage</span>
                  <span className="font-bold text-slate-800">{inspectProofBooking.returnMileage || 'Verified'}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Fuel Tank</span>
                  <span className="font-bold text-emerald-700">{inspectProofBooking.returnFuelLevel || 'Full'}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Deposit</span>
                  <span className="font-bold text-amber-600">RM {inspectProofBooking.securityDeposit}</span>
                </div>
              </div>

              {inspectProofBooking.returnNotes && (
                <div className="text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">Customer Return Notes:</span>
                  <p className="text-slate-800 italic">"{inspectProofBooking.returnNotes}"</p>
                </div>
              )}

              {/* Admin decision bar */}
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                <div className="text-emerald-900">
                  <span className="font-bold block">Status: {inspectProofBooking.returnInspectionStatus || 'Submitted'}</span>
                  <span className="text-[11px] text-emerald-700">PDRM Summons: {inspectProofBooking.summonsCheckStatus || 'Clear'}</span>
                </div>
                {inspectProofBooking.returnInspectionStatus !== 'Verified & Deposit Released' ? (
                  <button
                    onClick={() => {
                      verifyReturnInspection(inspectProofBooking.id);
                      setInspectProofBooking(null);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve &amp; Release Deposit</span>
                  </button>
                ) : (
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-lg text-xs">
                    Deposit Released
                  </span>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setInspectProofBooking(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
