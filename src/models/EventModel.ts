import mongoose, { Schema, Model } from 'mongoose';
import { IEvent } from './Event';

const EventModelSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: true,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 1000,
    },
    date: {
      type: String,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    eventType: {
      type: String,
      required: true,
      enum: ['general', 'bingo', 'meeting', 'social', 'fundraiser', 'sports', 'other'],
    },
    location: {
      type: String,
      maxlength: 200,
    },
    recurrence: {
      enabled: Boolean,
      type: {
        type: String,
        enum: ['weekly', 'custom'],
      },
      daysOfWeek: [Number],
      timesPerDay: Number,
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

// Create indexes for better query performance
EventModelSchema.index({ date: 1, startTime: 1 });
EventModelSchema.index({ seriesId: 1 });

const EventModel: Model<IEvent> = mongoose.models.Event || mongoose.model<IEvent>('Event', EventModelSchema);

export default EventModel;
