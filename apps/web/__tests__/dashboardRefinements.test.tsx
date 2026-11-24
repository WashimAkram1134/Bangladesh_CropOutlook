import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BottomOutlookTable } from '@/components/dashboard/BottomOutlookTable';
import { RightAnalyticsPanel } from '@/components/dashboard/RightAnalyticsPanel';
import type { District } from '@/lib/types';
import type { SeasonItem, ForecastRecordResponse } from '@/lib/api';

// Mock the API module
vi.mock('@/lib/api', () => ({
  api: {
    getEnvironmentalSummary: vi.fn().mockResolvedValue({
      district: 'Bogura',
      variables: {
        rainfall_mm: { latest_observed: { date: '2026-09', value: 162.0 } },
        temperature_c: { latest_observed: { date: '2026-09', value: 28.4 } },
        ndvi: { latest_observed: { date: '2026-08', value: 0.685 } },
        soil_moisture_7_28cm: { latest_observed: { date: '2026-09', value: 0.362 } },
      },
    }),
    getEnvironmentalSeries: vi.fn().mockResolvedValue({
      district: 'Bogura',
      variable: 'rainfall_mm',
      label: 'Rainfall',
      unit: 'mm',
      latest_observation_date: '2026-09-01',
      points: [
        { date: '2026-08', value: 150, is_forecast: false, horizon_months: 0, source: 'ERA5-Land', unit: 'mm' },
        { date: '2026-09', value: 162, is_forecast: false, horizon_months: 0, source: 'ERA5-Land', unit: 'mm' },
        { date: '2026-10', value: 89.7, is_forecast: true, horizon_months: 1, source: 'SARIMA Forecast', unit: 'mm' },
      ],
    }),
    getSeasonalOutlook: vi.fn().mockResolvedValue({
      district: 'Bogura',
      season: 'Rabi 2026–27',
      season_name: 'Rabi',
      calendar_dates: 'October 15, 2026 – March 14, 2027',
      is_current_season: true,
      is_long_horizon: false,
      advance_notice: null,
      recheck_guidance: 'This growing season has started.',
      footnote: 'Note: Environmental observations and forecasts represent full calendar months, which may partially extend beyond the exact 15th–14th seasonal calendar boundaries.',
      variables: {
        rainfall_mm: {
          variable: 'rainfall_mm',
          label: 'Rainfall',
          unit: 'mm',
          description: 'Monthly total',
          months: [
            { month: '2026-10', month_name: 'October 2026', short_month: 'Oct', value: 89.7, formatted_value: '89.7 mm', data_type: 'forecast', data_type_label: 'Forecast estimate', source: 'SARIMA Forecast', is_current_month: false, is_remaining: false },
            { month: '2026-11', month_name: 'November 2026', short_month: 'Nov', value: 30.0, formatted_value: '30.0 mm', data_type: 'forecast', data_type_label: 'Forecast estimate', source: 'SARIMA Forecast', is_current_month: true, is_remaining: true },
            { month: '2026-12', month_name: 'December 2026', short_month: 'Dec', value: 0.6, formatted_value: '0.6 mm', data_type: 'forecast', data_type_label: 'Forecast estimate', source: 'SARIMA Forecast', is_current_month: false, is_remaining: true },
          ],
        },
        temperature_c: {
          variable: 'temperature_c',
          label: 'Temperature',
          unit: '°C',
          description: 'Monthly mean',
          months: [
            { month: '2026-10', month_name: 'October 2026', short_month: 'Oct', value: 26.7, formatted_value: '26.7 °C', data_type: 'forecast', data_type_label: 'Forecast estimate', source: 'SARIMA Forecast', is_current_month: false, is_remaining: false },
            { month: '2026-11', month_name: 'November 2026', short_month: 'Nov', value: 21.4, formatted_value: '21.4 °C', data_type: 'forecast', data_type_label: 'Forecast estimate', source: 'SARIMA Forecast', is_current_month: true, is_remaining: true },
          ],
        },
      },
    }),
  },
}));

// Mock ResponsiveContainer for Recharts
vi.mock('recharts', async () => {
  const actual = await vi.importActual('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children?: React.ReactNode }) => (
      <div style={{ width: 400, height: 200 }}>{children}</div>
    ),
  };
});

