import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Event, { EventSchema, EventResponse } from '@/models/Event';
import { formatEventResponse } from '@/lib/events';
import { auth } from '@/lib/auth';

/**
 * GET /api/events/[id]
 * Fetch a single event by ID
 * Public access - no authentication required
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const event = await Event.findById(id).lean();

    if (!event) {
      return NextResponse.json<EventResponse>(
        {
          success: false,
          error: 'Event not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json<EventResponse>(
      {
        success: true,
        event: formatEventResponse(event),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching event:', error);
    return NextResponse.json<EventResponse>(
      {
        success: false,
        error: 'Failed to fetch event',
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/events/[id]
 * Update an existing event
 * Protected - requires admin authentication
 * Query param: updateSeries (boolean) - if true, updates all events in the series
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const updateSeries = searchParams.get('updateSeries') === 'true';

    const body = await request.json();

    // Validate the update data
    const validationResult = EventSchema.partial().safeParse(body);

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

    // If updating series, find the seriesId first
    if (updateSeries) {
      const originalEvent = await Event.findById(id).lean();

      if (!originalEvent) {
        return NextResponse.json<EventResponse>(
          {
            success: false,
            error: 'Event not found',
          },
          { status: 404 }
        );
      }

      if (!originalEvent.seriesId) {
        return NextResponse.json<EventResponse>(
          {
            success: false,
            error: 'Event is not part of a series',
          },
          { status: 400 }
        );
      }

      // Update all events in the series
      const result = await Event.updateMany(
        { seriesId: originalEvent.seriesId },
        { $set: validationResult.data },
        { runValidators: true }
      );

      return NextResponse.json<EventResponse>(
        {
          success: true,
          message: `Updated ${result.modifiedCount} events in the series`,
        },
        { status: 200 }
      );
    } else {
      // Update single event
      const event = await Event.findByIdAndUpdate(
        id,
        validationResult.data,
        { new: true, runValidators: true }
      ).lean();

      if (!event) {
        return NextResponse.json<EventResponse>(
          {
            success: false,
            error: 'Event not found',
          },
          { status: 404 }
        );
      }

      return NextResponse.json<EventResponse>(
        {
          success: true,
          event: formatEventResponse(event),
          message: 'Event updated successfully',
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Error updating event:', error);
    return NextResponse.json<EventResponse>(
      {
        success: false,
        error: 'Failed to update event',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/events/[id]
 * Delete an event or series of events
 * Protected - requires admin authentication
 * Query param: deleteSeries (boolean) - if true, deletes all events in the series
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const deleteSeries = searchParams.get('deleteSeries') === 'true';

    if (deleteSeries) {
      // Find the event to get its seriesId
      const event = await Event.findById(id).lean();

      if (!event) {
        return NextResponse.json<EventResponse>(
          {
            success: false,
            error: 'Event not found',
          },
          { status: 404 }
        );
      }

      if (!event.seriesId) {
        return NextResponse.json<EventResponse>(
          {
            success: false,
            error: 'Event is not part of a series',
          },
          { status: 400 }
        );
      }

      // Delete all events in the series
      const result = await Event.deleteMany({ seriesId: event.seriesId });

      return NextResponse.json<EventResponse>(
        {
          success: true,
          message: `Deleted ${result.deletedCount} events from the series`,
        },
        { status: 200 }
      );
    } else {
      // Delete a single event
      const event = await Event.findByIdAndDelete(id);

      if (!event) {
        return NextResponse.json<EventResponse>(
          {
            success: false,
            error: 'Event not found',
          },
          { status: 404 }
        );
      }

      return NextResponse.json<EventResponse>(
        {
          success: true,
          message: 'Event deleted successfully',
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json<EventResponse>(
      {
        success: false,
        error: 'Failed to delete event',
      },
      { status: 500 }
    );
  }
}
