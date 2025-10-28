import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Event, { EventSchema, IEventDocument, EventResponse } from '@/models/Event';
import {
  generateWeeklyEvents,
  generateCustomEvents,
  generateSeriesId,
  formatEventResponse
} from '@/lib/events';
import { auth } from '@/lib/auth';

/**
 * GET /api/events
 * Fetch all events, optionally filtered by date range
 * Public access - no authentication required
 */
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const start = searchParams.get('start');
    const end = searchParams.get('end');

    let query = {};
    if (start && end) {
      query = {
        date: {
          $gte: start,
          $lte: end,
        },
      };
    }

    const events = await Event.find(query).sort({ date: 1, startTime: 1 }).lean();
    const formattedEvents = events.map(formatEventResponse);

    return NextResponse.json<EventResponse>(
      {
        success: true,
        events: formattedEvents,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json<EventResponse>(
      {
        success: false,
        error: 'Failed to fetch events',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/events
 * Create a new event (or multiple if recurring)
 * Protected - requires admin authentication
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json<EventResponse>(
        {
          success: false,
          error: 'Unauthorized - Admin access required',
        },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();

    // Validate the request body
    const validationResult = EventSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json<EventResponse>(
        {
          success: false,
          error: 'Validation failed',
          message: validationResult.error.issues.map(e => e.message).join(', '),
        },
        { status: 400 }
      );
    }

    const eventData = validationResult.data;

    // Check if this is a recurring event
    if (eventData.recurrence?.enabled && eventData.recurrence.until) {
      const seriesId = generateSeriesId();

      let eventsToCreate;
      if (eventData.recurrence.type === 'weekly') {
        eventsToCreate = generateWeeklyEvents(
          { ...eventData, seriesId },
          eventData.recurrence.until
        );
      } else {
        eventsToCreate = generateCustomEvents(
          { ...eventData, seriesId },
          eventData.recurrence
        );
      }

      const createdEvents = await Event.insertMany(eventsToCreate);
      const formattedEvents = createdEvents.map(e => formatEventResponse(e.toObject()));

      return NextResponse.json<EventResponse>(
        {
          success: true,
          events: formattedEvents,
          message: `Created ${createdEvents.length} recurring events`,
        },
        { status: 201 }
      );
    } else {
      // Create a single event
      const event = await Event.create(eventData);

      return NextResponse.json<EventResponse>(
        {
          success: true,
          event: formatEventResponse(event.toObject()),
          message: 'Event created successfully',
        },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json<EventResponse>(
      {
        success: false,
        error: 'Failed to create event',
      },
      { status: 500 }
    );
  }
}

