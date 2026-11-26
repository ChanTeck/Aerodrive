import React, { useState } from 'react';
import { 
  FilterState, 
  VehicleCategory, 
  Transmission, 
  FuelType, 
  PerformanceTag, 
  BudgetTag, 
  VehicleAgeTag,
  OwnerType
} from '../types';
import { 
  Search, 
  SlidersHorizontal, 
  RotateCcw, 
  Calendar, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  DollarSign, 
  Zap, 
  Fuel, 
  Gauge, 
  Car,
  Clock,
  GraduationCap
} from 'lucide-react';

interface VehicleFilterBarProps {
  filter: FilterState;
  setFilter?: React.Dispatch<React.SetStateAction<FilterState>>;
  onFilterChange?: React.Dispatch<React.SetStateAction<FilterState>>;
  totalCount?: number;
  filteredCount?: number;
  totalResults?: number;
}

const CATEGORIES: VehicleCategory[] = ['Sedan', 'SUV', 'Hatchback', 'MPV/Van', 'Coupe', 'Pickup Truck'];
const TRANSMISSIONS: Transmission[] = ['Automatic', 'Manual'];
const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'Hybrid', 'Electric (EV)'];
const PERFORMANCE_TAGS: PerformanceTag[] = ['Luxury', 'Sports Car', 'High Horsepower'];
const BUDGET_PICKS: BudgetTag[] = ['Under RM100/day', 'Economy', 'Lowest Price'];
const VEHICLE_AGES: VehicleAgeTag[] = ['New Cars (<3 yrs)', 'Classic/Vintage'];

