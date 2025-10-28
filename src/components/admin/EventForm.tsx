'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { EventSchema, EventFormData, IEvent, EventType } from '@/models/Event';
import { generateRecurringDates, formatRecurrencePattern, getDayName } from '@/lib/recurrence';
import { format } from 'date-fns';

interface EventFormProps {
  event?: IEvent;
  onSubmit: (data: EventFormData) => Promise<void>;
  onCancel: () => void;
}

export default function EventForm({ event, onSubmit, onCancel }: EventFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRecurrence, setShowRecurrence] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState<'weekly' | 'custom'>('weekly');
  const [previewDates, setPreviewDates] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(EventSchema),
    defaultValues: event || {
      title: '',
      description: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      startTime: '18:00',
      endTime: '20:00',
      eventType: 'general',
      location: '',
      recurrence: {
        enabled: false,
      },
    },
  });

  const watchDate = watch('date');
  const watchStartTime = watch('startTime');
  const watchEndTime = watch('endTime');
  const watchRecurrence = watch('recurrence');

  // Update recurrence preview
  useEffect(() => {
    if (showRecurrence && watchRecurrence?.enabled && watchRecurrence?.until) {
      const dates = generateRecurringDates(
        watchDate,
        watchStartTime,
        watchEndTime,
        watchRecurrence
      );
      setPreviewDates(dates.slice(0, 10).map(d => d.date)); // Show first 10 dates
    } else {
      setPreviewDates([]);
    }
  }, [showRecurrence, watchDate, watchStartTime, watchEndTime, watchRecurrence]);

  const handleFormSubmit = async (data: EventFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecurrenceToggle = (enabled: boolean) => {
    setShowRecurrence(enabled);
    setValue('recurrence.enabled', enabled);
    if (!enabled) {
      setValue('recurrence', { enabled: false });
    } else {
      setValue('recurrence.type', recurrenceType);
    }
  };

  const handleRecurrenceTypeChange = (type: 'weekly' | 'custom') => {
    setRecurrenceType(type);
    setValue('recurrence.type', type);
    if (type === 'weekly') {
      setValue('recurrence.daysOfWeek', undefined);
      setValue('recurrence.timesPerDay', undefined);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Event Title *
        </label>
        <input
          type="text"
          id="title"
          {...register('title')}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="e.g., Weekly Bingo Night"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          {...register('description')}
          rows={3}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Event details and information"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* Event Type */}
      <div>
        <label htmlFor="eventType" className="block text-sm font-medium text-gray-700">
          Event Type *
        </label>
        <select
          id="eventType"
          {...register('eventType')}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value={EventType.GENERAL}>General</option>
          <option value={EventType.BINGO}>Bingo</option>
          <option value={EventType.MEETING}>Meeting</option>
          <option value={EventType.SOCIAL}>Social</option>
          <option value={EventType.FUNDRAISER}>Fundraiser</option>
          <option value={EventType.SPORTS}>Sports</option>
          <option value={EventType.OTHER}>Other</option>
        </select>
        {errors.eventType && (
          <p className="mt-1 text-sm text-red-600">{errors.eventType.message}</p>
        )}
      </div>

      {/* Date and Time */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700">
            Date *
          </label>
          <input
            type="date"
            id="date"
            {...register('date')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="startTime" className="block text-sm font-medium text-gray-700">
            Start Time *
          </label>
          <input
            type="time"
            id="startTime"
            {...register('startTime')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.startTime && (
            <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="endTime" className="block text-sm font-medium text-gray-700">
            End Time *
          </label>
          <input
            type="time"
            id="endTime"
            {...register('endTime')}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.endTime && (
            <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>
          )}
        </div>
      </div>

      {/* Location */}
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700">
          Location
        </label>
        <input
          type="text"
          id="location"
          {...register('location')}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Main Hall, Conference Room, etc."
        />
        {errors.location && (
          <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
        )}
      </div>

      {/* Recurrence Options */}
      <div className="border-t pt-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="recurrence-enabled"
            checked={showRecurrence}
            onChange={(e) => handleRecurrenceToggle(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="recurrence-enabled" className="ml-2 block text-sm font-medium text-gray-700">
            Recurring Event
          </label>
        </div>

        {showRecurrence && (
          <div className="mt-4 space-y-4 rounded-md border border-gray-200 bg-gray-50 p-4">
            {/* Recurrence Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Recurrence Pattern</label>
              <div className="mt-2 space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="weekly"
                    checked={recurrenceType === 'weekly'}
                    onChange={() => handleRecurrenceTypeChange('weekly')}
                    className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Weekly (same day each week)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="custom"
                    checked={recurrenceType === 'custom'}
                    onChange={() => handleRecurrenceTypeChange('custom')}
                    className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Custom (select specific days)</span>
                </label>
              </div>
            </div>

            {/* Custom Recurrence Options */}
            {recurrenceType === 'custom' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Days of Week</label>
                  <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
                    {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                      <label key={day} className="flex items-center">
                        <input
                          type="checkbox"
                          value={day}
                          {...register('recurrence.daysOfWeek')}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-1 text-xs text-gray-700">{getDayName(day).slice(0, 3)}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="timesPerDay" className="block text-sm font-medium text-gray-700">
                    Times per Day
                  </label>
                  <input
                    type="number"
                    id="timesPerDay"
                    min="1"
                    max="10"
                    {...register('recurrence.timesPerDay', { valueAsNumber: true })}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:w-32"
                  />
                </div>
              </>
            )}

            {/* Recurrence End Date */}
            <div>
              <label htmlFor="recurrence-until" className="block text-sm font-medium text-gray-700">
                Repeat Until *
              </label>
              <input
                type="date"
                id="recurrence-until"
                {...register('recurrence.until')}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {errors.recurrence?.until && (
                <p className="mt-1 text-sm text-red-600">{errors.recurrence.until.message}</p>
              )}
            </div>

            {/* Preview */}
            {previewDates.length > 0 && (
              <div className="rounded-md bg-blue-50 p-3">
                <h4 className="text-sm font-medium text-blue-900">
                  Preview: {previewDates.length} events will be created
                </h4>
                <p className="mt-1 text-xs text-blue-700">
                  {watchRecurrence && formatRecurrencePattern(watchRecurrence)}
                </p>
                <div className="mt-2 max-h-32 overflow-y-auto text-xs text-blue-800">
                  {previewDates.map((date, idx) => (
                    <div key={idx}>{date}</div>
                  ))}
                  {generateRecurringDates(watchDate, watchStartTime, watchEndTime, watchRecurrence!).length > 10 && (
                    <div className="italic">
                      ... and {generateRecurringDates(watchDate, watchStartTime, watchEndTime, watchRecurrence!).length - 10} more
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400"
        >
          {isSubmitting ? 'Saving...' : event ? 'Update Event' : 'Create Event'}
        </button>
      </div>
    </form>
  );
}