const mockDistricts: District[] = [
  { id: 'bogura', name: 'Bogura', nameBn: 'বগুড়া', division: 'Rajshahi', areaKm2: 2898 },
  { id: 'dhaka', name: 'Dhaka', nameBn: 'ঢাকা', division: 'Dhaka', areaKm2: 1463 },
];

const mockSeason: SeasonItem = {
  planning_order: 1,
  season: 'Rabi',
  target_year_start: 2026,
  season_label: 'Rabi 2026–27',
  window_start: '2026-10-15',
  window_end_exclusive: '2027-03-15',
  crops: ['Boro Rice', 'Wheat', 'Potato'],
  is_active: true,
  rollover_active: false,
};

const mockPlanningSeasons: SeasonItem[] = [
  mockSeason,
  {
    planning_order: 2,
    season: 'Kharif-I',
    target_year_start: 2027,
    season_label: 'Kharif-I 2027',
    window_start: '2027-03-15',
    window_end_exclusive: '2027-07-15',
    crops: ['Aus Rice', 'Jute'],
    is_active: false,
    rollover_active: false,
  },
  {
    planning_order: 3,
    season: 'Kharif-II',
    target_year_start: 2027,
    season_label: 'Kharif-II 2027',
    window_start: '2027-07-15',
    window_end_exclusive: '2027-10-15',
    crops: ['Aman Rice'],
    is_active: false,
    rollover_active: false,
  },
];

const mockForecasts: ForecastRecordResponse[] = [
  {
    district: 'Bogura',
    crop: 'Boro Rice',
    season: 'Rabi 2026–27',
    predicted_yield_t_ha: 4.85,
    assumed_district_area_ha: 180000,
    estimated_district_production_tonnes: 873000,
    user_area_ha: null,
    estimated_user_production_tonnes: null,
    forecast_as_of_month: '2026-09-01',
    max_sarima_lead_months: 7,
    recheck_recommendation: 'Check again closer to season start',
    warnings: [],
    district_area_status: 'available',
    planning_status: 'active',
    display_season: 'Rabi 2026–27',
    last_recorded_yield_t_ha: 4.62,
    last_recorded_year: '2024-2025',
  },
  {
    district: 'Dhaka',
    crop: 'Boro Rice',
    season: 'Rabi 2026–27',
    predicted_yield_t_ha: 3.95,
    assumed_district_area_ha: 15000,
    estimated_district_production_tonnes: 59250,
    user_area_ha: null,
    estimated_user_production_tonnes: null,
    forecast_as_of_month: '2026-09-01',
    max_sarima_lead_months: 7,
    recheck_recommendation: 'Check again closer to season start',
    warnings: [],
    district_area_status: 'available',
    planning_status: 'active',
    display_season: 'Rabi 2026–27',
    last_recorded_yield_t_ha: null,
    last_recorded_year: null,
  },
];

