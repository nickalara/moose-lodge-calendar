export interface Event {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  location?: string;
  eventType: 'general' | 'bingo' | 'meeting' | 'social' | 'fundraiser' | 'sports' | 'other';
  isPublic?: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  recurrence?: any;
  seriesId?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  extendedProps: {
    description: string;
    location?: string;
    eventType: string;
    startTime: string;
    endTime: string;
  };
}
