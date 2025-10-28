import { addDays, format, parseISO } from 'date-fns';
import { RecurrencePatternType } from '@/models/Event';

export interface RecurringDate {
  date: string;
  startTime: string;
  endTime: string;
}

/**
 * Generate recurring dates based on the recurrence pattern
 */
export function generateRecurringDates(
  baseDate: string,
  startTime: string,
  endTime: string,
  recurrence: RecurrencePatternType
): RecurringDate[] {
  if (!recurrence.enabled || !recurrence.until) {
    return [{ date: baseDate, startTime, endTime }];
  }

  const dates: RecurringDate[] = [];
  const startDate = parseISO(baseDate);
  const endDate = parseISO(recurrence.until);

  if (recurrence.type === 'weekly') {
    // Weekly recurrence - same day of week until end date
    let currentDate = startDate;

    while (currentDate <= endDate) {
      dates.push({
        date: format(currentDate, 'yyyy-MM-dd'),
        startTime,
        endTime,
      });
      currentDate = addDays(currentDate, 7);
    }
  } else if (recurrence.type === 'custom' && recurrence.daysOfWeek) {
    // Custom recurrence - specific days of the week
    let currentDate = startDate;

    while (currentDate <= endDate) {
      const dayOfWeek = currentDate.getDay();

      if (recurrence.daysOfWeek.includes(dayOfWeek)) {
        // Generate multiple times per day if specified
        const timesPerDay = recurrence.timesPerDay || 1;

        for (let i = 0; i < timesPerDay; i++) {
          dates.push({
            date: format(currentDate, 'yyyy-MM-dd'),
            startTime,
            endTime,
          });
        }
      }

      currentDate = addDays(currentDate, 1);
    }
  }

  return dates;
}

/**
 * Get day name from day number (0 = Sunday, 6 = Saturday)
 */
export function getDayName(dayNumber: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayNumber] || '';
}

/**
 * Format recurrence pattern for display
 */
export function formatRecurrencePattern(recurrence: RecurrencePatternType): string {
  if (!recurrence.enabled) {
    return 'Does not repeat';
  }

  if (recurrence.type === 'weekly') {
    return `Weekly until ${recurrence.until}`;
  }

  if (recurrence.type === 'custom' && recurrence.daysOfWeek) {
    const days = recurrence.daysOfWeek.map(getDayName).join(', ');
    const times = recurrence.timesPerDay && recurrence.timesPerDay > 1
      ? ` (${recurrence.timesPerDay} times per day)`
      : '';
    return `${days}${times} until ${recurrence.until}`;
  }

  return 'Custom recurrence';
}
