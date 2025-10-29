import mongoose from 'mongoose';
import Event from '../src/models/Event';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/moose-lodge';

async function seedEvents() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing events
    await Event.deleteMany({});
    console.log('Cleared existing events');

    // Create test events
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const testEvents = [
      {
        title: 'Bingo Night',
        description: 'Join us for our weekly bingo night! Great prizes and fun for all ages.',
        date: today.toISOString().split('T')[0],
        startTime: '18:00',
        endTime: '21:00',
        eventType: 'bingo',
        location: '9901 Bixby Ave, Garden Grove, CA 92841',
      },
      {
        title: 'Lodge Meeting',
        description: 'Monthly lodge business meeting. Members only.',
        date: tomorrow.toISOString().split('T')[0],
        startTime: '19:00',
        endTime: '21:00',
        eventType: 'meeting',
        location: '9901 Bixby Ave, Garden Grove, CA 92841',
      },
      {
        title: 'Community BBQ',
        description: 'Family-friendly BBQ event. All are welcome!',
        date: nextWeek.toISOString().split('T')[0],
        startTime: '12:00',
        endTime: '16:00',
        eventType: 'social',
        location: '9901 Bixby Ave, Garden Grove, CA 92841',
      },
      {
        title: 'Charity Fundraiser',
        description: 'Help us raise funds for local families in need.',
        date: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '17:00',
        endTime: '20:00',
        eventType: 'fundraiser',
        location: '9901 Bixby Ave, Garden Grove, CA 92841',
      },
      {
        title: 'Football Watch Party',
        description: 'Come watch the big game with fellow members!',
        date: new Date(nextWeek.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        startTime: '17:00',
        endTime: '22:00',
        eventType: 'sports',
        location: '9901 Bixby Ave, Garden Grove, CA 92841',
      },
    ];

    const createdEvents = await Event.insertMany(testEvents);
    console.log(`Created ${createdEvents.length} test events`);

    // Display created events
    console.log('\nCreated events:');
    createdEvents.forEach(event => {
      console.log(`- ${event.title} on ${event.date} at ${event.startTime}`);
    });

  } catch (error) {
    console.error('Error seeding events:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

seedEvents();
