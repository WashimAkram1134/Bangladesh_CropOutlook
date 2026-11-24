import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MethodologyContent } from '@/components/methodology/MethodologyContent';

// Mock the API module
vi.mock('@/lib/api', () => ({
  api: {
    getMetadata: vi.fn().mockResolvedValue({
      release_id: 'EXP36_20261016T035235Z_5543b2fe',
      release_status: 'artifact_verified_research_candidate',
      built_utc: '2026-10-16T03:52:35Z',
      forecast_planning_date: '2026-10-15',
      forecast_as_of_month: '2026-09-01',
      districts_count: 64,
      crops: ['Aman Rice', 'Aus Rice', 'Boro Rice', 'Potato', 'Wheat', 'Jute'],
      seasons: ['Rabi 2026–27', 'Kharif-I 2027', 'Kharif-II 2027'],
      rf_feature_columns: ['Crop', 'Yield_lag1'],
      sarima_specification: { order: [1, 0, 0], seasonal_order: [1, 0, 0, 12] },
      operational_sarima_converged: 320,
      season_policy: 'rollover at 70%',
      district_production_rule: 'RF predicted yield × latest BBS area',
      user_area_rule: 'User-entered hectares multiply yield',
      limitations: ['Provisional long lead times.'],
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
      },
      crop_evaluation_metrics: {
        'Boro Rice': { crop: 'Boro Rice', mae_t_ha: 0.214, typical_diff_display: '≈0.21 t/ha', evaluation_basis: '2024 holdout' },
        'Aman Rice': { crop: 'Aman Rice', mae_t_ha: 0.144, typical_diff_display: '≈0.14 t/ha', evaluation_basis: '2024–2025 holdouts' },
      },
      rf_overall_metrics: [
        { test_year: 2024, mode: 'Observed Environment (N=384)', n: 384, crops_count: 6, mae_t_ha: 0.343, rmse_t_ha: 0.656, r2: 0.9909 },
      ],
    }),
  },
}));

