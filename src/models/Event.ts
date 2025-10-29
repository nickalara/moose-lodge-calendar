import { z } from 'zod';
import mongoose, { Document, Model, Schema } from 'mongoose';

// Event type enum
export const EventType = {
  GENERAL: 'general',
  BINGO: 'bingo',
  MEETING: 'meeting',
  SOCIAL: 'social',
  FUNDRAISER: 'fundraiser',
  SPORTS: 'sports',
  OTHER: 'other'
} as const;

export type EventTypeValue = typeof EventType[keyof typeof EventType];

// Recurrence pattern
export const RecurrencePattern = z.object({
  enabled: z.boolean(),
  type: z.enum(['weekly', 'custom']).optional(),
  daysOfWeek: z.array(z.number().min(0).max(6)).optional(), // 0 = Sunday, 6 = Saturday
  timesPerDay: z.number().min(1).max(10).optional(),
  until: z.string().optional(), // ISO date string
});

export type RecurrencePatternType = z.infer<typeof RecurrencePattern>;

// Event validation schema
export const EventSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
  date: z.string().refine((val) => {
    const date = new Date(val);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  }, 'Date must be today or in the future'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  eventType: z.enum(['general', 'bingo', 'meeting', 'social', 'fundraiser', 'sports', 'other']),
  location: z.string().max(200, 'Location must be less than 200 characters').optional(),
  recurrence: RecurrencePattern.optional(),
  seriesId: z.string().optional(), // For linking recurring events
}).refine((data) => {
  // Validate end time is after start time
  const [startHour, startMin] = data.startTime.split(':').map(Number);
  const [endHour, endMin] = data.endTime.split(':').map(Number);
  return (endHour > startHour) || (endHour === startHour && endMin > startMin);
}, {
  message: 'End time must be after start time',
  path: ['endTime'],
}).refine((data) => {
  // Validate recurring events have until date
  if (data.recurrence?.enabled && !data.recurrence?.until) {
    return false;
  }
  return true;
}, {
  message: 'Recurring events must have an end date',
  path: ['recurrence', 'until'],
});

// TypeScript interface for Event
export interface IEvent {
  _id?: string;
  title: string;
  description?: string;
  date: string; // ISO date string
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  eventType: EventTypeValue;
  location?: string;
  recurrence?: RecurrencePatternType;
  seriesId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Form data type (for client-side forms)
export type EventFormData = z.infer<typeof EventSchema>;

// API response type
export interface EventResponse {
  success: boolean;
  event?: IEvent;
  events?: IEvent[];
  message?: string;
  error?: string;
}

// Delete options
export interface DeleteEventOptions {
  deleteType: 'single' | 'series';
  seriesId?: string;
}

// Mongoose Model
export interface IEventDocument extends Document {
  title: string;
  description?: string;
  date: string;
  startTime: string;
  endTime: string;
  eventType: EventTypeValue;
  location?: string;
  recurrence?: RecurrencePatternType;
  seriesId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEventDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be less than 200 characters'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description must be less than 1000 characters'],
      trim: true,
    },
    date: {
      type: String,
      required: [true, 'Date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'],
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      enum: ['general', 'bingo', 'meeting', 'social', 'fundraiser', 'sports', 'other'],
      default: 'general',
    },
    location: {
      type: String,
      maxlength: [200, 'Location must be less than 200 characters'],
      trim: true,
    },
    recurrence: {
      enabled: { type: Boolean, default: false },
      type: { type: String, enum: ['weekly', 'custom'] },
      daysOfWeek: [{ type: Number, min: 0, max: 6 }],
      timesPerDay: { type: Number, min: 1, max: 10 },
      until: String,
    },
    seriesId: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient date range queries
eventSchema.index({ date: 1 });
eventSchema.index({ seriesId: 1 });
eventSchema.index({ date: 1, startTime: 1 });

// Prevent model recompilation during hot reloading in development
let Event: Model<IEventDocument>;

try {
  Event = mongoose.model<IEventDocument>('Event');
} catch {
  Event = mongoose.model<IEventDocument>('Event', eventSchema);
}

export default Event;
