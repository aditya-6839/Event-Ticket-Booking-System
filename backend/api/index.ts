import 'dotenv/config';
import mongoose from 'mongoose';
import app from '../src/app.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/event_ticket_booking';

let isConnected = false;

async function ensureDbConnection() {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }
  await mongoose.connect(MONGO_URI);
  isConnected = true;
}

export default async function handler(req: Parameters<typeof app>[0], res: Parameters<typeof app>[1]) {
  await ensureDbConnection();
  return app(req, res);
}
