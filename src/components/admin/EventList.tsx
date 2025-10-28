'use client';

import { useState } from 'react';
import { IEvent, EventType } from '@/models/Event';
import { format, parseISO } from 'date-fns';

interface EventListProps {
  events: IEvent[];
  onEdit: (event: IEvent) => void;
  onDelete: (eventId: string, seriesId?: string) => void;
  onRefresh: () => void;
}

export default function EventList({ events, onEdit, onDelete, onRefresh }: EventListProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<IEvent | null>(null);
  const [deleteType, setDeleteType] = useState<'single' | 'series'>('single');

  const handleDeleteClick = (event: IEvent) => {
    setEventToDelete(event);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (eventToDelete) {
      if (deleteType === 'series' && eventToDelete.seriesId) {
        onDelete(eventToDelete._id!, eventToDelete.seriesId);
      } else {
        onDelete(eventToDelete._id!);
      }
      setDeleteDialogOpen(false);
      setEventToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setEventToDelete(null);
    setDeleteType('single');
  };

  const getEventTypeColor = (eventType: string) => {
    const colors: Record<string, string> = {
      [EventType.GENERAL]: 'bg-gray-100 text-gray-800',
      [EventType.BINGO]: 'bg-blue-100 text-blue-800',
      [EventType.MEETING]: 'bg-purple-100 text-purple-800',
      [EventType.SOCIAL]: 'bg-green-100 text-green-800',
      [EventType.FUNDRAISER]: 'bg-yellow-100 text-yellow-800',
      [EventType.SPORTS]: 'bg-red-100 text-red-800',
      [EventType.OTHER]: 'bg-gray-100 text-gray-800',
    };
    return colors[eventType] || colors[EventType.GENERAL];
  };

  const formatEventType = (eventType: string) => {
    return eventType.charAt(0).toUpperCase() + eventType.slice(1);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  const formatTime = (time: string) => {
    try {
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch {
      return time;
    }
  };

  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
        <p className="text-gray-500">No events found. Create your first event to get started.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Location
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {events.map((event) => (
                <tr key={event._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{event.title}</div>
                    {event.description && (
                      <div className="text-sm text-gray-500">{event.description}</div>
                    )}
                    {event.seriesId && (
                      <div className="mt-1 flex items-center text-xs text-blue-600">
                        <svg
                          className="mr-1 h-3 w-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                        Recurring Event
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getEventTypeColor(
                        event.eventType
                      )}`}
                    >
                      {formatEventType(event.eventType)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(event.date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatTime(event.startTime)} - {formatTime(event.endTime)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {event.location || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => onEdit(event)}
                      className="mr-3 text-blue-600 hover:text-blue-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(event)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && eventToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-medium text-gray-900">Delete Event</h3>
            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete "{eventToDelete.title}"?
            </p>

            {eventToDelete.seriesId && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-gray-700">This is a recurring event:</p>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="single"
                    checked={deleteType === 'single'}
                    onChange={() => setDeleteType('single')}
                    className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Delete only this event</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="series"
                    checked={deleteType === 'series'}
                    onChange={() => setDeleteType('series')}
                    className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Delete all events in this series</span>
                </label>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={handleCancelDelete}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
