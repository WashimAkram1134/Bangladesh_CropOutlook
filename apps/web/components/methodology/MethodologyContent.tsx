'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowLeft,
  Database,
  Satellite,
  Map,
  BarChart2,
  AlertCircle,
  ExternalLink,
  Layers,
  Thermometer,
  CloudRain,
  Trees,
  Info,
  Sliders,
  FileText,
  Calculator,
  Scale,
  Wheat,
} from 'lucide-react';
import { api, type MetadataResponse } from '@/lib/api';

const FALLBACK_METADATA: MetadataResponse = {
  release_id: 'EXP36_20261016T035235Z_5543b2fe',
  release_status: 'artifact_verified_research_candidate',
  built_utc: '2026-10-16T03:52:35Z',
  forecast_planning_date: '2026-10-15',
  forecast_as_of_month: '2026-09-01',
  districts_count: 64,
  crops: ['Aman Rice', 'Aus Rice', 'Boro Rice', 'Potato', 'Wheat', 'Jute'],
  seasons: ['Rabi 2026–27', 'Kharif-I 2027', 'Kharif-II 2027'],
  rf_feature_columns: [
    'Crop',
    'Yield_lag1',
    'Yield_lag2',
    'Yield_3yr_avg_prior',
    'Area_Hectares',
    'soil_ph_10cm',
    'elevation',
    'slope',
    'rainfall_mm',
    'temperature_c',
    'ndvi',
    'soil_moisture_7_28cm',
    'seasonal_evi',
  ],
  sarima_specification: {
    order: [1, 0, 0],
    seasonal_order: [1, 0, 0, 12],
    retry_protocol: 'adaptive_convergence_v2',
  },
  operational_sarima_converged: 320,
  season_policy: 'Kharif-I Mar15-Jul14, Kharif-II Jul15-Oct14, Rabi Oct15-Mar14; rollover at 70% elapsed',
  district_production_rule: 'RF predicted yield × latest available BBS district-crop area',
  user_area_rule: 'User-entered hectares multiply predicted yield AFTER inference',
  limitations: [
    'Operational future-season yield error has not been established by a fully as-of-safe end-to-end historical backtest.',
    'Long lead times of 7, 10, and 13 months remain provisional and should be rechecked 7–14 days before season onset (e.g., March 1–8 for Kharif-I, July 1–8 for Kharif-II, October 1–8 for Rabi).',
    'District production estimates assume the latest reported BBS crop area; actual planted area may vary.',
    'Published BBS history for several target crops has lag age greater than one year.',
    'Three missing historical July EVI observations were interpolated and explicitly audited.',
    'Forecasts represent district agro-ecological averages, not parcel-level guarantees.',
    'System does not account for acute mid-season extreme events (cyclones, flash floods, sudden pest outbreaks).',
  ],
  variable_freshness: {
    rainfall_mm: {
      variable: 'rainfall_mm',
      label: 'Monthly Rainfall',
      unit: 'mm',
      source: 'ERA5-Land (ECMWF)',
      from_date: '2000-01-01',
      to_date: '2026-09-01',
      latest_month: 'September 2026',
      missing_count: 0,
    },
    temperature_c: {
      variable: 'temperature_c',
      label: '2m Air Temperature',
      unit: '°C',
      source: 'ERA5-Land (ECMWF)',
      from_date: '2000-01-01',
      to_date: '2026-09-01',
      latest_month: 'September 2026',
      missing_count: 0,
    },
    soil_moisture_7_28cm: {
      variable: 'soil_moisture_7_28cm',
      label: 'Soil Moisture (7–28 cm)',
      unit: 'm³/m³',
      source: 'ERA5-Land (ECMWF)',
      from_date: '2000-02-01',
      to_date: '2026-09-01',
      latest_month: 'September 2026',
      missing_count: 64,
    },
    ndvi: {
      variable: 'ndvi',
      label: 'Vegetation Greenness (NDVI)',
      unit: 'index (-1 to 1)',
      source: 'MODIS MOD13A3 (NASA)',
      from_date: '2000-02-01',
      to_date: '2026-08-01',
      latest_month: 'August 2026',
      missing_count: 128,
    },
    evi: {
      variable: 'evi',
      label: 'Enhanced Veg. Index (EVI)',
      unit: 'index (-1 to 1)',
      source: 'MODIS MOD13A3 (NASA)',
      from_date: '2000-02-01',
      to_date: '2026-08-01',
      latest_month: 'August 2026',
      missing_count: 131,
    },
  },
  crop_evaluation_metrics: {
    'Aman Rice': { crop: 'Aman Rice', mae_t_ha: 0.144, typical_diff_display: '≈0.14 t/ha', evaluation_basis: '2024–2025 chronological holdouts' },
    'Aus Rice': { crop: 'Aus Rice', mae_t_ha: 0.165, typical_diff_display: '≈0.17 t/ha', evaluation_basis: '2024–2025 chronological holdouts' },
    'Boro Rice': { crop: 'Boro Rice', mae_t_ha: 0.214, typical_diff_display: '≈0.21 t/ha', evaluation_basis: '2024 chronological holdout' },
    'Jute': { crop: 'Jute', mae_t_ha: 0.103, typical_diff_display: '≈0.10 t/ha', evaluation_basis: '2024–2025 chronological holdouts' },
    'Potato': { crop: 'Potato', mae_t_ha: 1.379, typical_diff_display: '≈1.38 t/ha', evaluation_basis: '2024–2025 chronological holdouts' },
    'Wheat': { crop: 'Wheat', mae_t_ha: 0.294, typical_diff_display: '≈0.29 t/ha', evaluation_basis: '2024–2025 chronological holdouts' },
  },
  rf_overall_metrics: [
    { test_year: 2024, mode: 'Observed Environment (N=384)', n: 384, crops_count: 6, mae_t_ha: 0.343, rmse_t_ha: 0.656, r2: 0.9909 },
    { test_year: 2025, mode: 'Observed Environment (N=320)', n: 320, crops_count: 5, mae_t_ha: 0.465, rmse_t_ha: 1.067, r2: 0.9800 },
  ],
};

