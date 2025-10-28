import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET, PUT, DELETE } from '@/app/api/events/[id]/route';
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
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  };
  return {
    default: mockModel,
    EventSchema: {
      safeParse: vi.fn(),
      partial: vi.fn(() => ({
        safeParse: vi.fn(),
      })),
    },
  };
});

vi.mock('@/lib/events', () => ({
  formatEventResponse: vi.fn((event) => event),
}));

import { auth } from '@/lib/auth';
import Event, { EventSchema } from '@/models/Event';

describe('GET /api/events/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return event by ID', async () => {
    const mockEvent = {
      _id: '507f1f77bcf86cd799439011',
      title: 'Test Event',
      date: '2025-01-15',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'general',
    };

    (Event.findById as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockEvent),
    });

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011');
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await GET(request, { params });
    const data = await response.json();

    expect(Event.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.event).toEqual(mockEvent);
  });

  it('should return 404 when event not found', async () => {
    (Event.findById as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011');
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await GET(request, { params });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Event not found');
  });

  it('should handle database errors', async () => {
    (Event.findById as any).mockReturnValue({
      lean: vi.fn().mockRejectedValue(new Error('Database error')),
    });

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011');
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await GET(request, { params });
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Failed to fetch event');
  });
});

describe('PUT /api/events/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should reject request without authentication', async () => {
    (auth as any).mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'PUT',
      body: JSON.stringify({ title: 'Updated Event' }),
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await PUT(request, { params });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Unauthorized');
  });

  it('should reject request without admin role', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Test User', role: 'user' },
    });

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'PUT',
      body: JSON.stringify({ title: 'Updated Event' }),
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await PUT(request, { params });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
  });

  it('should update single event with valid data and admin auth', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const updateData = { title: 'Updated Event' };
    const mockPartial = {
      safeParse: vi.fn().mockReturnValue({
        success: true,
        data: updateData,
      }),
    };
    (EventSchema.partial as any).mockReturnValue(mockPartial);

    const updatedEvent = {
      _id: '507f1f77bcf86cd799439011',
      title: 'Updated Event',
      date: '2025-01-15',
      startTime: '10:00',
      endTime: '11:00',
      eventType: 'general',
    };

    (Event.findByIdAndUpdate as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(updatedEvent),
    });

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await PUT(request, { params });
    const data = await response.json();

    expect(Event.findByIdAndUpdate).toHaveBeenCalledWith(
      '507f1f77bcf86cd799439011',
      updateData,
      { new: true, runValidators: true }
    );
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.event).toEqual(updatedEvent);
    expect(data.message).toBe('Event updated successfully');
  });

  it('should update entire series when updateSeries is true', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const updateData = { title: 'Updated Series' };
    const mockPartial = {
      safeParse: vi.fn().mockReturnValue({
        success: true,
        data: updateData,
      }),
    };
    (EventSchema.partial as any).mockReturnValue(mockPartial);

    const originalEvent = {
      _id: '507f1f77bcf86cd799439011',
      seriesId: 'series_123',
      title: 'Original Event',
    };

    (Event.findById as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(originalEvent),
    });

    (Event.updateMany as any).mockResolvedValue({
      modifiedCount: 5,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/events/507f1f77bcf86cd799439011?updateSeries=true',
      {
        method: 'PUT',
        body: JSON.stringify(updateData),
      }
    );
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await PUT(request, { params });
    const data = await response.json();

    expect(Event.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    expect(Event.updateMany).toHaveBeenCalledWith(
      { seriesId: 'series_123' },
      { $set: updateData },
      { runValidators: true }
    );
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.message).toContain('5 events');
  });

  it('should return 404 when updating non-existent event', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const mockPartial = {
      safeParse: vi.fn().mockReturnValue({
        success: true,
        data: { title: 'Updated' },
      }),
    };
    (EventSchema.partial as any).mockReturnValue(mockPartial);

    (Event.findByIdAndUpdate as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'PUT',
      body: JSON.stringify({ title: 'Updated' }),
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await PUT(request, { params });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Event not found');
  });

  it('should reject invalid update data', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const mockPartial = {
      safeParse: vi.fn().mockReturnValue({
        success: false,
        error: {
          issues: [{ message: 'Invalid data' }],
        },
      }),
    };
    (EventSchema.partial as any).mockReturnValue(mockPartial);

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'PUT',
      body: JSON.stringify({ startTime: 'invalid' }),
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await PUT(request, { params });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Validation failed');
  });

  it('should return 400 when trying to update series but event has no seriesId', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const mockPartial = {
      safeParse: vi.fn().mockReturnValue({
        success: true,
        data: { title: 'Updated' },
      }),
    };
    (EventSchema.partial as any).mockReturnValue(mockPartial);

    const originalEvent = {
      _id: '507f1f77bcf86cd799439011',
      title: 'Original Event',
      // No seriesId
    };

    (Event.findById as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(originalEvent),
    });

    const request = new NextRequest(
      'http://localhost:3000/api/events/507f1f77bcf86cd799439011?updateSeries=true',
      {
        method: 'PUT',
        body: JSON.stringify({ title: 'Updated' }),
      }
    );
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await PUT(request, { params });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('not part of a series');
  });
});

