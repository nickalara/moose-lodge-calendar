'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import EventForm from '@/components/admin/EventForm';
import EventList from '@/components/admin/EventList';
import { IEvent, EventFormData, EventResponse } from '@/models/Event';

export default function AdminPage() {
  const router = useRouter();
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<IEvent | undefined>(undefined);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Fetch events on mount
  useEffect(() => {
    checkAuth();
    fetchEvents();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/session');
      const session = await response.json();

      if (!session || session.user?.role !== 'admin') {
        router.push('/login');
      } else {
        setIsAuthenticated(true);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      router.push('/login');
    }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/events');
      const data: EventResponse = await response.json();

      if (data.success && data.events) {
        setEvents(data.events);
      } else {
        setError(data.error || 'Failed to fetch events');
      }
    } catch (err) {
      setError('Failed to fetch events');
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (data: EventFormData) => {
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result: EventResponse = await response.json();

      if (result.success) {
        await fetchEvents();
        setShowForm(false);
        alert(result.message || 'Event created successfully');
      } else {
        alert(result.error || 'Failed to create event');
      }
    } catch (err) {
      console.error('Error creating event:', err);
      alert('Failed to create event');
    }
  };

  const handleUpdateEvent = async (data: EventFormData) => {
    if (!editingEvent) return;

    try {
      const response = await fetch('/api/events', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          _id: editingEvent._id,
          ...data,
        }),
      });

      const result: EventResponse = await response.json();

      if (result.success) {
        await fetchEvents();
        setShowForm(false);
        setEditingEvent(undefined);
        alert(result.message || 'Event updated successfully');
      } else {
        alert(result.error || 'Failed to update event');
      }
    } catch (err) {
      console.error('Error updating event:', err);
      alert('Failed to update event');
    }
  };

  const handleDeleteEvent = async (eventId: string, seriesId?: string) => {
    try {
      const url = new URL('/api/events', window.location.origin);
      url.searchParams.append('id', eventId);

      if (seriesId) {
        url.searchParams.append('deleteType', 'series');
        url.searchParams.append('seriesId', seriesId);
      } else {
        url.searchParams.append('deleteType', 'single');
      }

      const response = await fetch(url.toString(), {
        method: 'DELETE',
      });

      const result: EventResponse = await response.json();

      if (result.success) {
        await fetchEvents();
        alert(result.message || 'Event deleted successfully');
      } else {
        alert(result.error || 'Failed to delete event');
      }
    } catch (err) {
      console.error('Error deleting event:', err);
      alert('Failed to delete event');
    }
  };

  const handleEditEvent = (event: IEvent) => {
    setEditingEvent(event);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingEvent(undefined);
  };

  const handleAddNewEvent = () => {
    setEditingEvent(undefined);
    setShowForm(true);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Event Management</h1>
            <button
              onClick={() => router.push('/api/auth/signout')}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Action Bar */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-gray-900">
              {showForm ? (editingEvent ? 'Edit Event' : 'Create New Event') : 'All Events'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {showForm
                ? 'Fill out the form below to create or update an event'
                : `Manage your lodge events and activities (${events.length} total)`}
            </p>
          </div>
          {!showForm && (
            <button
              onClick={handleAddNewEvent}
              className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <svg
                className="mr-2 h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add New Event
            </button>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form or List */}
        {showForm ? (
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
            <EventForm
              event={editingEvent}
              onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
              onCancel={handleCancelForm}
            />
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-12">
            <div className="text-center">
              <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="text-gray-600">Loading events...</p>
            </div>
          </div>
        ) : (
          <EventList
            events={events}
            onEdit={handleEditEvent}
            onDelete={handleDeleteEvent}
            onRefresh={fetchEvents}
          />
        )}
      </main>
    </div>
  );
}
