import mongoose from 'mongoose';
import app from '../src/app.js';
import { env } from '../src/config/env.js';

let isConnected = false;

async function ensureDbConnection() {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }
  await mongoose.connect(env.mongoUri);
  isConnected = true;
}

export default async function handler(req: Parameters<typeof app>[0], res: Parameters<typeof app>[1]) {
  await ensureDbConnection();
  return app(req, res);
}