describe('DELETE /api/events/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should reject request without authentication', async () => {
    (auth as any).mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'DELETE',
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await DELETE(request, { params });
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Unauthorized');
  });

  it('should delete single event with admin auth', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const deletedEvent = {
      _id: '507f1f77bcf86cd799439011',
      title: 'Deleted Event',
    };

    (Event.findByIdAndDelete as any).mockResolvedValue(deletedEvent);

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'DELETE',
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await DELETE(request, { params });
    const data = await response.json();

    expect(Event.findByIdAndDelete).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.message).toBe('Event deleted successfully');
  });

  it('should return 404 when deleting non-existent event', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    (Event.findByIdAndDelete as any).mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'DELETE',
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await DELETE(request, { params });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Event not found');
  });

  it('should delete entire series when deleteSeries is true', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const event = {
      _id: '507f1f77bcf86cd799439011',
      seriesId: 'series_123',
      title: 'Event',
    };

    (Event.findById as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(event),
    });

    (Event.deleteMany as any).mockResolvedValue({
      deletedCount: 5,
    });

    const request = new NextRequest(
      'http://localhost:3000/api/events/507f1f77bcf86cd799439011?deleteSeries=true',
      {
        method: 'DELETE',
      }
    );
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await DELETE(request, { params });
    const data = await response.json();

    expect(Event.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    expect(Event.deleteMany).toHaveBeenCalledWith({ seriesId: 'series_123' });
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.message).toContain('5 events');
  });

  it('should return 400 when trying to delete series but event has no seriesId', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    const event = {
      _id: '507f1f77bcf86cd799439011',
      title: 'Event',
      // No seriesId
    };

    (Event.findById as any).mockReturnValue({
      lean: vi.fn().mockResolvedValue(event),
    });

    const request = new NextRequest(
      'http://localhost:3000/api/events/507f1f77bcf86cd799439011?deleteSeries=true',
      {
        method: 'DELETE',
      }
    );
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await DELETE(request, { params });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('not part of a series');
  });

  it('should handle database errors', async () => {
    (auth as any).mockResolvedValue({
      user: { id: '1', name: 'Admin', role: 'admin' },
    });

    (Event.findByIdAndDelete as any).mockRejectedValue(new Error('Database error'));

    const request = new NextRequest('http://localhost:3000/api/events/507f1f77bcf86cd799439011', {
      method: 'DELETE',
    });
    const params = Promise.resolve({ id: '507f1f77bcf86cd799439011' });
    const response = await DELETE(request, { params });
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Failed to delete event');
  });
});