describe('EXP_38 Dashboard Refinements', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('CHANGE 1 & 2: BottomOutlookTable Refinements', () => {
    it('renders the updated title and dynamic subtitle without technical experiment names', () => {
      render(
        <BottomOutlookTable
          districts={mockDistricts}
          selectedDistrict={mockDistricts[0]}
          onDistrictSelect={vi.fn()}
          crop="Boro Rice"
          season={mockSeason}
          allForecasts={mockForecasts}
          userAreaHa={null}
          onUserAreaChange={vi.fn()}
        />
      );

      // Title
      expect(screen.getByText('Crop Forecasts Across Bangladesh')).toBeDefined();
      // No old technical title
      expect(screen.queryByText('District Forecast Overview')).toBeNull();

      // Dynamic subtitle
      expect(
        screen.getByText('Explore estimated Boro Rice harvests across 64 districts for Rabi 2026–27.')
      ).toBeDefined();
      // No EXP_36 or SARIMA in table
      expect(screen.queryByText(/Verified EXP_36/i)).toBeNull();
    });

    it('renders Last Recorded Yield (t/ha) column with actual BBS observation and year', () => {
      render(
        <BottomOutlookTable
          districts={mockDistricts}
          selectedDistrict={mockDistricts[0]}
          onDistrictSelect={vi.fn()}
          crop="Boro Rice"
          season={mockSeason}
          allForecasts={mockForecasts}
          userAreaHa={null}
          onUserAreaChange={vi.fn()}
        />
      );

      // Column header
      expect(screen.getByText('Last Recorded Yield (t/ha)')).toBeDefined();
      // Forecast lead column is removed
      expect(screen.queryByText('Forecast Lead')).toBeNull();

      // Bogura row has 4.62 t/ha and year 2024-2025
      expect(screen.getByText('4.62')).toBeDefined();
      expect(screen.getByText('2024-2025')).toBeDefined();

      // Dhaka row has null yield -> "Not available"
      expect(screen.getByText('Not available')).toBeDefined();
    });

    it('updates user harvest column header when field area is provided', () => {
      render(
        <BottomOutlookTable
          districts={mockDistricts}
          selectedDistrict={mockDistricts[0]}
          onDistrictSelect={vi.fn()}
          crop="Boro Rice"
          season={mockSeason}
          allForecasts={mockForecasts}
          userAreaHa={2.5}
          onUserAreaChange={vi.fn()}
        />
      );

      expect(screen.getByText(/Your Estimated Harvest/i)).toBeDefined();
    });
  });

  describe('CHANGE 3, 4 & 5: RightAnalyticsPanel Refinements', () => {
    it('renders Upcoming Weather & Growing Conditions section with 5 variables', async () => {
      render(
        <RightAnalyticsPanel
          districts={mockDistricts}
          selectedDistrict={mockDistricts[0]}
          onDistrictSelect={vi.fn()}
          crop="Boro Rice"
          onCropSelect={vi.fn()}
          season={mockSeason}
          planningSeasons={mockPlanningSeasons}
          onSeasonSelect={vi.fn()}
        />
      );

      // Section title
      expect(screen.getByText('Upcoming Weather & Growing Conditions')).toBeDefined();
      // Subtitle
      expect(
        screen.getByText(
          'Explore expected rainfall, temperature, vegetation and soil moisture during the selected growing season.'
        )
      ).toBeDefined();

      // Wait for seasonal outlook cards to load
      await waitFor(() => {
        expect(screen.getByText('89.7 mm')).toBeDefined();
        expect(screen.getByText('30.0 mm')).toBeDefined();
      });

      // Boundary footnote
      expect(
        screen.getByText(/Note: Environmental observations and forecasts represent full calendar months/i)
      ).toBeDefined();
    });

    it('renders Growing Season Planner with user-friendly labels and exact date boundaries', () => {
      render(
        <RightAnalyticsPanel
          districts={mockDistricts}
          selectedDistrict={mockDistricts[0]}
          onDistrictSelect={vi.fn()}
          crop="Boro Rice"
          onCropSelect={vi.fn()}
          season={mockSeason}
          planningSeasons={mockPlanningSeasons}
          onSeasonSelect={vi.fn()}
        />
      );

      // Section title
      expect(screen.getByText('Growing Season Planner')).toBeDefined();
      expect(screen.getByText('See the current and upcoming growing seasons and their available crops.')).toBeDefined();

      // Check simplified labels
      expect(screen.getAllByText('Current Season').length).toBeGreaterThan(0);
      expect(screen.getByText('Upcoming Season')).toBeDefined();
      expect(screen.getByText('Planning Ahead')).toBeDefined();

      // No technical model phrases
      expect(screen.queryByText(/Medium-Horizon Planning/i)).toBeNull();
      expect(screen.queryByText(/SARIMA Lead/i)).toBeNull();

      // Exact date boundaries (Rabi ends March 14, Kharif-I ends July 14, Kharif-II ends October 14)
      expect(screen.getByText('Oct 15, 2026 – Mar 14, 2027')).toBeDefined();
      expect(screen.getByText('Mar 15, 2027 – Jul 14, 2027')).toBeDefined();
      expect(screen.getByText('Jul 15, 2027 – Oct 14, 2027')).toBeDefined();
    });
  });
});
