import { describe, it, expect, vi } from 'vitest';
import { EventSchema, EventType } from '@/models/Event';

describe('Event Model Validations', () => {
  describe('EventSchema - Title validation', () => {
    it('should accept valid title', () => {
      const validEvent = {
        title: 'Weekly Bingo Night',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject empty title', () => {
      const invalidEvent = {
        title: '',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Title is required');
      }
    });

    it('should reject title exceeding 200 characters', () => {
      const invalidEvent = {
        title: 'A'.repeat(201),
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('200 characters');
      }
    });
  });

  describe('EventSchema - Description validation', () => {
    it('should accept valid description', () => {
      const validEvent = {
        title: 'Event',
        description: 'This is a detailed description of the event.',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should accept missing description', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject description exceeding 1000 characters', () => {
      const invalidEvent = {
        title: 'Event',
        description: 'A'.repeat(1001),
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('1000 characters');
      }
    });
  });

  describe('EventSchema - Date validation', () => {
    it('should accept future date', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject past date', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2020-01-01',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('today or in the future');
      }
    });

    it('should reject invalid date format', () => {
      const invalidEvent = {
        title: 'Event',
        date: 'invalid-date',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
    });
  });

  describe('EventSchema - Time validation', () => {
    it('should accept valid time format (HH:MM)', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '09:30',
        endTime: '17:45',
        eventType: 'meeting',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject invalid startTime format', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '9:30', // Missing leading zero
        endTime: '17:45',
        eventType: 'meeting',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Invalid time format');
      }
    });

    it('should reject invalid endTime format', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '09:30',
        endTime: '25:00', // Invalid hour
        eventType: 'meeting',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
    });

    it('should reject endTime before startTime', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '17:00',
        eventType: 'meeting',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        const endTimeError = result.error.issues.find((issue) => issue.path.includes('endTime'));
        expect(endTimeError?.message).toContain('End time must be after start time');
      }
    });

    it('should reject equal start and end times', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '18:00',
        eventType: 'meeting',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        const endTimeError = result.error.issues.find((issue) => issue.path.includes('endTime'));
        expect(endTimeError?.message).toContain('End time must be after start time');
      }
    });

    it('should accept endTime on same hour but later minute', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '18:30',
        eventType: 'meeting',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });
  });

  describe('EventSchema - EventType validation', () => {
    it('should accept all valid event types', () => {
      const eventTypes = ['general', 'bingo', 'meeting', 'social', 'fundraiser', 'sports', 'other'];

      eventTypes.forEach((type) => {
        const validEvent = {
          title: 'Event',
          date: '2025-12-31',
          startTime: '18:00',
          endTime: '20:00',
          eventType: type,
        };

        const result = EventSchema.safeParse(validEvent);
        expect(result.success).toBe(true);
      });
    });

    it('should reject invalid event type', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'invalid-type',
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
    });
  });

  describe('EventSchema - Location validation', () => {
    it('should accept valid location', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        location: 'Main Hall',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should accept missing location', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject location exceeding 200 characters', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        location: 'A'.repeat(201),
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('200 characters');
      }
    });
  });

  describe('EventSchema - Recurrence validation', () => {
    it('should accept event without recurrence', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should accept disabled recurrence', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: false,
        },
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should accept valid weekly recurrence', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'weekly',
          until: '2025-12-31',
        },
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should accept valid custom recurrence', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'custom',
          daysOfWeek: [1, 3, 5],
          timesPerDay: 2,
          until: '2025-12-31',
        },
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject enabled recurrence without until date', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'weekly',
        },
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
      if (!result.success) {
        const recurrenceError = result.error.issues.find((issue) =>
          issue.path.includes('recurrence')
        );
        expect(recurrenceError?.message).toContain('end date');
      }
    });

    it('should validate daysOfWeek range (0-6)', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'custom',
          daysOfWeek: [0, 6], // Sunday and Saturday
          until: '2025-12-31',
        },
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject invalid daysOfWeek values', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'custom',
          daysOfWeek: [7], // Invalid day
          until: '2025-12-31',
        },
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
    });

    it('should validate timesPerDay range (1-10)', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'custom',
          daysOfWeek: [1],
          timesPerDay: 5,
          until: '2025-12-31',
        },
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should reject timesPerDay below minimum', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'custom',
          daysOfWeek: [1],
          timesPerDay: 0,
          until: '2025-12-31',
        },
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
    });

    it('should reject timesPerDay above maximum', () => {
      const invalidEvent = {
        title: 'Event',
        date: '2025-01-15',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        recurrence: {
          enabled: true,
          type: 'custom',
          daysOfWeek: [1],
          timesPerDay: 11,
          until: '2025-12-31',
        },
      };

      const result = EventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
    });
  });

  describe('EventSchema - SeriesId validation', () => {
    it('should accept valid seriesId', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
        seriesId: 'series_123abc',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should accept missing seriesId', () => {
      const validEvent = {
        title: 'Event',
        date: '2025-12-31',
        startTime: '18:00',
        endTime: '20:00',
        eventType: 'bingo',
      };

      const result = EventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });
  });

  describe('EventType constants', () => {
    it('should have all expected event types', () => {
      expect(EventType.GENERAL).toBe('general');
      expect(EventType.BINGO).toBe('bingo');
      expect(EventType.MEETING).toBe('meeting');
      expect(EventType.SOCIAL).toBe('social');
      expect(EventType.FUNDRAISER).toBe('fundraiser');
      expect(EventType.SPORTS).toBe('sports');
      expect(EventType.OTHER).toBe('other');
    });
  });
});
