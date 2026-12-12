import dotenv from 'dotenv';
dotenv.config();
export const env = {
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/event-booking',
    jwtSecret: process.env.JWT_SECRET || 'Akf0hPbwxNITpuJaqrDJ0SqWSXIfahgsKgGt3Rr8Vhm',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    nodeEnv: process.env.NODE_ENV || 'development',
};
//# sourceMappingURL=env.js.map