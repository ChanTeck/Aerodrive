import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ChatMessage, 
  P2PProposalData, 
  VehicleCategory, 
  Transmission, 
  FuelType, 
  PerformanceTag 
} from '../types';
import { 
  MessageSquare, 
  X, 
  Send, 
  Car, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Building2, 
  ChevronRight, 
  UploadCloud, 
  Info,
  Clock,
  Plus,
  Camera,
  Image as ImageIcon,
  Eye,
  FileCheck
} from 'lucide-react';

const CATEGORIES: VehicleCategory[] = ['Sedan', 'SUV', 'Hatchback', 'MPV/Van', 'Coupe', 'Pickup Truck'];
const TRANSMISSIONS: Transmission[] = ['Automatic', 'Manual'];
const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'Hybrid', 'Electric (EV)'];

export const LiveChatWidget: React.FC = () => {
  const { 
    isChatOpen, 
    setIsChatOpen, 
    chatMessages, 
    sendChatMessage, 
    sendAdminReply,
    approveP2PProposal, 
    rejectP2PProposal,
    currentRole,
    customerProfile,
    setSelectedVehicleForDetails,
    vehicles,
    showToast
  } = useApp();

  const [inputMessage, setInputMessage] = useState<string>('');
  const [showP2PForm, setShowP2PForm] = useState<boolean>(false);
  
  // Photo upload state in chat
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [showPhotoMenu, setShowPhotoMenu] = useState<boolean>(false);
  const [viewingPhotoUrl, setViewingPhotoUrl] = useState<string | null>(null);
  const chatFileInputRef = useRef<HTMLInputElement>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // P2P Proposal Form State
  const [p2pMake, setP2pMake] = useState<string>('Honda');
  const [p2pModel, setP2pModel] = useState<string>('City 1.5 V-Sensing');
  const [p2pYear, setP2pYear] = useState<number>(2023);
  const [p2pCategory, setP2pCategory] = useState<VehicleCategory>('Sedan');
  const [p2pTransmission, setP2pTransmission] = useState<Transmission>('Automatic');
  const [p2pFuelType, setP2pFuelType] = useState<FuelType>('Petrol');
  const [p2pSeats, setP2pSeats] = useState<number>(5);
  const [p2pHorsepower, setP2pHorsepower] = useState<number>(121);
  const [p2pDailyRate, setP2pDailyRate] = useState<number>(130);
  const [p2pPlateNumber, setP2pPlateNumber] = useState<string>('WXX 4982');
  const [p2pLocation, setP2pLocation] = useState<string>('Petaling Jaya, Selangor');
  const [p2pDescription, setP2pDescription] = useState<string>('Clean personal vehicle, non-smoker owner, full service record with Honda service center.');
  const [p2pImageUrl, setP2pImageUrl] = useState<string>('https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=1000&q=80');

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen, showP2PForm, attachedImage]);

  // Handle image selected via native file picker
  const handleChatPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('Image file too large (max 10MB)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachedImage(reader.result);
        setShowPhotoMenu(false);
      }
    };
    reader.readAsDataURL(file);

    // Reset input so user can pick the same file again if desired
    e.target.value = '';
  };

  const handleSelectQuickPresetPhoto = (url: string) => {
    setAttachedImage(url);
    setShowPhotoMenu(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() && !attachedImage) return;

    const messageText = inputMessage.trim() || (attachedImage ? 'Photo attached' : '');

    if (currentRole === 'admin') {
      sendAdminReply(messageText, attachedImage || undefined);
    } else {
      sendChatMessage(messageText, false, undefined, attachedImage || undefined);
    }

    setInputMessage('');
    setAttachedImage(null);
    setShowPhotoMenu(false);
  };

  const handleP2PSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const proposal: P2PProposalData = {
      make: p2pMake,
      model: p2pModel,
      year: Number(p2pYear),
      category: p2pCategory,
      transmission: p2pTransmission,
      fuelType: p2pFuelType,
      seats: Number(p2pSeats),
      horsepower: Number(p2pHorsepower),
      dailyRate: Number(p2pDailyRate),
      plateNumber: p2pPlateNumber.toUpperCase(),
      location: p2pLocation,
      description: p2pDescription,
      imageUrl: p2pImageUrl,
      ownerName: customerProfile.name,
      ownerPhone: customerProfile.phone,
      ownerEmail: customerProfile.email,
      performanceTags: p2pHorsepower >= 180 ? ['High Horsepower'] : [],
    };

    const introText = `🚗 P2P CAR LISTING APPLICATION: I would like to list my personal ${p2pYear} ${p2pMake} ${p2pModel} (Plate: ${p2pPlateNumber.toUpperCase()}) for rent on your platform at RM ${p2pDailyRate}/day.`;

    sendChatMessage(introText, true, proposal, p2pImageUrl);
    setShowP2PForm(false);
  };

  if (!isChatOpen) {
    return (
      <button
        id="floating-chat-open-btn"
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-full shadow-2xl border border-slate-700 hover:scale-105 transition-all group"
      >
        <div className="relative">
          <MessageSquare className="w-5 h-5 text-amber-400" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-900 animate-pulse" />
        </div>
        <div className="text-left">
          <span className="text-xs font-bold block">{currentRole === 'admin' ? 'Admin Live Desk' : 'Live Admin Chat'}</span>
          <span className="text-[10px] text-amber-400 font-medium">{currentRole === 'admin' ? 'Support & Inquiries' : 'Rent Out Your Car (P2P)'}</span>
        </div>
      </button>
    );
  }

  return (
    <div 
      id="live-chat-drawer"
      className="fixed bottom-0 right-0 sm:bottom-5 sm:right-5 z-50 w-full sm:w-[460px] h-[92vh] sm:h-[620px] bg-white sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-200"
    >
      
      {/* Chat Header */}
      <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <Car className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold">AeroDrive Admin Live Desk</h3>
            </div>
            <p className="text-[11px] text-emerald-400 flex items-center gap-1">
              <span>● Online • {currentRole === 'admin' ? 'Support & Fleet Communications' : 'Personal Car (P2P) Listing Center'}</span>
            </p>
          </div>
        </div>

        <button
          id="chat-close-btn"
          onClick={() => setIsChatOpen(false)}
          className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* P2P Quick Action Banner (Customer only, removed for Admin) */}
      {!showP2PForm && currentRole !== 'admin' && (
        <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-slate-900 p-3 text-white flex items-center justify-between border-b border-slate-800">
          <div className="text-xs">
            <div className="font-bold flex items-center gap-1 text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Have a personal car to put up for rent?</span>
            </div>
            <span className="text-[11px] text-slate-300">Earn passive income with full commercial insurance cover.</span>
          </div>
          <button
            id="chat-start-p2p-btn"
            onClick={() => setShowP2PForm(true)}
            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold transition-colors shadow-sm shrink-0 ml-2"
          >
            List My Car
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60">
        
        {/* P2P Guided Submission Form inside Chat */}
        {showP2PForm ? (
          <div className="bg-white p-4 rounded-2xl border border-emerald-300 shadow-sm text-xs space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Submit Personal Car for P2P Rental</span>
              </div>
              <button
                onClick={() => setShowP2PForm(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              Fill in your personal vehicle details. Admin will review the specs in real-time and approve it into the live catalogue!
            </p>

            <form onSubmit={handleP2PSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Car Make</label>
                  <input
                    type="text"
                    value={p2pMake}
                    onChange={(e) => setP2pMake(e.target.value)}
                    placeholder="e.g. Honda, Mazda, Toyota"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Model &amp; Variant</label>
                  <input
                    type="text"
                    value={p2pModel}
                    onChange={(e) => setP2pModel(e.target.value)}
                    placeholder="e.g. City 1.5, CX-30"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Year</label>
                  <input
                    type="number"
                    value={p2pYear}
                    min="1970"
                    max={new Date().getFullYear()}
                    onChange={(e) => setP2pYear(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Category</label>
                  <select
                    value={p2pCategory}
                    onChange={(e) => setP2pCategory(e.target.value as any)}
                    className="w-full px-1.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Plate Number</label>
                  <input
                    type="text"
                    value={p2pPlateNumber}
                    onChange={(e) => setP2pPlateNumber(e.target.value)}
                    placeholder="WXX 1234"
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs uppercase"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Gearbox</label>
                  <select
                    value={p2pTransmission}
                    onChange={(e) => setP2pTransmission(e.target.value as any)}
                    className="w-full px-1.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                  >
                    {TRANSMISSIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Fuel</label>
                  <select
                    value={p2pFuelType}
                    onChange={(e) => setP2pFuelType(e.target.value as any)}
                    className="w-full px-1.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                  >
                    {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Horsepower (HP)</label>
                  <input
                    type="number"
                    value={p2pHorsepower}
                    onChange={(e) => setP2pHorsepower(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Desired Daily Rate (RM)</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RM</span>
                    <input
                      type="number"
                      value={p2pDailyRate}
                      min="40"
                      max="2000"
                      onChange={(e) => setP2pDailyRate(Number(e.target.value))}
                      className="w-full pl-8 pr-2 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Your Location (Hub)</label>
                  <input
                    type="text"
                    value={p2pLocation}
                    onChange={(e) => setP2pLocation(e.target.value)}
                    placeholder="e.g. Subang Jaya, KL"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Vehicle Photo URL</label>
                <input
                  type="url"
                  value={p2pImageUrl}
                  onChange={(e) => setP2pImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono text-[11px]"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Car Description &amp; Condition</label>
                <textarea
                  value={p2pDescription}
                  onChange={(e) => setP2pDescription(e.target.value)}
                  rows={2}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>

              <div className="pt-1 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowP2PForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  id="submit-p2p-chat-form-btn"
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-sm"
                >
                  Send Proposal to Admin
                </button>
              </div>
            </form>
          </div>
        ) : null}

        {/* Message bubbles */}
        {chatMessages.map(msg => {
          const isMe = currentRole === 'customer' 
            ? msg.senderRole === 'customer'
            : msg.senderRole === 'admin';

          return (
            <div 
              key={msg.id} 
              id={`chat-msg-${msg.id}`}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-baseline gap-1.5 mb-1 px-1 text-[11px]">
                <span className="font-bold text-slate-700">{msg.senderName}</span>
                <span className="text-slate-400 text-[10px]">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Standard text bubble */}
              <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs shadow-xs leading-relaxed ${
                isMe
                  ? 'bg-slate-900 text-white rounded-tr-none'
                  : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
              }`}>
                {msg.content && <p>{msg.content}</p>}

                {/* Render uploaded photo image if attached to message */}
                {msg.imageUrl && (
                  <div className="mt-2 rounded-xl overflow-hidden border border-black/10 bg-slate-950/20 max-w-[280px]">
                    <img
                      src={msg.imageUrl}
                      alt="Attached photo proof"
                      onClick={() => setViewingPhotoUrl(msg.imageUrl || null)}
                      className="w-full max-h-48 object-cover rounded-xl cursor-pointer hover:opacity-90 transition-opacity"
                    />
                    <div className="p-1.5 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <ImageIcon className="w-3 h-3 text-amber-400" />
                        <span>Uploaded Photo Proof</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setViewingPhotoUrl(msg.imageUrl || null)}
                        className="text-amber-400 font-semibold hover:underline flex items-center gap-0.5"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Rich P2P Car Proposal Card embedded in chat message */}
                {msg.isP2PProposal && msg.p2pData && (
                  <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>P2P Application Proposal</span>
                      </span>
                      
                      {/* Status badge */}
                      {msg.proposalStatus === 'approved' ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Approved &amp; Published
                        </span>
                      ) : msg.proposalStatus === 'rejected' ? (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px] flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Declined
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Pending Admin Review
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2.5 items-center">
                      <img
                        src={msg.p2pData.imageUrl}
                        alt="Proposed Car"
                        className="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="text-[11px] leading-tight">
                        <h5 className="font-bold text-slate-900">{msg.p2pData.year} {msg.p2pData.make} {msg.p2pData.model}</h5>
                        <p className="text-slate-500 mt-0.5">
                          Plate: {msg.p2pData.plateNumber} • {msg.p2pData.category} • {msg.p2pData.transmission}
                        </p>
                        <p className="font-bold text-amber-600 mt-0.5">
                          Proposed Rate: RM {msg.p2pData.dailyRate}/day ({msg.p2pData.horsepower} HP)
                        </p>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 bg-white p-1.5 rounded border border-slate-100">
                      <span>Owner: {msg.p2pData.ownerName} ({msg.p2pData.ownerPhone}) • Location: {msg.p2pData.location}</span>
                    </div>

                    {/* Admin Action Buttons (Available when viewing as admin or reviewing) */}
                    {msg.proposalStatus === 'pending' && (
                      <div className="pt-1 flex items-center gap-2">
                        {currentRole === 'admin' ? (
                          <>
                            <button
                              id={`admin-approve-p2p-${msg.id}`}
                              onClick={() => approveP2PProposal(msg.id)}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1 shadow-xs transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve &amp; Add to Catalog</span>
                            </button>
                            <button
                              id={`admin-reject-p2p-${msg.id}`}
                              onClick={() => rejectP2PProposal(msg.id)}
                              className="py-1.5 px-2.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-[11px] transition-colors"
                            >
                              Decline
                            </button>
                          </>
                        ) : (
                          <div className="text-[10px] text-slate-400 italic">
                            (Switch to Admin Mode in the header to approve this proposal directly into the fleet!)
                          </div>
                        )}
                      </div>
                    )}

                    {/* If Approved, provide quick jump to catalog */}
                    {msg.proposalStatus === 'approved' && msg.associatedVehicleId && (
                      <div className="pt-1">
                        <button
                          onClick={() => {
                            const found = vehicles.find(v => v.id === msg.associatedVehicleId);
                            if (found) setSelectedVehicleForDetails(found);
                          }}
                          className="text-[11px] text-emerald-700 font-bold hover:underline flex items-center gap-1"
                        >
                          <span>View Approved Car in Catalog</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Hidden file input for chat photo upload */}
      <input
        ref={chatFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleChatPhotoSelect}
        className="hidden"
      />

      {/* Quick Photo Upload Picker Drawer (when "+" is clicked) */}
      {showPhotoMenu && (
        <div className="p-3 bg-slate-100 border-t border-slate-200 text-xs animate-in slide-in-from-bottom-2">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-amber-500" />
              <span>Attach or Upload Photo Proof</span>
            </span>
            <button
              onClick={() => setShowPhotoMenu(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              id="chat-pick-file-btn"
              onClick={() => chatFileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <UploadCloud className="w-3.5 h-3.5 text-amber-400" />
              <span>Choose Photo / Camera</span>
            </button>

            {/* Instant photo presets for easy testing */}
            <button
              type="button"
              onClick={() => handleSelectQuickPresetPhoto('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-amber-400 text-slate-700 text-[11px] font-medium"
            >
              🚗 Car Condition
            </button>
            <button
              type="button"
              onClick={() => handleSelectQuickPresetPhoto('https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-amber-400 text-slate-700 text-[11px] font-medium"
            >
              ⛽ Fuel &amp; Odometer
            </button>
            <button
              type="button"
              onClick={() => handleSelectQuickPresetPhoto('https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1000&q=80')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-amber-400 text-slate-700 text-[11px] font-medium"
            >
              🅿️ Return Bay
            </button>
          </div>
        </div>
      )}

      {/* Image Preview Thumbnail before sending */}
      {attachedImage && (
        <div className="p-2.5 bg-amber-50/80 border-t border-amber-200 flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2 overflow-hidden">
            <img
              src={attachedImage}
              alt="Preview"
              className="w-12 h-10 object-cover rounded-lg border border-amber-300 shrink-0"
            />
            <div className="text-xs truncate">
              <span className="font-bold text-amber-900 block flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                <span>Photo Attached</span>
              </span>
              <span className="text-[10px] text-amber-700">Ready to send with your message</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAttachedImage(null)}
            className="w-7 h-7 rounded-full bg-white text-slate-500 hover:text-rose-600 border border-slate-200 flex items-center justify-center shrink-0"
            title="Remove attachment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Message Input Form with "+" button */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          
          {/* "+" BUTTON: Admin and user can click to upload photo */}
          <button
            type="button"
            id="chat-plus-photo-button"
            onClick={() => setShowPhotoMenu(prev => !prev)}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer ${
              showPhotoMenu || attachedImage
                ? 'bg-amber-500 text-slate-950 font-black ring-2 ring-amber-400/50'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
            }`}
            title="Upload photo / snap picture"
          >
            <Plus className="w-5 h-5" />
          </button>

          <input
            id="chat-text-input"
            type="text"
            placeholder={
              currentRole === 'admin' 
                ? 'Reply as Admin, or click "+" to upload photo...'
                : 'Type inquiry to Admin, or click "+" to upload photo...'
            }
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            className="flex-1 px-3.5 py-2 bg-slate-100 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />

          <button
            id="chat-send-btn"
            type="submit"
            disabled={!inputMessage.trim() && !attachedImage}
            className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-amber-400 flex items-center justify-center transition-colors shrink-0 shadow-sm cursor-pointer"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 px-1">
          <span>Click <strong>"+"</strong> to snap or upload photos</span>
          {currentRole === 'customer' && (
            <button
              onClick={() => setShowP2PForm(true)}
              className="text-emerald-600 font-semibold hover:underline"
            >
              + Submit P2P Car
            </button>
          )}
        </div>
      </div>

      {/* Lightbox / Zoom Modal for chat photos */}
      {viewingPhotoUrl && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-700 animate-in zoom-in-95">
            <div className="p-3 bg-slate-900 text-white flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <span>Chat Photo Preview</span>
              </span>
              <button
                onClick={() => setViewingPhotoUrl(null)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-slate-950 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={viewingPhotoUrl}
                alt="Enlarged chat view"
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl"
              />
            </div>
            <div className="p-3 bg-white flex justify-end">
              <button
                onClick={() => setViewingPhotoUrl(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
