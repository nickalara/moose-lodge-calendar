import {
  addDays,
  addWeeks,
  format,
  isBefore,
  isAfter,
  parseISO,
  startOfDay,
} from 'date-fns';
import { IEvent, RecurrencePatternType } from '@/models/Event';
import { randomBytes } from 'crypto';

/**
 * Generate a unique series ID for recurring events
 */
export function generateSeriesId(): string {
  return `series_${randomBytes(16).toString('hex')}`;
}

/**
 * Generate weekly recurring events
 * @param baseEvent - The base event template
 * @param untilDate - The end date for recurring events (ISO string)
 * @returns Array of event objects
 */
export function generateWeeklyEvents(
  baseEvent: Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'>,
  untilDate: string
): Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'>[] {
  const events: Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'>[] = [];
  const seriesId = baseEvent.seriesId || generateSeriesId();
  const startDate = parseISO(baseEvent.date);
  const endDate = parseISO(untilDate);

  if (!baseEvent.recurrence?.daysOfWeek || baseEvent.recurrence.daysOfWeek.length === 0) {
    throw new Error('Weekly recurrence requires daysOfWeek to be specified');
  }

  const daysOfWeek = baseEvent.recurrence.daysOfWeek;
  let currentDate = startOfDay(startDate);

  // Generate events for each week until the end date
  while (isBefore(currentDate, endDate) || currentDate.getTime() === endDate.getTime()) {
    // For each selected day of week
    for (const dayOfWeek of daysOfWeek) {
      const eventDate = getNextDayOfWeek(currentDate, dayOfWeek);

      // Only add if within range
      if (
        (isAfter(eventDate, startDate) || eventDate.getTime() === startDate.getTime()) &&
        (isBefore(eventDate, endDate) || eventDate.getTime() === endDate.getTime())
      ) {
        events.push({
          ...baseEvent,
          date: format(eventDate, 'yyyy-MM-dd'),
          seriesId,
        });
      }
    }

    currentDate = addWeeks(currentDate, 1);
  }

  return events;
}

/**
 * Get the next occurrence of a specific day of week from a given date
 * @param date - Starting date
 * @param targetDayOfWeek - Target day (0 = Sunday, 6 = Saturday)
 */
function getNextDayOfWeek(date: Date, targetDayOfWeek: number): Date {
  const currentDayOfWeek = date.getDay();
  const daysUntilTarget = (targetDayOfWeek - currentDayOfWeek + 7) % 7;
  return addDays(date, daysUntilTarget);
}

/**
 * Generate custom recurring events based on recurrence pattern
 * @param baseEvent - The base event template
 * @param recurrenceRule - Custom recurrence configuration
 * @returns Array of event objects
 */
export function generateCustomEvents(
  baseEvent: Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'>,
  recurrenceRule: RecurrencePatternType
): Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'>[] {
  const events: Omit<IEvent, '_id' | 'createdAt' | 'updatedAt'>[] = [];
  const seriesId = baseEvent.seriesId || generateSeriesId();

  if (!recurrenceRule.until) {
    throw new Error('Custom recurrence requires an until date');
  }

  const startDate = parseISO(baseEvent.date);
  const endDate = parseISO(recurrenceRule.until);
  const timesPerDay = recurrenceRule.timesPerDay || 1;

  if (recurrenceRule.type === 'weekly' && recurrenceRule.daysOfWeek) {
    // Use weekly generation for weekly custom events
    return generateWeeklyEvents(baseEvent, recurrenceRule.until);
  }

  // For other custom patterns, generate daily events until end date
  let currentDate = startOfDay(startDate);

  while (isBefore(currentDate, endDate) || currentDate.getTime() === endDate.getTime()) {
    // Generate multiple events per day if specified
    for (let i = 0; i < timesPerDay; i++) {
      const [startHour, startMin] = baseEvent.startTime.split(':').map(Number);
      const [endHour, endMin] = baseEvent.endTime.split(':').map(Number);

      // Calculate time offset for multiple events per day
      const hourOffset = i * 2; // 2-hour spacing between events
      const newStartHour = startHour + hourOffset;
      const newEndHour = endHour + hourOffset;

      // Skip if time exceeds 24 hours
      if (newEndHour >= 24) continue;

      events.push({
        ...baseEvent,
        date: format(currentDate, 'yyyy-MM-dd'),
        startTime: `${String(newStartHour).padStart(2, '0')}:${String(startMin).padStart(2, '0')}`,
        endTime: `${String(newEndHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`,
        seriesId,
      });
    }

    currentDate = addDays(currentDate, 1);
  }

  return events;
}

/**
 * Validate that a date range is valid
 */
export function validateDateRange(start: string, end: string): boolean {
  try {
    const startDate = parseISO(start);
    const endDate = parseISO(end);
    return isBefore(startDate, endDate) || startDate.getTime() === endDate.getTime();
  } catch {
    return false;
  }
}

/**
 * Format an event for API response
 * Converts model format (date) to frontend format (startDate/endDate)
 */
export function formatEventResponse(event: any): any {
  return {
    _id: event._id?.toString(),
    title: event.title,
    description: event.description || '',
    startDate: event.date,
    endDate: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    eventType: event.eventType,
    location: event.location || '9901 Bixby Ave, Garden Grove, CA 92841',
    isPublic: true,
    recurrence: event.recurrence,
    seriesId: event.seriesId,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}