// Example reference prices dataset with explicit distinctions
const REFERENCE_PRICES_DATA = [
  {
    crop: 'Boro Rice',
    productForm: 'Rough Paddy',
    samplePrice: '৳ 36.00 / kg',
    priceType: 'Wholesale Reference Benchmark',
    source: 'Department of Agricultural Marketing (DAM)',
    date: 'May 5, 2026',
    notes: 'Official wholesale paddy reference rate during Boro harvest window.',
  },
  {
    crop: 'Aman Rice',
    productForm: 'Rough Paddy',
    samplePrice: '৳ 34.00 / kg',
    priceType: 'Wholesale Reference Benchmark',
    source: 'Department of Agricultural Marketing (DAM)',
    date: 'November 9, 2025',
    notes: 'Wholesale paddy reference rate during Aman harvest peak.',
  },
  {
    crop: 'Aus Rice',
    productForm: 'Rough Paddy',
    samplePrice: '৳ 32.00 / kg',
    priceType: 'Wholesale Approximate Benchmark',
    source: 'Department of Agricultural Marketing (DAM)',
    date: 'July 2026',
    notes: 'Seasonal wholesale reference estimate for early-monsoon Aus paddy.',
  },
  {
    crop: 'Wheat',
    productForm: 'Whole Grain',
    samplePrice: '৳ 36.00 / kg',
    priceType: 'Wholesale Reference Benchmark',
    source: 'Department of Agricultural Marketing (DAM)',
    date: 'April 2026',
    notes: 'Wholesale grain rate during domestic winter harvest window.',
  },
  {
    crop: 'Potato',
    productForm: 'Fresh Table Potato',
    samplePrice: '৳ 17.50–22.00 / kg',
    priceType: 'Wholesale Reference Range',
    source: 'Department of Agricultural Marketing (DAM)',
    date: 'March–April 2026',
    notes: 'Midpoint wholesale rate from cold-storage and post-harvest markets.',
  },
  {
    crop: 'Jute',
    productForm: 'Raw Fiber (Tossa/Deshi)',
    samplePrice: '৳ 3,862.50 / maund (৳ 103.48 / kg)',
    priceType: 'Wholesale Market Benchmark',
    source: 'Department of Agricultural Marketing (DAM)',
    date: 'October 2026',
    notes: 'Wholesale raw jute benchmark (1 maund = 37.3242 kg).',
  },
];

