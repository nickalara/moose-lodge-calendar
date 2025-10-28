import { describe, it, expect } from 'vitest';
import {
  generateRecurringDates,
  getDayName,
  formatRecurrencePattern,
} from '@/lib/recurrence';
import { RecurrencePatternType } from '@/models/Event';

describe('recurrence utility functions', () => {
  describe('generateRecurringDates', () => {
    it('should return single date when recurrence is disabled', () => {
      const recurrence: RecurrencePatternType = {
        enabled: false,
      };

      const dates = generateRecurringDates('2025-01-15', '10:00', '11:00', recurrence);

      expect(dates).toHaveLength(1);
      expect(dates[0]).toEqual({
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
      });
    });

    it('should return single date when until date is not provided', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'weekly',
      };

      const dates = generateRecurringDates('2025-01-15', '10:00', '11:00', recurrence);

      expect(dates).toHaveLength(1);
      expect(dates[0].date).toBe('2025-01-15');
    });

    it('should generate weekly recurring dates', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'weekly',
        until: '2025-02-12', // 4 weeks from Jan 15
      };

      const dates = generateRecurringDates('2025-01-15', '10:00', '11:00', recurrence);

      expect(dates.length).toBeGreaterThanOrEqual(4);
      expect(dates.length).toBeLessThanOrEqual(5);

      // Verify weekly pattern (7 days apart)
      for (let i = 1; i < dates.length; i++) {
        const prevDate = new Date(dates[i - 1].date);
        const currDate = new Date(dates[i].date);
        const daysDiff = (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
        expect(daysDiff).toBe(7);
      }
    });

    it('should preserve times for weekly recurrence', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'weekly',
        until: '2025-01-29',
      };

      const dates = generateRecurringDates('2025-01-15', '14:30', '16:45', recurrence);

      dates.forEach((date) => {
        expect(date.startTime).toBe('14:30');
        expect(date.endTime).toBe('16:45');
      });
    });

    it('should generate custom recurring dates on specific days of week', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [1, 3, 5], // Monday, Wednesday, Friday
        until: '2025-01-24', // About 1.5 weeks
      };

      const dates = generateRecurringDates('2025-01-13', '10:00', '11:00', recurrence); // Jan 13, 2025 is Monday

      // Should have events only on Mon, Wed, Fri
      dates.forEach((dateObj) => {
        const date = new Date(dateObj.date);
        const dayOfWeek = date.getDay();
        expect([1, 3, 5]).toContain(dayOfWeek);
      });

      // Should have multiple events in the date range
      expect(dates.length).toBeGreaterThanOrEqual(4);
    });

    it('should generate multiple events per day when timesPerDay is specified', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [1], // Monday only
        timesPerDay: 3,
        until: '2025-01-20',
      };

      const dates = generateRecurringDates('2025-01-13', '10:00', '11:00', recurrence);

      // Count events on first Monday
      const firstMonday = dates.filter((d) => d.date === '2025-01-13');
      expect(firstMonday.length).toBe(3);
    });

    it('should handle single day custom recurrence', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [0], // Sunday only
        until: '2025-01-26',
      };

      const dates = generateRecurringDates('2025-01-12', '10:00', '11:00', recurrence); // Jan 12 is Sunday

      dates.forEach((dateObj) => {
        const date = new Date(dateObj.date);
        expect(date.getDay()).toBe(0); // All Sundays
      });
    });

    it('should respect until date boundary', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'weekly',
        until: '2025-01-29',
      };

      const dates = generateRecurringDates('2025-01-15', '10:00', '11:00', recurrence);

      dates.forEach((dateObj) => {
        const date = new Date(dateObj.date);
        const untilDate = new Date('2025-01-29');
        expect(date.getTime()).toBeLessThanOrEqual(untilDate.getTime());
      });
    });

    it('should handle same start and end date', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'weekly',
        until: '2025-01-15', // Same as start date
      };

      const dates = generateRecurringDates('2025-01-15', '10:00', '11:00', recurrence);

      expect(dates).toHaveLength(1);
      expect(dates[0].date).toBe('2025-01-15');
    });
  });

  describe('getDayName', () => {
    it('should return correct day names for valid day numbers', () => {
      expect(getDayName(0)).toBe('Sunday');
      expect(getDayName(1)).toBe('Monday');
      expect(getDayName(2)).toBe('Tuesday');
      expect(getDayName(3)).toBe('Wednesday');
      expect(getDayName(4)).toBe('Thursday');
      expect(getDayName(5)).toBe('Friday');
      expect(getDayName(6)).toBe('Saturday');
    });

    it('should return empty string for invalid day numbers', () => {
      expect(getDayName(-1)).toBe('');
      expect(getDayName(7)).toBe('');
      expect(getDayName(100)).toBe('');
    });

    it('should handle edge cases', () => {
      expect(getDayName(NaN)).toBe('');
      expect(getDayName(Infinity)).toBe('');
    });
  });

  describe('formatRecurrencePattern', () => {
    it('should return "Does not repeat" when recurrence is disabled', () => {
      const recurrence: RecurrencePatternType = {
        enabled: false,
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toBe('Does not repeat');
    });

    it('should format weekly recurrence pattern', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'weekly',
        until: '2025-12-31',
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toBe('Weekly until 2025-12-31');
    });

    it('should format custom recurrence with single day', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [1],
        until: '2025-12-31',
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toBe('Monday until 2025-12-31');
    });

    it('should format custom recurrence with multiple days', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [1, 3, 5],
        until: '2025-12-31',
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toBe('Monday, Wednesday, Friday until 2025-12-31');
    });

    it('should include times per day in custom recurrence', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [1, 3],
        timesPerDay: 3,
        until: '2025-12-31',
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toBe('Monday, Wednesday (3 times per day) until 2025-12-31');
    });

    it('should not include times per day when value is 1', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [1],
        timesPerDay: 1,
        until: '2025-12-31',
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toBe('Monday until 2025-12-31');
    });

    it('should return "Custom recurrence" for enabled custom without days', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        until: '2025-12-31',
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toBe('Custom recurrence');
    });

    it('should handle all days of week', () => {
      const recurrence: RecurrencePatternType = {
        enabled: true,
        type: 'custom',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        until: '2025-12-31',
      };

      const formatted = formatRecurrencePattern(recurrence);
      expect(formatted).toContain('Sunday');
      expect(formatted).toContain('Monday');
      expect(formatted).toContain('Saturday');
      expect(formatted).toContain('until 2025-12-31');
    });
  });
});
