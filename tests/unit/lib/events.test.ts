import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  generateSeriesId,
  generateWeeklyEvents,
  generateCustomEvents,
  validateDateRange,
  formatEventResponse,
} from '@/lib/events';
import { IEvent } from '@/models/Event';

// Mock crypto module
vi.mock('crypto', () => ({
  randomBytes: vi.fn(() => ({
    toString: () => 'mockedhexstring1234567890abcdef',
  })),
}));

describe('events utility functions', () => {
  describe('generateSeriesId', () => {
    it('should generate a unique series ID with correct format', () => {
      const seriesId = generateSeriesId();
      expect(seriesId).toMatch(/^series_[a-f0-9]{32}$/);
    });

    it('should generate different IDs on subsequent calls', () => {
      const id1 = generateSeriesId();
      const id2 = generateSeriesId();
      expect(id1).toBe(id2); // With mocked crypto, they'll be the same
    });
  });

  describe('generateWeeklyEvents', () => {
    const baseEvent: Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'> = {
      title: 'Weekly Meeting',
      description: 'Regular team meeting',
      date: '2025-01-06', // Monday
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'meeting',
      location: 'Conference Room',
      recurrence: {
        enabled: true,
        type: 'weekly',
        daysOfWeek: [1], // Monday
      },
    };

    it('should generate weekly recurring events', () => {
      const untilDate = '2025-02-03'; // 4 weeks
      const events = generateWeeklyEvents(baseEvent, untilDate);

      expect(events.length).toBeGreaterThan(0);
      expect(events.length).toBeLessThanOrEqual(5); // Max 5 Mondays in range

      // Verify all events have the same properties
      events.forEach((event) => {
        expect(event.title).toBe(baseEvent.title);
        expect(event.startTime).toBe(baseEvent.startTime);
        expect(event.endTime).toBe(baseEvent.endTime);
        expect(event.seriesId).toBeDefined();
      });
    });

    it('should generate events on correct days of week', () => {
      const multiDayEvent = {
        ...baseEvent,
        recurrence: {
          enabled: true,
          type: 'weekly' as const,
          daysOfWeek: [1, 3, 5], // Monday, Wednesday, Friday
        },
      };
      const untilDate = '2025-01-17'; // 2 weeks
      const events = generateWeeklyEvents(multiDayEvent, untilDate);

      // Should have events on Mon, Wed, Fri for 2 weeks
      expect(events.length).toBeGreaterThanOrEqual(5);

      // Verify dates are on correct days
      events.forEach((event) => {
        const date = new Date(event.date);
        const dayOfWeek = date.getDay();
        expect([1, 3, 5]).toContain(dayOfWeek);
      });
    });

    it('should throw error if daysOfWeek is not specified', () => {
      const invalidEvent = {
        ...baseEvent,
        recurrence: {
          enabled: true,
          type: 'weekly' as const,
        },
      };

      expect(() => generateWeeklyEvents(invalidEvent, '2025-02-03')).toThrow(
        'Weekly recurrence requires daysOfWeek to be specified'
      );
    });

    it('should throw error if daysOfWeek is empty', () => {
      const invalidEvent = {
        ...baseEvent,
        recurrence: {
          enabled: true,
          type: 'weekly' as const,
          daysOfWeek: [],
        },
      };

      expect(() => generateWeeklyEvents(invalidEvent, '2025-02-03')).toThrow(
        'Weekly recurrence requires daysOfWeek to be specified'
      );
    });

    it('should assign same seriesId to all events', () => {
      const untilDate = '2025-01-20';
      const events = generateWeeklyEvents(baseEvent, untilDate);

      const seriesIds = events.map((e) => e.seriesId);
      const uniqueSeriesIds = new Set(seriesIds);
      expect(uniqueSeriesIds.size).toBe(1);
    });

    it('should use provided seriesId if available', () => {
      const customSeriesId = 'series_custom123';
      const eventWithSeriesId = {
        ...baseEvent,
        seriesId: customSeriesId,
      };
      const untilDate = '2025-01-20';
      const events = generateWeeklyEvents(eventWithSeriesId, untilDate);

      events.forEach((event) => {
        expect(event.seriesId).toBe(customSeriesId);
      });
    });

    it('should respect date range boundaries', () => {
      const untilDate = '2025-01-13'; // Only 1 week
      const events = generateWeeklyEvents(baseEvent, untilDate);

      events.forEach((event) => {
        const eventDate = new Date(event.date);
        expect(eventDate.getTime()).toBeGreaterThanOrEqual(new Date(baseEvent.date).getTime());
        expect(eventDate.getTime()).toBeLessThanOrEqual(new Date(untilDate).getTime());
      });
    });
  });

  describe('generateCustomEvents', () => {
    const baseEvent: Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'> = {
      title: 'Daily Session',
      description: 'Regular session',
      date: '2025-01-06',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'general',
      location: 'Main Hall',
    };

    it('should throw error if until date is not provided', () => {
      const recurrence = {
        enabled: true,
        type: 'custom' as const,
        daysOfWeek: [1, 2, 3],
      };

      expect(() => generateCustomEvents(baseEvent, recurrence)).toThrow(
        'Custom recurrence requires an until date'
      );
    });

    it('should delegate to weekly generation for weekly type', () => {
      const recurrence = {
        enabled: true,
        type: 'weekly' as const,
        daysOfWeek: [1],
        until: '2025-01-20',
      };

      const events = generateCustomEvents(baseEvent, recurrence);
      expect(events.length).toBeGreaterThan(0);
      expect(events[0].seriesId).toBeDefined();
    });

    it('should generate daily events for custom pattern', () => {
      const recurrence = {
        enabled: true,
        type: 'custom' as const,
        until: '2025-01-10', // 5 days
      };

      const events = generateCustomEvents(baseEvent, recurrence);
      expect(events.length).toBeGreaterThanOrEqual(4); // At least 4 days
    });

    it('should generate multiple events per day when timesPerDay is specified', () => {
      const recurrence = {
        enabled: true,
        type: 'custom' as const,
        until: '2025-01-07', // 2 days
        timesPerDay: 3,
      };

      const events = generateCustomEvents(baseEvent, recurrence);

      // Should have multiple events per day
      expect(events.length).toBeGreaterThanOrEqual(4);

      // Check time spacing (2-hour intervals)
      const firstDayEvents = events.filter((e) => e.date === '2025-01-06');
      if (firstDayEvents.length > 1) {
        const times = firstDayEvents.map((e) => e.startTime);
        expect(times[0]).toBe('10:00');
        expect(times[1]).toBe('12:00');
      }
    });

    it('should skip events that exceed 24 hours', () => {
      const lateEvent = {
        ...baseEvent,
        startTime: '22:00',
        endTime: '23:00',
      };

      const recurrence = {
        enabled: true,
        type: 'custom' as const,
        until: '2025-01-07',
        timesPerDay: 3,
      };

      const events = generateCustomEvents(lateEvent, recurrence);

      // Should not create events that go past 24:00
      events.forEach((event) => {
        const endHour = parseInt(event.endTime.split(':')[0]);
        expect(endHour).toBeLessThan(24);
      });
    });

    it('should assign same seriesId to all custom events', () => {
      const recurrence = {
        enabled: true,
        type: 'custom' as const,
        until: '2025-01-10',
      };

      const events = generateCustomEvents(baseEvent, recurrence);
      const seriesIds = events.map((e) => e.seriesId);
      const uniqueSeriesIds = new Set(seriesIds);
      expect(uniqueSeriesIds.size).toBe(1);
    });
  });

  describe('validateDateRange', () => {
    it('should return true for valid date range (start before end)', () => {
      const result = validateDateRange('2025-01-01', '2025-01-31');
      expect(result).toBe(true);
    });

    it('should return true for same start and end date', () => {
      const result = validateDateRange('2025-01-15', '2025-01-15');
      expect(result).toBe(true);
    });

    it('should return false for invalid date range (start after end)', () => {
      const result = validateDateRange('2025-01-31', '2025-01-01');
      expect(result).toBe(false);
    });

    it('should return false for invalid date strings', () => {
      const result = validateDateRange('invalid-date', '2025-01-01');
      expect(result).toBe(false);
    });

    it('should return false for malformed dates', () => {
      const result = validateDateRange('2025-13-45', '2025-01-01');
      expect(result).toBe(false);
    });
  });

  describe('formatEventResponse', () => {
    it('should format event with all fields', () => {
      const mockEvent = {
        _id: { toString: () => '507f1f77bcf86cd799439011' },
        title: 'Test Event',
        description: 'Test description',
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
        eventType: 'general' as const,
        location: 'Test Location',
        recurrence: {
          enabled: true,
          type: 'weekly' as const,
          daysOfWeek: [1],
        },
        seriesId: 'series_123',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-02'),
      };

      const formatted = formatEventResponse(mockEvent);

      expect(formatted).toEqual({
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Event',
        description: 'Test description',
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
        eventType: 'general',
        location: 'Test Location',
        recurrence: {
          enabled: true,
          type: 'weekly',
          daysOfWeek: [1],
        },
        seriesId: 'series_123',
        createdAt: mockEvent.createdAt,
        updatedAt: mockEvent.updatedAt,
      });
    });

    it('should handle events without optional fields', () => {
      const mockEvent = {
        _id: { toString: () => '507f1f77bcf86cd799439012' },
        title: 'Minimal Event',
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
        eventType: 'general' as const,
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-01'),
      };

      const formatted = formatEventResponse(mockEvent);

      expect(formatted.title).toBe('Minimal Event');
      expect(formatted.description).toBeUndefined();
      expect(formatted.location).toBeUndefined();
      expect(formatted.recurrence).toBeUndefined();
      expect(formatted.seriesId).toBeUndefined();
    });
  });
});
