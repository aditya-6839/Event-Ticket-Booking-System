import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/user.model.js';
import { Event } from '../models/event.model.js';
import { Booking } from '../models/booking.model.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/event_ticket_booking';

const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

async function seedData(): Promise<void> {
  await connectDB(MONGO_URI);

  const passwordHash = await bcrypt.hash('password123', 10);
  const adminHash = await bcrypt.hash('admin123456', 10);

  const admin = await User.findOneAndUpdate(
    { email: 'admin@example.com' },
    { name: 'Admin', email: 'admin@example.com', passwordHash: adminHash, role: 'admin' },
    { upsert: true, returnDocument: 'after' }
  );

  const alice = await User.findOneAndUpdate(
    { email: 'alice@example.com' },
    { name: 'Alice', email: 'alice@example.com', passwordHash, role: 'user' },
    { upsert: true, returnDocument: 'after' }
  );

  const bob = await User.findOneAndUpdate(
    { email: 'bob@example.com' },
    { name: 'Bob', email: 'bob@example.com', passwordHash, role: 'user' },
    { upsert: true, returnDocument: 'after' }
  );

  const sampleEvents = [
    {
      code: 'ROCK-01',
      name: 'Rock Night Live',
      venue: 'Main Arena, Mumbai',
      category: 'concert' as const,
      dateTime: daysFromNow(10),
      ticketPrice: 1500,
      seatsAvailable: 100,
      createdBy: admin._id,
    },
    {
      code: 'JAZZ-02',
      name: 'Midnight Jazz Festival',
      venue: 'Blue Note Hall, Pune',
      category: 'concert' as const,
      dateTime: daysFromNow(18),
      ticketPrice: 900,
      seatsAvailable: 4,
      createdBy: admin._id,
    },
    {
      code: 'TECH-01',
      name: 'AI & Cloud Summit 2027',
      venue: 'Convention Center, Bengaluru',
      category: 'conference' as const,
      dateTime: daysFromNow(25),
      ticketPrice: 3000,
      seatsAvailable: 200,
      createdBy: admin._id,
    },
    {
      code: 'DEV-02',
      name: 'TypeScript Conf India',
      venue: 'Tech Park Auditorium, Hyderabad',
      category: 'conference' as const,
      dateTime: daysFromNow(35),
      ticketPrice: 2000,
      seatsAvailable: 0,
      createdBy: admin._id,
    },
    {
      code: 'CRIC-01',
      name: 'T20 Championship Final',
      venue: 'National Stadium, Ahmedabad',
      category: 'sports' as const,
      dateTime: daysFromNow(14),
      ticketPrice: 2500,
      seatsAvailable: 150,
      createdBy: admin._id,
    },
    {
      code: 'FOOT-02',
      name: 'City Derby Match',
      venue: 'Metro Stadium, Kolkata',
      category: 'sports' as const,
      dateTime: daysFromNow(22),
      ticketPrice: 800,
      seatsAvailable: 75,
      createdBy: admin._id,
    },
    {
      code: 'THEA-01',
      name: 'Hamlet: Modern Adaptation',
      venue: 'Royal Theatre, Delhi',
      category: 'theatre' as const,
      dateTime: daysFromNow(12),
      ticketPrice: 1200,
      seatsAvailable: 40,
      createdBy: admin._id,
    },
    {
      code: 'PAST-01',
      name: 'Winter Gala (Past)',
      venue: 'Grand Hall, Mumbai',
      category: 'concert' as const,
      dateTime: daysFromNow(-5),
      ticketPrice: 1000,
      seatsAvailable: 20,
      createdBy: admin._id,
    },
  ];

  const events = [];
  for (const evt of sampleEvents) {
    const saved = await Event.findOneAndUpdate(
      { code: evt.code },
      evt,
      { upsert: true, returnDocument: 'after' }
    );
    events.push(saved);
  }

  // Seed sample bookings if none exist for Alice/Bob
  const existingBookings = await Booking.countDocuments();
  if (existingBookings === 0 && events[0] && events[4]) {
    await Booking.create([
      {
        user: alice._id,
        event: events[0]._id,
        tickets: 2,
        totalPrice: events[0].ticketPrice * 2,
        status: 'confirmed',
      },
      {
        user: bob._id,
        event: events[4]._id,
        tickets: 3,
        totalPrice: events[4].ticketPrice * 3,
        status: 'confirmed',
      },
    ]);
  }

  console.log('Seeded 3 users, 8 events, and sample bookings.');
  await disconnectDB();
}

seedData().catch((err) => {
  console.error('Failed to seed data:', err);
  process.exit(1);
});
