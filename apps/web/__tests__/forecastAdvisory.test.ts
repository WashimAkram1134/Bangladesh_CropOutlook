import { describe, it, expect } from 'vitest';
import { getForecastAdvisory, FORECAST_RECHECK_TOOLTIP } from '../lib/forecastAdvisory';

describe('Date-Aware Forecast Advisory Utility (EXP_38)', () => {
  it('1. September 20, 2026: Rabi 2026-27 is upcoming, recheck period in future (Case B)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Rabi',
      targetYearStart: 2026,
      planningOrder: 1,
      referenceDate: '2026-09-20',
    });
    expect(adv.caseType).toBe('B');
    expect(adv.recheckDateStr).toBe('October 1–8, 2026');
    expect(adv.message).toBe('Recommended time to check again: October 1–8, 2026.');
    expect(adv.recheckTooltip).toBe(FORECAST_RECHECK_TOOLTIP);
    expect(adv.isPastRecheck).toBe(false);
    expect(adv.isSeasonStarted).toBe(false);
  });

  it('2. October 1, 2026: Inside recheck range (Oct 1–8), not past yet (Case B)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Rabi',
      targetYearStart: 2026,
      planningOrder: 1,
      referenceDate: '2026-10-01',
    });
    expect(adv.caseType).toBe('B');
    expect(adv.recheckDateStr).toBe('October 1–8, 2026');
    expect(adv.message).toBe('Recommended time to check again: October 1–8, 2026.');
    expect(adv.isPastRecheck).toBe(false);
    expect(adv.isSeasonStarted).toBe(false);
  });

  it('3. October 9, 2026: Recheck range has passed, season starts Oct 15 (Case D)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Rabi',
      targetYearStart: 2026,
      planningOrder: 1,
      referenceDate: '2026-10-09',
    });
    expect(adv.caseType).toBe('D');
    expect(adv.message).toBe('Check whether a newer forecast is available.');
    expect(adv.isPastRecheck).toBe(true);
    expect(adv.isSeasonStarted).toBe(false);
  });

  it('4. October 16, 2026: Rabi growing season has started (Case A)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Rabi',
      targetYearStart: 2026,
      planningOrder: 1,
      referenceDate: '2026-10-16',
    });
    expect(adv.caseType).toBe('A');
    expect(adv.message).toBe('This growing season has started. Check whether a newer forecast is available.');
    expect(adv.isSeasonStarted).toBe(true);
  });

  it('5. November 3, 2026 (Today): Rabi 2026-27 is in progress (Case A)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Rabi',
      targetYearStart: 2026,
      planningOrder: 1,
      referenceDate: '2026-11-03',
    });
    expect(adv.caseType).toBe('A');
    expect(adv.message).toBe('This growing season has started. Check whether a newer forecast is available.');
    expect(adv.isSeasonStarted).toBe(true);
    // Never show October 1–8, 2026 as a future reminder!
    expect(adv.message).not.toContain('October 1–8, 2026');
  });

  it('6. November 3, 2026: Kharif-I 2027 is 2nd planning season (Case B)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Kharif-I',
      targetYearStart: 2027,
      planningOrder: 2,
      referenceDate: '2026-11-03',
    });
    expect(adv.caseType).toBe('B');
    expect(adv.recheckDateStr).toBe('March 1–8, 2027');
    expect(adv.message).toBe('Recommended time to check again: March 1–8, 2027.');
    expect(adv.badgeLabel).toBe('Check March 1–8, 2027');
    expect(adv.recheckTooltip).toBe(FORECAST_RECHECK_TOOLTIP);
  });

  it('7. November 3, 2026: Kharif-II 2027 is 3rd planning season (Case C)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Kharif-II',
      targetYearStart: 2027,
      planningOrder: 3,
      referenceDate: '2026-11-03',
    });
    expect(adv.caseType).toBe('C');
    expect(adv.recheckDateStr).toBe('July 1–8, 2027');
    expect(adv.message).toBe('Recommended time to check again: July 1–8, 2027.');
    expect(adv.badgeLabel).toBe('Check July 1–8, 2027');
    expect(adv.recheckTooltip).toBe(FORECAST_RECHECK_TOOLTIP);
  });

  it('8. February 1, 2027: Kharif-I 2027 before recheck date (Case B)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Kharif-I',
      targetYearStart: 2027,
      planningOrder: 1,
      referenceDate: '2027-02-01',
    });
    expect(adv.caseType).toBe('B');
    expect(adv.recheckDateStr).toBe('March 1–8, 2027');
    expect(adv.message).toBe('Recommended time to check again: March 1–8, 2027.');
  });

  it('9. March 9, 2027: Kharif-I 2027 recheck period passed, season starts Mar 15 (Case D)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Kharif-I',
      targetYearStart: 2027,
      planningOrder: 1,
      referenceDate: '2027-03-09',
    });
    expect(adv.caseType).toBe('D');
    expect(adv.message).toBe('Check whether a newer forecast is available.');
    expect(adv.isPastRecheck).toBe(true);
  });

  it('10. March 16, 2027: Kharif-I 2027 season started (Case A)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Kharif-I',
      targetYearStart: 2027,
      planningOrder: 1,
      referenceDate: '2027-03-16',
    });
    expect(adv.caseType).toBe('A');
    expect(adv.message).toBe('This growing season has started. Check whether a newer forecast is available.');
  });

  it('11. July 9, 2027: Kharif-II 2027 recheck period reached/passed (Case D)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Kharif-II',
      targetYearStart: 2027,
      planningOrder: 2,
      referenceDate: '2027-07-09',
    });
    expect(adv.caseType).toBe('D');
    expect(adv.message).toBe('Check whether a newer forecast is available.');
  });

  it('12. July 16, 2027: Kharif-II 2027 season started (Case A)', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Kharif-II',
      targetYearStart: 2027,
      planningOrder: 2,
      referenceDate: '2027-07-16',
    });
    expect(adv.caseType).toBe('A');
    expect(adv.message).toBe('This growing season has started. Check whether a newer forecast is available.');
  });

  it('13. Rabi 2027–28: calculates October 1–8, 2027 recheck period', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Rabi',
      targetYearStart: 2027,
      planningOrder: 1,
      referenceDate: '2027-05-01',
    });
    expect(adv.caseType).toBe('B');
    expect(adv.recheckDateStr).toBe('October 1–8, 2027');
    expect(adv.message).toBe('Recommended time to check again: October 1–8, 2027.');
    expect(adv.badgeLabel).toBe('Check October 1–8, 2027');
    expect(adv.recheckTooltip).toBe(FORECAST_RECHECK_TOOLTIP);
  });

  it('14. Unsupported/expired season generates Case E', () => {
    const adv = getForecastAdvisory({
      seasonName: 'Rabi',
      targetYearStart: 2028,
      planningOrder: 1,
      referenceDate: '2028-11-01',
    });
    expect(adv.caseType).toBe('E');
    expect(adv.message).toContain('Check whether a newer forecast is available.');
  });
});
