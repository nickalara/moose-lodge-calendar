import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GET, POST } from '@/app/api/events/route';
import { NextRequest } from 'next/server';

// Mock dependencies
vi.mock('@/lib/mongodb', () => ({
  default: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
}));

vi.mock('@/models/Event', () => {
  const mockModel = {
    find: vi.fn(),
    create: vi.fn(),
    insertMany: vi.fn(),
  };
  return {
    default: mockModel,
    EventSchema: {
      safeParse: vi.fn(),
    },
  };
});

vi.mock('@/lib/events', () => ({
  generateWeeklyEvents: vi.fn(),
  generateCustomEvents: vi.fn(),
  generateSeriesId: vi.fn(() => 'series_test123'),
  formatEventResponse: vi.fn((event) => event),
}));

import connectDB from '@/lib/mongodb';
import { auth } from '@/lib/auth';
import Event, { EventSchema } from '@/models/Event';
import { generateWeeklyEvents, generateCustomEvents } from '@/lib/events';

describe('GET /api/events', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return all events when no query parameters provided', async () => {
    const mockEvents = [
      {
        _id: '1',
        title: 'Event 1',
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
        eventType: 'general',
      },
      {
        _id: '2',
        title: 'Event 2',
        date: '2025-01-16',
        startTime: '14:00',
        endTime: '15:00',
        eventType: 'bingo',
      },
    ];

    const mockFind = vi.fn().mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockEvents),
      }),
    });
    (Event.find as any) = mockFind;

    const request = new NextRequest('http://localhost:3000/api/events');
    const response = await GET(request);
    const data = await response.json();

    expect(connectDB).toHaveBeenCalled();
    expect(mockFind).toHaveBeenCalledWith({});
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.events).toEqual(mockEvents);
  });

  it('should filter events by date range', async () => {
    const mockEvents = [
      {
        _id: '1',
        title: 'Event 1',
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
        eventType: 'general',
      },
    ];

    const mockFind = vi.fn().mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockEvents),
      }),
    });
    (Event.find as any) = mockFind;

    const request = new NextRequest(
      'http://localhost:3000/api/events?start=2025-01-01&end=2025-01-31'
    );
    const response = await GET(request);
    const data = await response.json();

    expect(mockFind).toHaveBeenCalledWith({
      date: {
        $gte: '2025-01-01',
        $lte: '2025-01-31',
      },
    });
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.events).toEqual(mockEvents);
  });

  it('should handle database errors gracefully', async () => {
    const mockFind = vi.fn().mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockRejectedValue(new Error('Database error')),
      }),
    });
    (Event.find as any) = mockFind;

    const request = new NextRequest('http://localhost:3000/api/events');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Failed to fetch events');
  });

  it('should sort events by date and startTime', async () => {
    const mockEvents = [];
    const mockSort = vi.fn().mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockEvents),
    });
    const mockFind = vi.fn().mockReturnValue({
      sort: mockSort,
    });
    (Event.find as any) = mockFind;

    const request = new NextRequest('http://localhost:3000/api/events');
    await GET(request);

    expect(mockSort).toHaveBeenCalledWith({ date: 1, startTime: 1 });
  });
});

describe('POST /api/events', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should reject request without authentication', async () => {
    (auth as any).mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/events', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Test Event',
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
        eventType: 'general',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Unauthorized');
  });

  it('should reject request without admin role', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Test User', role: 'user' },
    });

    const request = new NextRequest('http://localhost:3000/api/events', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Test Event',
        date: '2025-01-15',
        startTime: '10:00',
        endTime: '11:00',
        eventType: 'general',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Unauthorized');
  });

  it('should create single event with valid data and admin auth', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const eventData = {
      title: 'Test Event',
      date: '2025-12-31',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'general',
    };

    (EventSchema.safeParse as any).mockReturnValue({
      success: true,
      data: eventData,
    });

    const createdEvent = { ...eventData, _id: '123', toObject: () => ({ ...eventData, _id: '123' }) };
    (Event.create as any).mockResolvedValue(createdEvent);

    const request = new NextRequest('http://localhost:3000/api/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(connectDB).toHaveBeenCalled();
    expect(EventSchema.safeParse).toHaveBeenCalledWith(eventData);
    expect(Event.create).toHaveBeenCalledWith(eventData);
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.event).toBeDefined();
    expect(data.message).toBe('Event created successfully');
  });

  it('should reject invalid event data', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const invalidData = {
      title: '',
      date: '2025-01-15',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'general',
    };

    (EventSchema.safeParse as any).mockReturnValue({
      success: false,
      error: {
        issues: [{ message: 'Title is required' }],
      },
    });

    const request = new NextRequest('http://localhost:3000/api/events', {
      method: 'POST',
      body: JSON.stringify(invalidData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Validation failed');
    expect(data.message).toContain('Title is required');
  });

  it('should create weekly recurring events', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const eventData = {
      title: 'Weekly Meeting',
      date: '2025-01-13',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'meeting',
      recurrence: {
        enabled: true,
        type: 'weekly',
        daysOfWeek: [1],
        until: '2025-02-03',
      },
    };

    (EventSchema.safeParse as any).mockReturnValue({
      success: true,
      data: eventData,
    });

    const generatedEvents = [
      { ...eventData, date: '2025-01-13', seriesId: 'series_test123' },
      { ...eventData, date: '2025-01-20', seriesId: 'series_test123' },
      { ...eventData, date: '2025-01-27', seriesId: 'series_test123' },
    ];

    (generateWeeklyEvents as any).mockReturnValue(generatedEvents);
    (Event.insertMany as any).mockResolvedValue(
      generatedEvents.map((e) => ({ ...e, toObject: () => e }))
    );

    const request = new NextRequest('http://localhost:3000/api/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(generateWeeklyEvents).toHaveBeenCalled();
    expect(Event.insertMany).toHaveBeenCalledWith(generatedEvents);
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.events).toHaveLength(3);
    expect(data.message).toContain('3 recurring events');
  });

  it('should create custom recurring events', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const eventData = {
      title: 'Custom Event',
      date: '2025-01-13',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'general',
      recurrence: {
        enabled: true,
        type: 'custom',
        daysOfWeek: [1, 3, 5],
        until: '2025-01-24',
      },
    };

    (EventSchema.safeParse as any).mockReturnValue({
      success: true,
      data: eventData,
    });

    const generatedEvents = [
      { ...eventData, date: '2025-01-13', seriesId: 'series_test123' },
      { ...eventData, date: '2025-01-15', seriesId: 'series_test123' },
      { ...eventData, date: '2025-01-17', seriesId: 'series_test123' },
    ];

    (generateCustomEvents as any).mockReturnValue(generatedEvents);
    (Event.insertMany as any).mockResolvedValue(
      generatedEvents.map((e) => ({ ...e, toObject: () => e }))
    );

    const request = new NextRequest('http://localhost:3000/api/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(generateCustomEvents).toHaveBeenCalled();
    expect(Event.insertMany).toHaveBeenCalledWith(generatedEvents);
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.events).toHaveLength(3);
  });

  it('should handle database errors during creation', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const eventData = {
      title: 'Test Event',
      date: '2025-12-31',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'general',
    };

    (EventSchema.safeParse as any).mockReturnValue({
      success: true,
      data: eventData,
    });

    (Event.create as any).mockRejectedValue(new Error('Database error'));

    const request = new NextRequest('http://localhost:3000/api/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Failed to create event');
  });
});
