'use client';

import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Event, CalendarEvent } from '@/types/event';
import EventDetailModal from './EventDetailModal';

interface CalendarViewProps {
  className?: string;
}

export default function CalendarView({ className = '' }: CalendarViewProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = async (start: Date, end: Date) => {
    try {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams({
        start: start.toISOString(),
        end: end.toISOString(),
      });

      const response = await fetch(`/api/events?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch events');
      }

      const data: Event[] = await response.json();

      const calendarEvents: CalendarEvent[] = data.map((event) => ({
        id: event._id,
        title: event.title,
        start: `${event.startDate}T${event.startTime}`,
        end: `${event.endDate}T${event.endTime}`,
        extendedProps: {
          description: event.description,
          location: event.location,
          eventType: event.eventType,
          startTime: event.startTime,
          endTime: event.endTime,
        },
      }));

      setEvents(calendarEvents);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching events:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEventClick = async (info: any) => {
    try {
      const response = await fetch(`/api/events/${info.event.id}`);

      if (!response.ok) {
        throw new Error('Failed to fetch event details');
      }

      const eventData: Event = await response.json();
      setSelectedEvent(eventData);
      setIsModalOpen(true);
    } catch (err) {
      console.error('Error fetching event details:', err);
      setError(err instanceof Error ? err.message : 'Failed to load event details');
    }
  };

  const handleDatesSet = (dateInfo: any) => {
    fetchEvents(dateInfo.start, dateInfo.end);
  };

  useEffect(() => {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    fetchEvents(startOfMonth, endOfMonth);
  }, []);

  if (isLoading && events.length === 0) {
    return (
      <div className={`flex items-center justify-center min-h-[600px] ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-moose-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading calendar...</p>
        </div>
      </div>
    );
  }

  if (error && events.length === 0) {
    return (
      <div className={`flex items-center justify-center min-h-[600px] ${className}`}>
        <div className="text-center max-w-md p-6 bg-red-50 rounded-lg">
          <p className="text-red-600 font-semibold mb-2">Error Loading Calendar</p>
          <p className="text-red-500">{error}</p>
          <button
            onClick={() => {
              const today = new Date();
              const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
              const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
              fetchEvents(startOfMonth, endOfMonth);
            }}
            className="mt-4 px-4 py-2 bg-moose-primary text-white rounded hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`calendar-container ${className}`}>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={events}
          eventClick={handleEventClick}
          datesSet={handleDatesSet}
          height="auto"
          aspectRatio={1.8}
          eventColor="#CC0000"
          eventDisplay="block"
          displayEventTime={true}
          displayEventEnd={true}
          eventTimeFormat={{
            hour: 'numeric',
            minute: '2-digit',
            meridiem: 'short',
          }}
          slotLabelFormat={{
            hour: 'numeric',
            minute: '2-digit',
            meridiem: 'short',
          }}
          views={{
            dayGridMonth: {
              titleFormat: { year: 'numeric', month: 'long' },
            },
            timeGridWeek: {
              titleFormat: { year: 'numeric', month: 'short', day: 'numeric' },
            },
            timeGridDay: {
              titleFormat: { year: 'numeric', month: 'long', day: 'numeric' },
            },
          }}
          buttonText={{
            today: 'Today',
            month: 'Month',
            week: 'Week',
            day: 'Day',
          }}
          nowIndicator={true}
          navLinks={true}
          editable={false}
          selectable={false}
          selectMirror={true}
          dayMaxEvents={3}
          moreLinkText={(num) => `+${num} more`}
        />
      </div>

      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedEvent(null);
          }}
        />
      )}
    </>
  );
}