export function MethodologyContent() {
  const [meta, setMeta] = useState<MetadataResponse>(FALLBACK_METADATA);
  const [showTechnical, setShowTechnical] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return (
        new URLSearchParams(window.location.search).get('tech') === 'true' ||
        window.location.hash === '#research-technical-details'
      );
    }
    return false;
  });
  const [activeTechnicalTab, setActiveTechnicalTab] = useState<
    'models' | 'evaluation' | 'provenance' | 'limitations' | 'conversion' | 'release'
  >('models');

  // Progressive disclosure toggles for Level 1/2
  const [showSeasonRollover, setShowSeasonRollover] = useState<boolean>(false);
  const [showLandConversion, setShowLandConversion] = useState<boolean>(false);
  const [showPaddyCalculation, setShowPaddyCalculation] = useState<boolean>(false);
  const [showPriceSources, setShowPriceSources] = useState<boolean>(false);
  const [expandedSource, setExpandedSource] = useState<string | null>(null);

  useEffect(() => {
    api
      .getMetadata()
      .then((data) => {
        if (data) setMeta(data);
      })
      .catch((err) => {
        console.warn('Using local fallback metadata:', err);
      });
  }, []);

  const variableFreshness = meta.variable_freshness || FALLBACK_METADATA.variable_freshness!;
  const cropMetrics = meta.crop_evaluation_metrics || FALLBACK_METADATA.crop_evaluation_metrics!;
  const rfMetrics = meta.rf_overall_metrics || FALLBACK_METADATA.rf_overall_metrics!;

  const handleOpenLimitations = () => {
    setShowTechnical(true);
    setActiveTechnicalTab('limitations');
    setTimeout(() => {
      document.getElementById('research-technical-details')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 pb-16">
      {/* ── Top Navigation Bar ───────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#15803d] hover:text-[#134e35] transition-colors bg-white px-3.5 py-2 rounded-full border border-[#edf2ee] shadow-2xs hover:shadow-xs"
        >
          <ArrowLeft size={14} />
          <span>Back to Forecast Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1 rounded-full bg-[#eafaf1] text-[#15803d] font-bold border border-[#c9eed7] flex items-center gap-1.5 shadow-2xs">
            <ShieldCheck size={14} className="text-[#15803d]" />
            Research-Based Forecasts
          </span>
        </div>
      </div>

      {/* ── 1. Page Header ────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#edf2ee] shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#141c17] tracking-tight">
              Data & Methodology
            </h1>
            <p className="text-sm md:text-base text-[#526359] mt-2 leading-relaxed">
              Learn how our agricultural forecasts are prepared, where the information comes from, and how to use the results.
            </p>
          </div>

          {/* Two Compact Overview Metrics */}
          <div className="flex items-center gap-3 bg-[#fafcfa] p-3 rounded-2xl border border-[#edf2ee] shrink-0">
            <div className="px-3 text-right">
              <div className="text-[10px] text-[#7a8b81] font-bold uppercase tracking-wider">Coverage</div>
              <div className="text-base font-extrabold text-[#141c17] mt-0.5">64 Districts</div>
              <div className="text-[10px] text-[#7a8b81]">All Bangladesh</div>
            </div>
            <div className="h-10 w-px bg-[#edf2ee]" />
            <div className="px-3 text-right">
              <div className="text-[10px] text-[#7a8b81] font-bold uppercase tracking-wider">Forecast Records</div>
              <div className="text-base font-extrabold text-[#15803d] mt-0.5">384 Crop Forecasts</div>
              <div className="text-[10px] text-[#7a8b81]">One per district & crop</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 2. SECTION 1: ABOUT THIS FORECAST (LEVEL 1: General Info) ─── */}
      <section className="bg-white rounded-3xl p-6 md:p-8 border border-[#edf2ee] shadow-sm space-y-6">
        <div className="flex items-start justify-between border-b border-[#edf2ee] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#15803d]" />
              <h2 className="text-lg md:text-xl font-bold text-[#141c17]">
                About This Forecast
              </h2>
            </div>
            <p className="text-xs md:text-sm text-[#64746b] mt-1">
              Understand how we estimate crop harvests and what the results mean for your planning.
            </p>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#f0faf4] text-[#15803d] font-bold border border-[#c9eed7] shrink-0">
            Overview
          </span>
        </div>

        {/* Four Compact Informational Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card A — How Are Forecasts Prepared? */}
          <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#134e35] mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#eafaf1] flex items-center justify-center text-[#15803d]">
                  <FileText size={16} />
                </div>
                <h3 className="font-bold text-sm text-[#141c17]">How Are Forecasts Prepared?</h3>
              </div>
              <p className="text-xs text-[#374151] leading-relaxed">
                We use previous crop records, weather information, vegetation conditions, soil moisture, and local land characteristics to estimate future crop yields.
              </p>
            </div>
            <div className="pt-3 border-t border-[#e5ebe6] flex flex-wrap gap-1.5 text-[11px]">
              <span className="px-2 py-0.5 rounded-lg bg-white border border-[#e5ebe6] text-[#4b5563] font-medium">Previous Crop Records</span>
              <span className="px-2 py-0.5 rounded-lg bg-white border border-[#e5ebe6] text-[#4b5563] font-medium">Seasonal Weather</span>
              <span className="px-2 py-0.5 rounded-lg bg-white border border-[#e5ebe6] text-[#4b5563] font-medium">Soil Moisture</span>
              <span className="px-2 py-0.5 rounded-lg bg-white border border-[#e5ebe6] text-[#4b5563] font-medium">Vegetation Greenness</span>
              <span className="px-2 py-0.5 rounded-lg bg-white border border-[#e5ebe6] text-[#4b5563] font-medium">Terrain Attributes</span>
            </div>
          </div>

          {/* Card B — When Was the Information Updated? */}
          <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#134e35] mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#eafaf1] flex items-center justify-center text-[#15803d]">
                  <Calendar size={16} />
                </div>
                <h3 className="font-bold text-sm text-[#141c17]">When Was the Information Updated?</h3>
              </div>
              <p className="text-xs text-[#374151] leading-relaxed">
                Forecasts are compiled from the most recently verified monthly environmental cutoffs and published agricultural records:
              </p>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white p-2 rounded-xl border border-[#e5ebe6] flex justify-between items-center">
                <span className="text-[#64746b]">Latest Weather:</span>
                <span className="font-bold text-[#141c17]">September 2026</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-[#e5ebe6] flex justify-between items-center">
                <span className="text-[#64746b]">Latest Satellite:</span>
                <span className="font-bold text-[#141c17]">August 2026</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-[#e5ebe6] flex justify-between items-center">
                <span className="text-[#64746b]">Crop Statistics:</span>
                <span className="font-bold text-[#141c17]">2006–2024 Series</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-[#e5ebe6] flex justify-between items-center">
                <span className="text-[#64746b]">Forecast Release:</span>
                <span className="font-bold text-[#15803d]">October 15, 2026</span>
              </div>
            </div>
          </div>

          {/* Card C — Why Are Forecasts Estimates? */}
          <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#134e35] mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#eafaf1] flex items-center justify-center text-[#15803d]">
                  <AlertCircle size={16} />
                </div>
                <h3 className="font-bold text-sm text-[#141c17]">Why Are Forecasts Estimates?</h3>
              </div>
              <p className="text-xs text-[#374151] leading-relaxed">
                Crop harvests depend on many conditions that can change throughout the season. Our forecasts help you plan ahead, but actual results may be higher or lower.
              </p>
            </div>
            <p className="text-[11px] text-[#64746b] pt-2 border-t border-[#e5ebe6] leading-relaxed">
              Use these estimates to help plan seed, fertilizer, and land allocation ahead of the season.
            </p>
          </div>

          {/* Card D — When Should You Check for Updates? */}
          <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#134e35] mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#eafaf1] flex items-center justify-center text-[#15803d]">
                  <Clock size={16} />
                </div>
                <h3 className="font-bold text-sm text-[#141c17]">When Should You Check for Updates?</h3>
              </div>
              <p className="text-xs text-[#374151] leading-relaxed">
                For upcoming seasons, we recommend checking again 7–14 days before the season begins:
              </p>
            </div>

            <div className="pt-2 space-y-1.5 text-xs">
              <div
                className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-[#e5ebe6] cursor-help"
                title="This growing season has started. Check whether a newer forecast is available."
              >
                <span className="text-[#64746b]">Rabi 2026–27 (Boro, Potato, Wheat):</span>
                <span className="font-bold text-[#059669]">Active Season (In Progress)</span>
              </div>
              <div
                className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-[#e5ebe6] cursor-help"
                title="Check during this period for a more up-to-date forecast before the growing season begins. New information may help improve the estimate."
              >
                <span className="text-[#64746b]">Kharif-I 2027 (Aus, Jute):</span>
                <span className="font-bold text-[#141c17]">Recommended time to check again: March 1–8, 2027</span>
              </div>
              <div
                className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-[#e5ebe6] cursor-help"
                title="Check during this period for a more up-to-date forecast before the growing season begins. New information may help improve the estimate."
              >
                <span className="text-[#64746b]">Kharif-II 2027 (Aman Rice):</span>
                <span className="font-bold text-[#141c17]">Recommended time to check again: July 1–8, 2027</span>
              </div>
              <div
                className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-[#e5ebe6] cursor-help"
                title="Check during this period for a more up-to-date forecast before the growing season begins. New information may help improve the estimate."
              >
                <span className="text-[#64746b]">Rabi 2027–28 (Boro, Potato, Wheat):</span>
                <span className="font-bold text-[#141c17]">Recommended time to check again: October 1–8, 2027</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. SECTION 2: DATA SOURCES & AGRICULTURAL SEASONS (LEVEL 2) ── */}
      <section className="bg-white rounded-3xl p-6 md:p-8 border border-[#edf2ee] shadow-sm space-y-8">
        {/* ── A. Our Data Sources ────────────────────────────────────── */}
        <div className="space-y-4">
          <div className="border-b border-[#edf2ee] pb-4">
            <div className="flex items-center gap-2">
              <Database size={18} className="text-[#134e35]" />
              <h2 className="text-lg md:text-xl font-bold text-[#141c17]">
                Our Data Sources
              </h2>
            </div>
            <p className="text-xs md:text-sm text-[#64746b] mt-1">
              Our forecasts use agricultural statistics, weather records, satellite observations and geographic information.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Source 1: BBS */}
            <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[#141c17]">
                  <Database size={16} className="text-[#15803d]" />
                  <span>Bangladesh Bureau of Statistics (BBS)</span>
                </div>
                <a
                  href="https://bbs.gov.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#15803d] hover:underline flex items-center gap-1 font-semibold shrink-0"
                >
                  <span>bbs.gov.bd</span>
                  <ExternalLink size={12} />
                </a>
              </div>
              <p className="text-[#4b5563] leading-relaxed">
                Historical district crop yield, production, and cultivated area. Used as the primary training baseline for target crop yields and district harvested acreage.
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#64746b] pt-1">
                <div>• Data: Agricultural census & crop-cutting surveys</div>
                <div>• Period: 1971 / 2006–2024 series</div>
              </div>
              <button
                type="button"
                onClick={() => setExpandedSource(expandedSource === 'bbs' ? null : 'bbs')}
                className="text-xs text-[#15803d] font-bold hover:underline flex items-center gap-1 pt-1"
              >
                <span>{expandedSource === 'bbs' ? 'Hide Details' : 'View Details'}</span>
                {expandedSource === 'bbs' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {expandedSource === 'bbs' && (
                <div className="p-3 rounded-xl bg-white border border-[#e5ebe6] text-[11px] text-[#4b5563] space-y-1.5 animate-in fade-in">
                  <p>
                    <strong>Methodology:</strong> BBS gathers crop data via objective sample crop cutting combined with subjective agricultural reporting.
                  </p>
                  <p>
                    <strong>Rice Output Definition:</strong> All BBS rice production values represent clean/husked rice equivalent.
                  </p>
                </div>
              )}
            </div>

            {/* Source 2: ERA5-Land */}
            <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[#141c17]">
                  <Satellite size={16} className="text-[#15803d]" />
                  <span>ERA5-Land — ECMWF</span>
                </div>
                <a
                  href="https://cds.climate.copernicus.eu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#15803d] hover:underline flex items-center gap-1 font-semibold shrink-0"
                >
                  <span>copernicus.eu</span>
                  <ExternalLink size={12} />
                </a>
              </div>
              <p className="text-[#4b5563] leading-relaxed">
                Monthly climate records for rainfall, 2m air temperature, and root-zone soil moisture. Gridded at 0.1° resolution (~9 km) and aggregated across each district boundary.
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#64746b] pt-1">
                <div>• Data: Gridded atmospheric reanalysis</div>
                <div>• Verified: Through September 2026</div>
              </div>
              <button
                type="button"
                onClick={() => setExpandedSource(expandedSource === 'era5' ? null : 'era5')}
                className="text-xs text-[#15803d] font-bold hover:underline flex items-center gap-1 pt-1"
              >
                <span>{expandedSource === 'era5' ? 'Hide Details' : 'View Details'}</span>
                {expandedSource === 'era5' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {expandedSource === 'era5' && (
                <div className="p-3 rounded-xl bg-white border border-[#e5ebe6] text-[11px] text-[#4b5563] space-y-1.5 animate-in fade-in">
                  <p>
                    <strong>Reanalysis Physics:</strong> ERA5-Land combines historical surface weather station observations with numerical models to estimate continuous hourly and monthly weather.
                  </p>
                  <p>
                    <strong>Layers Ingested:</strong> Monthly accumulated rainfall (mm), 2m mean air temperature (°C), and Volumetric Soil Water Layer 2 (7–28 cm depth).
                  </p>
                </div>
              )}
            </div>

            {/* Source 3: MODIS */}
            <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[#141c17]">
                  <Satellite size={16} className="text-[#15803d]" />
                  <span>MODIS — NASA (Terra MOD13A3)</span>
                </div>
                <a
                  href="https://modis.gsfc.nasa.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#15803d] hover:underline flex items-center gap-1 font-semibold shrink-0"
                >
                  <span>nasa.gov</span>
                  <ExternalLink size={12} />
                </a>
              </div>
              <p className="text-[#4b5563] leading-relaxed">
                Satellite Earth observation imagery delivering monthly 1 km vegetation greenness indicators (NDVI and Enhanced Vegetation Index EVI) to capture crop canopy vigor.
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#64746b] pt-1">
                <div>• Data: Optical vegetation indices</div>
                <div>• Verified: Through August 2026</div>
              </div>
              <button
                type="button"
                onClick={() => setExpandedSource(expandedSource === 'modis' ? null : 'modis')}
                className="text-xs text-[#15803d] font-bold hover:underline flex items-center gap-1 pt-1"
              >
                <span>{expandedSource === 'modis' ? 'Hide Details' : 'View Details'}</span>
                {expandedSource === 'modis' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {expandedSource === 'modis' && (
                <div className="p-3 rounded-xl bg-white border border-[#e5ebe6] text-[11px] text-[#4b5563] space-y-1.5 animate-in fade-in">
                  <p>
                    <strong>Quality Filtering:</strong> Observations undergo cloud and aerosol quality masking.
                  </p>
                  <p>
                    <strong>Audited Historical Repair:</strong> Three missing July EVI values in historical series were interpolated using district seasonal baselines and audited explicitly.
                  </p>
                </div>
              )}
            </div>

            {/* Source 4: Geographic & Soil Baseline */}
            <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#edf2ee] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[#141c17]">
                  <Map size={16} className="text-[#15803d]" />
                  <span>Geographic and Soil Information</span>
                </div>
                <span className="text-xs text-[#64746b] font-medium">Standard Reference</span>
              </div>
              <p className="text-[#4b5563] leading-relaxed">
                District administrative boundaries, soil characteristics (pH at 0–10 cm depth), elevation, and terrain slope. Represents permanent geographic and soil characteristics.
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#64746b] pt-1">
                <div>• Data: Topography & soil chemistry</div>
                <div>• Coverage: 64 district boundaries</div>
              </div>
              <button
                type="button"
                onClick={() => setExpandedSource(expandedSource === 'gis' ? null : 'gis')}
                className="text-xs text-[#15803d] font-bold hover:underline flex items-center gap-1 pt-1"
              >
                <span>{expandedSource === 'gis' ? 'Hide Details' : 'View Details'}</span>
                {expandedSource === 'gis' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {expandedSource === 'gis' && (
                <div className="p-3 rounded-xl bg-white border border-[#e5ebe6] text-[11px] text-[#4b5563] space-y-1.5 animate-in fade-in">
                  <p>
                    <strong>Terrain Features:</strong> Shuttle Radar Topography Mission (SRTM) digital elevation and calculated slope metrics per district.
                  </p>
                  <p>
                    <strong>Soil Baseline:</strong> Soil pH at 10 cm layer derived from agricultural soil surveying records.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── B. Bangladesh Agricultural Seasons ───────────────────────── */}
        <div className="space-y-4 pt-4 border-t border-[#edf2ee]">
          <div className="border-b border-[#edf2ee] pb-3">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-[#134e35]" />
              <h2 className="text-lg md:text-xl font-bold text-[#141c17]">
                Agricultural Seasons in Bangladesh
              </h2>
            </div>
            <p className="text-xs md:text-sm text-[#64746b] mt-1">
              See which crops are included in each planting season.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Rabi Card */}
            <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#15803d]">Rabi Season</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Winter</span>
              </div>
              <div className="text-xs font-semibold text-[#141c17]">October 15 – March 14</div>
              <div className="font-medium text-[#15803d]">Boro Rice, Potato, Wheat</div>
              <p className="text-[#64746b] leading-relaxed text-[11px]">
                Dry winter period with cool temperatures and low rainfall, heavily dependent on surface and groundwater irrigation.
              </p>
            </div>

            {/* Kharif-I Card */}
            <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#d97706]">Kharif-I Season</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Early Summer</span>
              </div>
              <div className="text-xs font-semibold text-[#141c17]">March 15 – July 14</div>
              <div className="font-medium text-[#d97706]">Aus Rice, Jute</div>
              <p className="text-[#64746b] leading-relaxed text-[11px]">
                Pre-monsoon summer period with rising temperatures, thunderstorms (Nor&apos;westers), and transition into summer monsoon.
              </p>
            </div>

            {/* Kharif-II Card */}
            <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#2563eb]">Kharif-II Season</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">Monsoon</span>
              </div>
              <div className="text-xs font-semibold text-[#141c17]">July 15 – October 14</div>
              <div className="font-medium text-[#2563eb]">Aman Rice</div>
              <p className="text-[#64746b] leading-relaxed text-[11px]">
                Main monsoon rainfed season representing the country&apos;s largest acreage, characterized by heavy rains and seasonal inundation.
              </p>
            </div>
          </div>

          {/* Expandable: How is the default planning season selected? */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowSeasonRollover(!showSeasonRollover)}
              className="text-xs text-[#15803d] font-bold hover:underline flex items-center gap-1.5"
            >
              <span>How is the default planning season selected?</span>
              {showSeasonRollover ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {showSeasonRollover && (
              <div className="mt-3 p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] text-xs text-[#4b5563] space-y-2 leading-relaxed animate-in fade-in">
                <p>
                  <strong>The 70% Planning Rollover Rule:</strong> The application automatically defaults to the currently active season until 70% of its calendar days have elapsed. Once 70% has passed (for instance, late January during Rabi), farmer planning attention naturally shifts toward preparing for the upcoming season (Kharif-I) to arrange seeds, land tillage, and financing.
                </p>
                <p>
                  <strong>Planning Dates vs. Modeling Months:</strong> The precise calendar dates (e.g. October 15) govern user-facing seasonal selection. In scientific modeling, historical features are grouped across full calendar months (e.g. October through March) to match monthly satellite and weather reporting.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── 4. SECTION 3: ACCURACY & PLANNING GUIDANCE (LEVEL 1 & 2) ─── */}
      <section className="bg-white rounded-3xl p-6 md:p-8 border border-[#edf2ee] shadow-sm space-y-8">
        {/* ── A. Understanding Forecast Accuracy ──────────────────────── */}
        <div className="space-y-4">
          <div className="border-b border-[#edf2ee] pb-3">
            <div className="flex items-center gap-2">
              <BarChart2 size={18} className="text-[#134e35]" />
              <h2 className="text-lg md:text-xl font-bold text-[#141c17]">
                How Close Were Previous Estimates?
              </h2>
            </div>
            <p className="text-xs md:text-sm text-[#64746b] mt-1">
              We compared earlier predictions with recorded crop yields to understand how much results differed on average.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(cropMetrics).map(([cName, info]) => (
              <div key={cName} className="bg-[#fafcfa] rounded-2xl p-3.5 border border-[#edf2ee] text-center shadow-2xs">
                <div className="text-xs font-bold text-[#141c17] truncate">{cName}</div>
                <div className="text-base font-extrabold text-[#15803d] my-1">
                  {info.typical_diff_display}
                </div>
                <div className="text-[10px] text-[#64746b] leading-tight">Average difference in past tests</div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-[#f0faf4] border border-[#c9eed7] text-xs text-[#14532d] space-y-1.5 leading-relaxed">
            <p>
              <strong>What this number means:</strong> This number shows how far predictions differed from actual harvests on average in historical tests. Your future harvest could differ by more or less.
            </p>
            <p className="text-[11px] text-[#166534]">
              <strong>Important:</strong> Historical tests evaluated models using observed environmental conditions. Operational future forecasts rely on projected weather conditions, which introduce additional environmental uncertainty.
            </p>
          </div>
        </div>

        {/* ── B. What to Know Before Using a Forecast ──────────────────── */}
        <div className="space-y-3 pt-4 border-t border-[#edf2ee]">
          <h3 className="font-bold text-sm text-[#141c17] flex items-center gap-2">
            <Info size={16} className="text-[#15803d]" />
            What to Know Before Using a Forecast
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#374151]">
            <div className="p-3.5 rounded-xl bg-[#fafcfa] border border-[#edf2ee] flex items-start gap-2">
              <span className="text-[#15803d] font-bold">•</span>
              <span><strong>Actual harvests may differ:</strong> Local growing conditions, sudden pest outbreaks, and farm-specific care influence final yield.</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#fafcfa] border border-[#edf2ee] flex items-start gap-2">
              <span className="text-[#15803d] font-bold">•</span>
              <span><strong>Weather can change:</strong> Forecasts use seasonal patterns, but unexpected dry spells or excessive rain can alter outcomes.</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#fafcfa] border border-[#edf2ee] flex items-start gap-2">
              <span className="text-[#15803d] font-bold">•</span>
              <span><strong>District-level averages:</strong> Predictions describe the expected average across a district, not guaranteed results for single plots.</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#fafcfa] border border-[#edf2ee] flex items-start gap-2">
              <span className="text-[#15803d] font-bold">•</span>
              <span><strong>Planted area assumption:</strong> District production estimates use latest recorded crop areas until newer census records are available.</span>
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between flex-wrap gap-2">
            <p className="text-[11px] text-[#64746b]">
              Sample prices and cultivation-cost assumptions are illustrative planning benchmarks, not guaranteed future market outcomes.
            </p>
            <button
              type="button"
              onClick={handleOpenLimitations}
              className="text-xs font-bold text-[#15803d] hover:text-[#134e35] underline flex items-center gap-1"
            >
              <span>Read Detailed Research Limitations</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* ── C. About Crop Planning Estimates ────────────────────────── */}
        <div className="space-y-4 pt-4 border-t border-[#edf2ee]">
          <div className="border-b border-[#edf2ee] pb-3">
            <div className="flex items-center gap-2">
              <Wheat size={18} className="text-[#134e35]" />
              <h3 className="text-base font-bold text-[#141c17]">
                About Crop Planning Estimates
              </h3>
            </div>
            <p className="text-xs text-[#64746b] mt-0.5">
              How the Smart Crop & Season Planner calculates harvests, paddy quantities, and earnings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-1.5">
              <div className="font-bold text-[#15803d] text-xs">Step 1 — Estimate Harvest</div>
              <p className="text-[#374151] leading-relaxed">
                We estimate crop yields using historical agricultural records and local growing conditions for your district.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-1.5">
              <div className="font-bold text-[#15803d] text-xs">Step 2 — Estimate Paddy Quantity</div>
              <p className="text-[#374151] leading-relaxed">
                For rice crops, we provide a separate paddy-equivalent estimate so farmers can explore possible selling values using paddy prices.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-1.5">
              <div className="font-bold text-[#15803d] text-xs">Step 3 — Explore Possible Earnings</div>
              <p className="text-[#374151] leading-relaxed">
                Sample crop prices help you explore possible sales values. You can change these prices and enter farming expenses to compare different situations.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 font-semibold flex items-center gap-2">
            <AlertCircle size={15} className="text-amber-700 shrink-0" />
            <span>Sample prices are for planning only and are not guaranteed selling prices.</span>
          </div>

          {/* Two Expandable Panels: Paddy Calculation & Price Sources */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Expandable 1: How paddy is calculated */}
            <div className="border border-[#edf2ee] rounded-2xl p-4 bg-[#fafcfa]">
              <button
                type="button"
                onClick={() => setShowPaddyCalculation(!showPaddyCalculation)}
                className="w-full flex items-center justify-between text-xs font-bold text-[#141c17] text-left"
              >
                <span>How is paddy harvest estimated?</span>
                {showPaddyCalculation ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showPaddyCalculation && (
                <div className="mt-3 pt-3 border-t border-[#edf2ee] text-xs text-[#4b5563] space-y-2 leading-relaxed animate-in fade-in">
                  <p>
                    <strong>BBS Measurement Standard:</strong> In BBS agricultural statistics, official rice production is reported in clean/husked rice:
                  </p>
                  <div className="p-2 rounded-lg bg-white border border-[#edf2ee] font-mono text-[#15803d] text-[11px]">
                    Clean Rice = Paddy × 2/3 (0.6667)
                    <br />
                    <strong>Therefore: Paddy = Clean Rice × 3/2 (1.5000)</strong>
                  </div>
                  <p className="text-[11px] text-[#6b7c72]">
                    <em>Source:</em> BBS Yearbook of Agricultural Statistics 2016, Chapter 1.
                  </p>
                  <p className="text-[11px] text-[#6b7c72]">
                    <em>Note:</em> The original research forecasts produce clean-rice equivalent yield. The paddy estimate applies this demonstration conversion assumption to assist farm-gate price comparison. Actual milling recovery varies with parboiling method and paddy moisture (typically 62%–68%).
                  </p>
                </div>
              )}
            </div>

            {/* Expandable 2: View Example Price Sources */}
            <div className="border border-[#edf2ee] rounded-2xl p-4 bg-[#fafcfa]">
              <button
                type="button"
                onClick={() => setShowPriceSources(!showPriceSources)}
                className="w-full flex items-center justify-between text-xs font-bold text-[#141c17] text-left"
              >
                <span>View Example Price Sources</span>
                {showPriceSources ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showPriceSources && (
                <div className="mt-3 pt-3 border-t border-[#edf2ee] text-xs text-[#4b5563] space-y-2 animate-in fade-in">
                  <p className="text-[11px] text-[#6b7c72]">
                    Sample wholesale prices are historical benchmarks from the Department of Agricultural Marketing (DAM):
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[10.5px]">
                      <thead>
                        <tr className="border-b border-[#edf2ee] font-bold text-[#141c17]">
                          <th className="py-1">Crop</th>
                          <th className="py-1">Form</th>
                          <th className="py-1">Sample Price</th>
                          <th className="py-1">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf2ee]">
                        {REFERENCE_PRICES_DATA.map((p) => (
                          <tr key={p.crop}>
                            <td className="py-1 font-semibold">{p.crop}</td>
                            <td className="py-1 text-[#64746b]">{p.productForm}</td>
                            <td className="py-1 font-bold text-[#15803d]">{p.samplePrice}</td>
                            <td className="py-1 text-[#64746b]">{p.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[10px] text-[#7a8b81] pt-1">
                    You can change these prices directly in the planner to match current rates in your local market.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── D. Land Measurements Used in Calculator ─────────────────── */}
        <div className="space-y-3 pt-4 border-t border-[#edf2ee]">
          <div className="flex items-center gap-2">
            <Calculator size={18} className="text-[#134e35]" />
            <h3 className="text-base font-bold text-[#141c17]">
              Land Measurements Used in the Calculator
            </h3>
          </div>
          <p className="text-xs text-[#374151] leading-relaxed">
            You can enter your land using hectares, acres, decimals, katha or bigha. The application converts your selected unit automatically before estimating production.
          </p>

          <button
            type="button"
            onClick={() => setShowLandConversion(!showLandConversion)}
            className="text-xs text-[#15803d] font-bold hover:underline flex items-center gap-1.5 pt-1"
          >
            <span>{showLandConversion ? 'Hide Land Conversion Standards' : 'View Land Conversion Standards'}</span>
            {showLandConversion ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showLandConversion && (
            <div className="mt-3 p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] text-xs space-y-3 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#374151]">
                <div className="bg-white p-3 rounded-xl border border-[#edf2ee] space-y-1">
                  <div className="font-bold text-[#141c17]">Standard Units</div>
                  <div>• <strong>Hectare (হেক্টর):</strong> 10,000 m² (canonical research base)</div>
                  <div>• <strong>Acre (একর):</strong> 0.4047 hectare (100 decimals)</div>
                  <div>• <strong>Decimal / Shotok (শতক):</strong> 1/100 acre (40.47 m²)</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-[#edf2ee] space-y-1">
                  <div className="font-bold text-[#141c17]">Local Standard Conventions</div>
                  <div>• <strong>Standard Katha (কাঠা):</strong> 720 sq ft (66.89 m²)</div>
                  <div>• <strong>Standard Bigha (বিঘা):</strong> 20 katha (14,400 sq ft = 0.1338 ha)</div>
                  <div className="text-[10px] text-[#7a8b81] pt-1">
                    <em>Note:</em> Local katha/bigha conventions vary across districts. The calculator applies the standard 720 sq ft katha standard.
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#edf2ee] text-[11px] text-[#64746b] space-y-1">
                <p><strong>Official Reference Citations:</strong></p>
                <div className="flex flex-wrap gap-3">
                  <a href="https://bhumipedia.land.gov.bd" target="_blank" rel="noopener noreferrer" className="text-[#15803d] hover:underline flex items-center gap-1">
                    Ministry of Land Bhumipedia <ExternalLink size={11} />
                  </a>
                  <a href="https://dinajpur.gov.bd" target="_blank" rel="noopener noreferrer" className="text-[#15803d] hover:underline flex items-center gap-1">
                    Dinajpur Land Portal <ExternalLink size={11} />
                  </a>
                  <a href="https://narsingdi.gov.bd" target="_blank" rel="noopener noreferrer" className="text-[#15803d] hover:underline flex items-center gap-1">
                    Narsingdi Land Portal <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 5. SECTION 4: RESEARCH & TECHNICAL DETAILS (LEVEL 3) ─────── */}
      <section id="research-technical-details" className="bg-white rounded-3xl p-6 md:p-8 border border-[#edf2ee] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#edf2ee] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sliders size={18} className="text-[#134e35]" />
              <h2 className="text-lg md:text-xl font-bold text-[#141c17]">
                Research & Technical Details
              </h2>
            </div>
            <p className="text-xs md:text-sm text-[#64746b] mt-1">
              Detailed information for researchers, analysts and government professionals.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowTechnical(!showTechnical)}
            className="px-4 py-2 rounded-xl bg-[#fafcfa] hover:bg-[#f1f5f2] border border-[#edf2ee] text-xs font-bold text-[#15803d] flex items-center gap-2 self-start sm:self-auto transition-colors"
          >
            <span>{showTechnical ? 'Collapse Technical Details' : 'Expand Technical Details'}</span>
            {showTechnical ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>

        {showTechnical ? (
          <div className="space-y-6 animate-in fade-in">
            {/* Technical Sub-Navigation Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] overflow-x-auto text-xs font-bold">
              {[
                { id: 'models', label: 'A. Forecast Models' },
                { id: 'evaluation', label: 'B. Historical Evaluation' },
                { id: 'provenance', label: 'C. Data Provenance' },
                { id: 'limitations', label: 'D. Research Limitations' },
                { id: 'conversion', label: 'E. Conversion Methodology' },
                { id: 'release', label: 'F. Release Information' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTechnicalTab(tab.id as any)}
                  className={`px-3 py-2 rounded-xl whitespace-nowrap transition-all ${
                    activeTechnicalTab === tab.id
                      ? 'bg-white text-[#15803d] shadow-2xs'
                      : 'text-[#64746b] hover:text-[#141c17]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB A: Forecast Models */}
            {activeTechnicalTab === 'models' && (
              <div className="space-y-4 text-xs text-[#374151]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Random Forest Specs */}
                  <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#141c17]">Random Forest Yield Architecture</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                        Forecast Data Version
                      </span>
                    </div>
                    <p className="text-[#64746b] leading-relaxed">
                      District-level crop yields are predicted with an ensemble Random Forest regressor trained on historical BBS records (2006–2023) combined with environmental and terrain features.
                    </p>
                    <div className="pt-2 border-t border-[#edf2ee] space-y-1 text-[11px]">
                      <div>• <strong>Features (13):</strong> Crop, Yield_lag1, Yield_lag2, Yield_3yr_avg_prior, Area_Hectares, soil_ph_10cm, elevation, slope, rainfall_mm, temperature_c, ndvi, soil_moisture_7_28cm, seasonal_evi</div>
                      <div>• <strong>Target Variable:</strong> Yield (Metric Tonnes / Hectare)</div>
                      <div>• <strong>District Acreage Rule:</strong> Predicted yield × latest available BBS crop area</div>
                      <div>• <strong>Post-Inference Multiplication:</strong> User-entered hectares scale yield <em>after</em> model inference without substituting district area features</div>
                    </div>
                  </div>

                  {/* SARIMA Specs */}
                  <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#141c17]">SARIMA Environmental Projections</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                        320 Models
                      </span>
                    </div>
                    <p className="text-[#64746b] leading-relaxed">
                      Upcoming seasonal environmental features are projected using 320 district-specific Seasonal ARIMA models across 5 climate/vegetation indices.
                    </p>
                    <div className="pt-2 border-t border-[#edf2ee] space-y-1 text-[11px]">
                      <div>• <strong>Model Specification:</strong> SARIMA(1,0,0) × (1,0,0,12) with monthly periodicity</div>
                      <div>• <strong>Convergence Rate:</strong> 320 / 320 converged (100% convergence across 64 districts × 5 series)</div>
                      <div>• <strong>Planning Lead Horizons:</strong> 7, 10, and 13 months</div>
                      <div>• <strong>Scientific Caveat:</strong> Model convergence confirms mathematical fit, but does not guarantee prediction accuracy over long horizons</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB B: Historical Model Evaluation */}
            {activeTechnicalTab === 'evaluation' && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-2">
                  <h4 className="font-bold text-sm text-[#141c17]">Chronological Holdout Validation Results</h4>
                  <p className="text-[#64746b] leading-relaxed">
                    Models were evaluated on out-of-sample chronological holdouts using observed environmental inputs:
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs bg-white rounded-xl border border-[#edf2ee] overflow-hidden">
                      <thead>
                        <tr className="bg-[#f1f5f2] text-[#4b5563] text-[11px]">
                          <th className="p-2.5">Holdout Year</th>
                          <th className="p-2.5">Validation Mode</th>
                          <th className="p-2.5 text-center">N</th>
                          <th className="p-2.5 text-center">Crops</th>
                          <th className="p-2.5 text-right">MAE (t/ha)</th>
                          <th className="p-2.5 text-right">RMSE (t/ha)</th>
                          <th className="p-2.5 text-right">R²</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf2ee]">
                        {rfMetrics.map((row) => (
                          <tr key={row.test_year}>
                            <td className="p-2.5 font-bold">{row.test_year} Agri Year</td>
                            <td className="p-2.5 text-[#64746b]">{row.mode}</td>
                            <td className="p-2.5 text-center">{row.n}</td>
                            <td className="p-2.5 text-center">{row.crops_count}</td>
                            <td className="p-2.5 text-right font-bold text-[#15803d]">{row.mae_t_ha.toFixed(3)}</td>
                            <td className="p-2.5 text-right text-[#64746b]">{row.rmse_t_ha.toFixed(3)}</td>
                            <td className="p-2.5 text-right font-bold">{row.r2.toFixed(4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-[#7a8b81] pt-1">
                    <em>Important:</em> These holdout tests evaluated models with observed climate inputs. Operational forecasting uses projected weather inputs, which entails additional environmental variance.
                  </p>
                </div>
              </div>
            )}

            {/* TAB C: Data Provenance */}
            {activeTechnicalTab === 'provenance' && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-2">
                  <h4 className="font-bold text-sm text-[#141c17]">Variable Freshness & Missing Data Audit</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs bg-white rounded-xl border border-[#edf2ee] overflow-hidden">
                      <thead>
                        <tr className="bg-[#f1f5f2] text-[#4b5563] text-[11px]">
                          <th className="p-2.5">Variable</th>
                          <th className="p-2.5">Source</th>
                          <th className="p-2.5">Observation Window</th>
                          <th className="p-2.5">Verified Freshness</th>
                          <th className="p-2.5 text-center">Missing Rows</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf2ee]">
                        {Object.entries(variableFreshness).map(([k, v]) => (
                          <tr key={k}>
                            <td className="p-2.5 font-bold flex items-center gap-1.5">
                              {k.includes('rain') ? <CloudRain size={13} className="text-blue-600" /> :
                               k.includes('temp') ? <Thermometer size={13} className="text-amber-600" /> :
                               k.includes('soil') ? <Layers size={13} className="text-teal-600" /> :
                               <Trees size={13} className="text-emerald-600" />}
                              <span>{v.label}</span>
                            </td>
                            <td className="p-2.5 text-[#64746b]">{v.source}</td>
                            <td className="p-2.5 text-[#64746b]">{v.from_date.slice(0, 7)} to {v.to_date.slice(0, 7)}</td>
                            <td className="p-2.5 font-bold text-[#15803d]">{v.latest_month}</td>
                            <td className="p-2.5 text-center text-[#64746b]">{v.missing_count === 0 ? 'None (0)' : `${v.missing_count} rows`}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-[#7a8b81] pt-1">
                    Three missing historical July EVI observations were repaired using district seasonal baseline medians and documented in the audit release manifest.
                  </p>
                </div>
              </div>
            )}

            {/* TAB D: Research Limitations */}
            {activeTechnicalTab === 'limitations' && (
              <div className="space-y-4 text-xs text-[#374151]">
                <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-3">
                  <h4 className="font-bold text-sm text-[#141c17] flex items-center gap-2">
                    <AlertCircle size={16} className="text-amber-600" />
                    Documented Research Limitations & Caveats
                  </h4>
                  <ul className="space-y-2 text-[#4b5563] list-disc list-inside">
                    <li><strong>Provisional Lead Times:</strong> Operational future-season yield error has not been established by a fully as-of-safe end-to-end historical backtest. Projections across 7, 10, and 13-month horizons remain provisional.</li>
                    <li><strong>Acreage Carry-Forward Rule:</strong> Estimated district production multiplies predicted yield by the latest reported BBS crop area; actual future cultivated area may vary.</li>
                    <li><strong>BBS Publication Lag:</strong> Published government agricultural census statistics for several target crops exhibit lag times of over one year.</li>
                    <li><strong>District Aggregation:</strong> Yield estimates describe district-level agro-ecological averages and do not represent parcel-level soil guarantees.</li>
                    <li><strong>Extreme Mid-Season Events:</strong> Models do not account for sudden, acute mid-season extreme weather events (cyclones, severe flash flooding, sudden pest infestations).</li>
                  </ul>
                </div>
              </div>
            )}

            {/* TAB E: Conversion Methodology */}
            {activeTechnicalTab === 'conversion' && (
              <div className="space-y-4 text-xs text-[#374151]">
                <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-3">
                  <h4 className="font-bold text-sm text-[#141c17] flex items-center gap-2">
                    <Scale size={16} className="text-[#15803d]" />
                    BBS Rice-to-Paddy Statistical Conversion Standard
                  </h4>
                  <p className="text-[#4b5563] leading-relaxed">
                    Under Bangladesh Bureau of Statistics (BBS) agricultural methodology, all official rice production statistics are published in clean/husked rice:
                  </p>
                  <div className="p-3 rounded-xl bg-white border border-[#edf2ee] font-mono text-[#15803d] space-y-1">
                    <div>Clean Rice = Rough Paddy × 2/3 (0.6667)</div>
                    <div className="font-bold">Therefore: Rough Paddy = Clean Rice × 3/2 = 1.5000</div>
                  </div>
                  <p className="text-[11px] text-[#6b7c72] leading-relaxed">
                    <em>Official Citation:</em> Bangladesh Bureau of Statistics (BBS), Yearbook of Agricultural Statistics 2016, Chapter 1: Sample Crop Cutting Method of Rice.
                  </p>
                  <p className="text-[11px] text-[#6b7c72] leading-relaxed">
                    <em>Milling Turnout Variance:</em> Physical milling recovery varies between 62% and 68% depending on parboiling, grain moisture, and mill technology. The 1.5x factor serves as the standardized national demonstration conversion assumption.
                  </p>
                </div>
              </div>
            )}

            {/* TAB F: Release Information */}
            {activeTechnicalTab === 'release' && (
              <div className="space-y-4 text-xs text-[#374151]">
                <div className="p-4 rounded-2xl bg-[#fafcfa] border border-[#edf2ee] space-y-3">
                  <h4 className="font-bold text-sm text-[#141c17] flex items-center gap-2">
                    <ShieldCheck size={16} className="text-[#15803d]" />
                    Audit & Release Manifest
                  </h4>
                  <p className="text-[#64746b] leading-relaxed">
                    This identifier is used to track the exact research model and forecast dataset that produced the displayed estimates.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-[#edf2ee] space-y-1">
                      <div><strong>Forecast Release ID:</strong> {meta.release_id}</div>
                      <div><strong>Release Status:</strong> {meta.release_status === 'artifact_verified_research_candidate' ? 'Research Candidate (Verified)' : meta.release_status}</div>
                      <div><strong>Built UTC:</strong> {meta.built_utc}</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-[#edf2ee] space-y-1">
                      <div><strong>Planning Horizon Date:</strong> {meta.forecast_planning_date}</div>
                      <div><strong>Forecast As-Of Month:</strong> {meta.forecast_as_of_month}</div>
                      <div><strong>District Forecast Rows:</strong> 384 verified records (64 districts × 6 crops)</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4 bg-[#fafcfa] rounded-2xl border border-dashed border-[#edf2ee]">
            <p className="text-xs text-[#64746b]">
              Technical documentation is collapsed for casual reading.
            </p>
            <button
              type="button"
              onClick={() => setShowTechnical(true)}
              className="mt-2 text-xs font-bold text-[#15803d] hover:underline inline-flex items-center gap-1"
            >
              <span>Expand Complete Technical Documentation & Diagnostics</span>
              <ChevronDown size={14} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