export const VehicleFilterBar: React.FC<VehicleFilterBarProps> = ({
  filter,
  setFilter: setFilterProp,
  onFilterChange,
  totalCount,
  filteredCount,
  totalResults,
}) => {
  const setFilter = setFilterProp || onFilterChange || (() => {});
  const displayFiltered = filteredCount !== undefined ? filteredCount : (totalResults !== undefined ? totalResults : 0);
  const displayTotal = totalCount !== undefined ? totalCount : displayFiltered;
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Quick toggle helper for arrays
  const toggleArrayItem = <T,>(arr: T[], item: T): T[] => {
    return arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];
  };

  const handleResetFilters = () => {
    setFilter({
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
  };

  const activeFiltersCount = 
    (filter.searchQuery ? 1 : 0) +
    (filter.minPrice > 50 || filter.maxPrice < 1000 ? 1 : 0) +
    filter.categories.length +
    filter.transmissions.length +
    filter.fuelTypes.length +
    filter.performance.length +
    filter.budgetPicks.length +
    filter.vehicleAge.length +
    (filter.ownerType !== 'All' ? 1 : 0) +
    (filter.nearUniversitiesOnly ? 1 : 0) +
    (filter.startDate && filter.endDate ? 1 : 0);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
      
      {/* Top Search & Primary Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="filter-search-input"
            type="text"
            placeholder="Search make, model, or city (e.g., Myvi, Civic, Kuala Lumpur, Porsche)..."
            value={filter.searchQuery}
            onChange={(e) => setFilter(prev => ({ ...prev, searchQuery: e.target.value }))}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
          />
          {filter.searchQuery && (
            <button
              onClick={() => setFilter(prev => ({ ...prev, searchQuery: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 bg-slate-200/80 rounded px-1.5 py-0.5"
            >
              Clear
            </button>
          )}
        </div>

        {/* Date Availability Picker */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 p-1.5 rounded-xl text-xs">
          <div className="flex items-center gap-1.5 px-2 text-slate-600 font-medium">
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            <span>Dates:</span>
          </div>
          <input
            id="filter-start-date"
            type="date"
            value={filter.startDate}
            onChange={(e) => setFilter(prev => ({ ...prev, startDate: e.target.value }))}
            className="bg-white px-2 py-1.5 rounded border border-slate-200 text-slate-800 focus:outline-none focus:border-amber-500 text-xs"
            title="Rental Pick-up Date"
          />
          <span className="text-slate-400">to</span>
          <input
            id="filter-end-date"
            type="date"
            value={filter.endDate}
            min={filter.startDate}
            onChange={(e) => setFilter(prev => ({ ...prev, endDate: e.target.value }))}
            className="bg-white px-2 py-1.5 rounded border border-slate-200 text-slate-800 focus:outline-none focus:border-amber-500 text-xs"
            title="Rental Return Date"
          />
          {(filter.startDate || filter.endDate) && (
            <button
              onClick={() => setFilter(prev => ({ ...prev, startDate: '', endDate: '' }))}
              className="text-slate-400 hover:text-slate-600 px-1 font-bold text-xs"
              title="Clear dates"
            >
              ×
            </button>
          )}
        </div>

        {/* Sort & Filter Toggle Controls */}
        <div className="flex items-center gap-2 justify-between sm:justify-end">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <span className="hidden sm:inline">Sort:</span>
            <select
              id="filter-sort-select"
              value={filter.sortBy}
              onChange={(e) => setFilter(prev => ({ ...prev, sortBy: e.target.value as any }))}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold rounded-lg px-2.5 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="popular">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="horsepower_desc">Horsepower: High to Low</option>
              <option value="newest">Newest Fleet</option>
            </select>
          </div>

          <button
            id="filter-toggle-expand"
            onClick={() => setIsExpanded(!isExpanded)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeFiltersCount > 0
                ? 'bg-amber-500/10 text-amber-800 border border-amber-500/30'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500" />
            <span>Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

      </div>

      {/* P2P vs Company Quick Tabs */}
      <div className="px-4 sm:px-5 py-2.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 font-medium">Fleet Type:</span>
          <div className="inline-flex bg-slate-200/70 p-0.5 rounded-lg font-medium text-xs">
            <button
              id="filter-owner-all"
              onClick={() => setFilter(prev => ({ ...prev, ownerType: 'All' }))}
              className={`px-3 py-1 rounded-md transition-all ${
                filter.ownerType === 'All'
                  ? 'bg-white text-slate-900 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Vehicles
            </button>
            <button
              id="filter-owner-company"
              onClick={() => setFilter(prev => ({ ...prev, ownerType: 'Company' }))}
              className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                filter.ownerType === 'Company'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🏢 Company Fleet</span>
            </button>
            <button
              id="filter-owner-p2p"
              onClick={() => setFilter(prev => ({ ...prev, ownerType: 'P2P' }))}
              className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                filter.ownerType === 'P2P'
                  ? 'bg-emerald-600 text-white font-bold shadow-xs'
                  : 'text-emerald-700 hover:text-emerald-900 font-semibold'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>👤 P2P Cars (Personal)</span>
            </button>
          </div>

          {/* University Areas Quick Toggle */}
          <button
            id="filter-near-universities-btn"
            onClick={() => setFilter(prev => ({
              ...prev,
              nearUniversitiesOnly: !prev.nearUniversitiesOnly,
              // If enabling, ensure P2P or All is visible
              ...(prev.ownerType === 'Company' ? { ownerType: 'All' } : {})
            }))}
            className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all border ${
              filter.nearUniversitiesOnly
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300'
            }`}
            title="Filter P2P cars parked near Malaysian University campuses (UiTM, Sunway, Monash, UCSI, UPM)"
          >
            <GraduationCap className={`w-3.5 h-3.5 ${filter.nearUniversitiesOnly ? 'text-amber-300' : 'text-emerald-600'}`} />
            <span>Near University Areas</span>
            {filter.nearUniversitiesOnly && <Check className="w-3 h-3 text-white" />}
          </button>
        </div>

        <div className="flex items-center gap-3 text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{displayFiltered}</strong> of {displayTotal} vehicles
          </span>
          {activeFiltersCount > 0 && (
            <button
              id="filter-reset-btn"
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset All</span>
            </button>
          )}
        </div>
      </div>

      {/* Expanded Multi-Category Filter Grid */}
      {isExpanded && (
        <div className="p-4 sm:p-6 bg-white space-y-5 animate-in fade-in duration-200">
          
          {/* 1. Price Range: Min and max slider for daily rental rate */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-amber-500" />
                Price Range (Daily Rental Rate)
              </label>
              <div className="text-sm font-bold text-slate-900 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
                RM {filter.minPrice} — RM {filter.maxPrice >= 1000 ? '1,000+' : filter.maxPrice} / day
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center pt-2">
              <div>
                <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>Minimum Rate</span>
                  <span className="font-semibold text-slate-800">RM {filter.minPrice}</span>
                </div>
                <input
                  id="filter-price-min-slider"
                  type="range"
                  min="50"
                  max="500"
                  step="10"
                  value={filter.minPrice}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setFilter(prev => ({
                      ...prev,
                      minPrice: Math.min(val, prev.maxPrice - 10),
                    }));
                  }}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>Maximum Rate</span>
                  <span className="font-semibold text-slate-800">RM {filter.maxPrice}</span>
                </div>
                <input
                  id="filter-price-max-slider"
                  type="range"
                  min="100"
                  max="1200"
                  step="25"
                  value={filter.maxPrice}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setFilter(prev => ({
                      ...prev,
                      maxPrice: Math.max(val, prev.minPrice + 10),
                    }));
                  }}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Quick Price Preset Chips */}
            <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-slate-200/60">
              <span className="text-[11px] text-slate-400 font-medium mr-1 py-0.5">Quick Presets:</span>
              <button
                onClick={() => setFilter(prev => ({ ...prev, minPrice: 50, maxPrice: 100 }))}
                className="text-xs px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:border-amber-400 hover:text-amber-700 transition-colors"
              >
                Under RM100
              </button>
              <button
                onClick={() => setFilter(prev => ({ ...prev, minPrice: 100, maxPrice: 250 }))}
                className="text-xs px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:border-amber-400 hover:text-amber-700 transition-colors"
              >
                RM100 - RM250 (Mid-Range)
              </button>
              <button
                onClick={() => setFilter(prev => ({ ...prev, minPrice: 250, maxPrice: 600 }))}
                className="text-xs px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:border-amber-400 hover:text-amber-700 transition-colors"
              >
                RM250 - RM600 (Executive)
              </button>
              <button
                onClick={() => setFilter(prev => ({ ...prev, minPrice: 600, maxPrice: 1200 }))}
                className="text-xs px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:border-amber-400 hover:text-amber-700 transition-colors"
              >
                RM600+ (Luxury &amp; Sports)
              </button>
              <button
                onClick={() => setFilter(prev => ({ ...prev, minPrice: 50, maxPrice: 1000 }))}
                className="text-xs px-2 py-1 rounded-md text-slate-400 hover:text-slate-600"
              >
                Reset Price
              </button>
            </div>
          </div>

          {/* 2. Grid of Core Categories & Attributes */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Vehicle Category */}
            <div>
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-slate-500" />
                Vehicle Category
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map(cat => {
                  const isSelected = filter.categories.includes(cat);
                  return (
                    <button
                      key={cat}
                      id={`filter-cat-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      onClick={() => setFilter(prev => ({
                        ...prev,
                        categories: toggleArrayItem(prev.categories, cat),
                      }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                        isSelected
                          ? 'bg-slate-900 text-white font-semibold shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-amber-400" />}
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transmission */}
            <div>
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-slate-500" />
                Transmission
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TRANSMISSIONS.map(trans => {
                  const isSelected = filter.transmissions.includes(trans);
                  return (
                    <button
                      key={trans}
                      id={`filter-trans-${trans.toLowerCase()}`}
                      onClick={() => setFilter(prev => ({
                        ...prev,
                        transmissions: toggleArrayItem(prev.transmissions, trans),
                      }))}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                        isSelected
                          ? 'bg-slate-900 text-white font-semibold shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-amber-400" />}
                      <span>{trans}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fuel Type */}
            <div>
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Fuel className="w-3.5 h-3.5 text-slate-500" />
                Fuel Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FUEL_TYPES.map(fuel => {
                  const isSelected = filter.fuelTypes.includes(fuel);
                  return (
                    <button
                      key={fuel}
                      id={`filter-fuel-${fuel.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      onClick={() => setFilter(prev => ({
                        ...prev,
                        fuelTypes: toggleArrayItem(prev.fuelTypes, fuel),
                      }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                        isSelected
                          ? 'bg-slate-900 text-white font-semibold shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-amber-400" />}
                      <span>{fuel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Vehicle Age */}
            <div>
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Vehicle Age
              </label>
              <div className="flex flex-wrap gap-1.5">
                {VEHICLE_AGES.map(age => {
                  const isSelected = filter.vehicleAge.includes(age);
                  return (
                    <button
                      key={age}
                      id={`filter-age-${age.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      onClick={() => setFilter(prev => ({
                        ...prev,
                        vehicleAge: toggleArrayItem(prev.vehicleAge, age),
                      }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-slate-950" />}
                      <span>{age}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* 3. Performance & Budget Spec Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            
            {/* Performance Tags: Luxury, Sports Car, High Horsepower */}
            <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
              <label className="text-xs font-bold text-amber-950 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                Performance Specs
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PERFORMANCE_TAGS.map(perf => {
                  const isSelected = filter.performance.includes(perf);
                  return (
                    <button
                      key={perf}
                      id={`filter-perf-${perf.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      onClick={() => setFilter(prev => ({
                        ...prev,
                        performance: toggleArrayItem(prev.performance, perf),
                      }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                          : 'bg-white hover:bg-amber-100/60 text-amber-900 border border-amber-200/60'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-slate-950" />}
                      <span>{perf}</span>
                      {perf === 'High Horsepower' && <span className="text-[10px] opacity-75">(170+ HP)</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget Picks: Under RM100/day, Economy, Lowest Price */}
            <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
              <label className="text-xs font-bold text-emerald-950 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Budget Picks
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_PICKS.map(budget => {
                  const isSelected = filter.budgetPicks.includes(budget);
                  return (
                    <button
                      key={budget}
                      id={`filter-budget-${budget.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      onClick={() => {
                        if (budget === 'Lowest Price') {
                          // Also set sort to price_asc for user convenience
                          setFilter(prev => ({
                            ...prev,
                            sortBy: 'price_asc',
                            budgetPicks: toggleArrayItem(prev.budgetPicks, budget),
                          }));
                        } else {
                          setFilter(prev => ({
                            ...prev,
                            budgetPicks: toggleArrayItem(prev.budgetPicks, budget),
                          }));
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-600 text-white font-bold shadow-xs'
                          : 'bg-white hover:bg-emerald-100/60 text-emerald-900 border border-emerald-200/60'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                      <span>{budget}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