describe('MethodologyContent Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the clean page header with public overview metrics without raw experiment names', () => {
    render(<MethodologyContent />);

    // Header title and subtitle
    expect(screen.getByRole('heading', { level: 1, name: /Data & Methodology/i })).toBeDefined();
    expect(
      screen.getByText(/Learn how our agricultural forecasts are prepared, where the information comes from, and how to use the results/i)
    ).toBeDefined();

    // Badge
    expect(screen.getByText('Research-Based Forecasts')).toBeDefined();

    // Overview metrics
    expect(screen.getByText('64 Districts')).toBeDefined();
    expect(screen.getByText('384 Crop Forecasts')).toBeDefined();

    // Should NOT have "384 Fits"
    expect(screen.queryByText(/384 Fits/i)).toBeNull();
  });

  it('renders the Level 1 "About This Forecast" section with 4 informational cards', () => {
    render(<MethodologyContent />);

    expect(screen.getByRole('heading', { level: 2, name: /About This Forecast/i })).toBeDefined();

    // Card A: How are forecasts prepared?
    expect(screen.getByRole('heading', { level: 3, name: /How Are Forecasts Prepared\?/i })).toBeDefined();
    expect(
      screen.getByText(/We use previous crop records, weather information, vegetation conditions, soil moisture, and local land characteristics to estimate future crop yields/i)
    ).toBeDefined();

    // Card B: When was the information updated?
    expect(screen.getByRole('heading', { level: 3, name: /When Was the Information Updated\?/i })).toBeDefined();
    expect(screen.getByText('September 2026')).toBeDefined();
    expect(screen.getByText('August 2026')).toBeDefined();

    // Card C: Why are forecasts estimates?
    expect(screen.getByRole('heading', { level: 3, name: /Why Are Forecasts Estimates\?/i })).toBeDefined();
    expect(
      screen.getByText(/Crop harvests depend on many conditions that can change throughout the season\. Our forecasts help you plan ahead, but actual results may be higher or lower/i)
    ).toBeDefined();

    // Card D: When should you check for updates?
    expect(screen.getByRole('heading', { level: 3, name: /When Should You Check for Updates\?/i })).toBeDefined();
    expect(screen.getByText('Active Season (In Progress)')).toBeDefined();
    expect(screen.getByText(/Recommended time to check again: March 1–8, 2027/i)).toBeDefined();
    expect(screen.getByText(/Recommended time to check again: July 1–8, 2027/i)).toBeDefined();
    expect(screen.getByText(/Recommended time to check again: October 1–8, 2027/i)).toBeDefined();
  });

  it('renders Level 2 data sources and agricultural seasons', () => {
    render(<MethodologyContent />);

    // Data Sources
    expect(screen.getByRole('heading', { level: 2, name: /Our Data Sources/i })).toBeDefined();
    expect(screen.getByText(/Bangladesh Bureau of Statistics \(BBS\)/i)).toBeDefined();
    expect(screen.getByText(/ERA5-Land — ECMWF/i)).toBeDefined();
    expect(screen.getByText(/MODIS — NASA/i)).toBeDefined();
    expect(screen.getByText(/Geographic and Soil Information/i)).toBeDefined();

    // Seasons
    expect(screen.getByRole('heading', { level: 2, name: /Agricultural Seasons in Bangladesh/i })).toBeDefined();
    expect(screen.getByText('Rabi Season')).toBeDefined();
    expect(screen.getByText('Kharif-I Season')).toBeDefined();
    expect(screen.getByText('Kharif-II Season')).toBeDefined();
  });

  it('renders accuracy estimates with non-guaranteed qualification', () => {
    render(<MethodologyContent />);

    expect(screen.getByRole('heading', { level: 2, name: /How Close Were Previous Estimates\?/i })).toBeDefined();
    expect(
      screen.getByText(/This number shows how far predictions differed from actual harvests on average in historical tests\. Your future harvest could differ by more or less/i)
    ).toBeDefined();
  });

  it('renders crop planning estimates with sample price disclaimer', () => {
    render(<MethodologyContent />);

    expect(screen.getByRole('heading', { level: 3, name: /About Crop Planning Estimates/i })).toBeDefined();
    expect(screen.getByText('Step 1 — Estimate Harvest')).toBeDefined();
    expect(screen.getByText('Step 2 — Estimate Paddy Quantity')).toBeDefined();
    expect(screen.getByText('Step 3 — Explore Possible Earnings')).toBeDefined();
    expect(screen.getByText(/Sample prices are for planning only and are not guaranteed selling prices/i)).toBeDefined();
  });

  it('collapses Level 3 Research & Technical Details by default and expands upon user click', () => {
    render(<MethodologyContent />);

    // Initially collapsed notice is present
    expect(screen.getByText(/Technical documentation is collapsed for casual reading/i)).toBeDefined();
    expect(screen.queryByText('A. Forecast Models')).toBeNull();

    // Click to expand
    const expandBtn = screen.getByRole('button', { name: /Expand Technical Details/i });
    fireEvent.click(expandBtn);

    // Now technical tabs are visible
    expect(screen.getByText('A. Forecast Models')).toBeDefined();
    expect(screen.getByText('B. Historical Evaluation')).toBeDefined();
    expect(screen.getByText('C. Data Provenance')).toBeDefined();
    expect(screen.getByText('D. Research Limitations')).toBeDefined();
    expect(screen.getByText('E. Conversion Methodology')).toBeDefined();
    expect(screen.getByText('F. Release Information')).toBeDefined();

    // Check release tab shows release_id inside Level 3
    const releaseTab = screen.getByText('F. Release Information');
    fireEvent.click(releaseTab);
    expect(screen.getByText(/EXP36_20261016T035235Z_5543b2fe/i)).toBeDefined();
  });
});
