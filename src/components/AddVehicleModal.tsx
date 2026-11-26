import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  VehicleCategory, 
  Transmission, 
  FuelType, 
  OwnerType, 
  PerformanceTag, 
  BudgetTag, 
  VehicleAgeTag 
} from '../types';
import { X, Plus, Car, Sparkles, Building2 } from 'lucide-react';

interface AddVehicleModalProps {
  onClose: () => void;
}

const CATEGORIES: VehicleCategory[] = ['Sedan', 'SUV', 'Hatchback', 'MPV/Van', 'Coupe', 'Pickup Truck'];
const TRANSMISSIONS: Transmission[] = ['Automatic', 'Manual'];
const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'Hybrid', 'Electric (EV)'];

export const AddVehicleModal: React.FC<AddVehicleModalProps> = ({ onClose }) => {
  const { addVehicle } = useApp();

  const [make, setMake] = useState<string>('Proton');
  const [model, setModel] = useState<string>('S70 1.5T Premium');
  const [year, setYear] = useState<number>(2024);
  const [category, setCategory] = useState<VehicleCategory>('Sedan');
  const [transmission, setTransmission] = useState<Transmission>('Automatic');
  const [fuelType, setFuelType] = useState<FuelType>('Petrol');
  const [seats, setSeats] = useState<number>(5);
  const [horsepower, setHorsepower] = useState<number>(150);
  const [dailyRate, setDailyRate] = useState<number>(160);
  const [plateNumber, setPlateNumber] = useState<string>('VLE 7788');
  const [ownerType, setOwnerType] = useState<OwnerType>('Company');
  const [ownerName, setOwnerName] = useState<string>('AeroDrive Fleet HQ');
  const [ownerPhone, setOwnerPhone] = useState<string>('+60 3-8888 1234');
  const [location, setLocation] = useState<string>('Kuala Lumpur Sentral');
  const [mileage, setMileage] = useState<string>('5,000 km');
  const [description, setDescription] = useState<string>('Brand new compact executive sedan with refined NVH, 1.5L Turbo engine, and electronic parking brake.');
  const [imageUrl, setImageUrl] = useState<string>('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80');
  const [isLuxury, setIsLuxury] = useState<boolean>(false);
  const [isSports, setIsSports] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const performanceTags: PerformanceTag[] = [];
    if (isLuxury) performanceTags.push('Luxury');
    if (isSports) performanceTags.push('Sports Car');
    if (horsepower >= 180) performanceTags.push('High Horsepower');

    const budgetTags: BudgetTag[] = [];
    if (dailyRate < 100) budgetTags.push('Under RM100/day');
    if (dailyRate <= 120) budgetTags.push('Economy');
    if (dailyRate <= 70) budgetTags.push('Lowest Price');

    let ageTag: VehicleAgeTag | undefined = undefined;
    const currentYear = new Date().getFullYear();
    if (currentYear - year <= 3) {
      ageTag = 'New Cars (<3 yrs)';
    } else if (currentYear - year >= 20) {
      ageTag = 'Classic/Vintage';
    }

    addVehicle({
      name: `${make} ${model}`,
      make,
      model,
      year: Number(year),
      category,
      transmission,
      fuelType,
      seats: Number(seats),
      horsepower: Number(horsepower),
      dailyRate: Number(dailyRate),
      description,
      imageUrl,
      plateNumber: plateNumber.toUpperCase(),
      ownerType,
      ownerName,
      ownerPhone,
      availability: 'available',
      performanceTags,
      budgetTags,
      ageTag,
      location,
      mileage,
      features: ['Air Conditioning', 'Touchscreen Infotainment', 'Reverse Sensors', 'GPS Navigation'],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base text-slate-900">Add Vehicle to Catalog</h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Owner Type Selection */}
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-700">Fleet Category:</span>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="ownerType"
                checked={ownerType === 'Company'}
                onChange={() => {
                  setOwnerType('Company');
                  setOwnerName('AeroDrive Fleet HQ');
                }}
                className="accent-amber-500"
              />
              <span className="font-semibold text-slate-800">Company Fleet</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="ownerType"
                checked={ownerType === 'P2P'}
                onChange={() => {
                  setOwnerType('P2P');
                  setOwnerName('Personal Vehicle Host');
                }}
                className="accent-emerald-600"
              />
              <span className="font-semibold text-emerald-800">P2P Personal Car</span>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-600 block mb-1">Make</label>
              <input
                type="text"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Model</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="font-bold text-slate-600 block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-2 py-2 border rounded-xl"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Transmission</label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as any)}
                className="w-full px-2 py-2 border rounded-xl"
              >
                {TRANSMISSIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Fuel Type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as any)}
                className="w-full px-2 py-2 border rounded-xl"
              >
                {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Horsepower (HP)</label>
              <input
                type="number"
                value={horsepower}
                onChange={(e) => setHorsepower(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-600 block mb-1">Daily Rate (RM)</label>
              <input
                type="number"
                value={dailyRate}
                onChange={(e) => setDailyRate(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-xl font-bold text-amber-600"
                required
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Plate Number</label>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl uppercase"
                required
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Seats</label>
              <input
                type="number"
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-600 block mb-1">Hub Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">Owner / Host Name</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
                required
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl font-mono text-[11px]"
              required
            />
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border rounded-xl"
              required
            />
          </div>

          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isLuxury}
                onChange={(e) => setIsLuxury(e.target.checked)}
                className="accent-amber-500 rounded"
              />
              <span className="font-semibold text-slate-800">Tag as Luxury</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isSports}
                onChange={(e) => setIsSports(e.target.checked)}
                className="accent-amber-500 rounded"
              />
              <span className="font-semibold text-slate-800">Tag as Sports Car</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-sm"
            >
              Publish Vehicle
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
