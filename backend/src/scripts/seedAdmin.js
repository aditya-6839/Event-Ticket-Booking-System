import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/user.model.js';
async function seedAdmin() {
    const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'admin123456';
    const name = process.env.ADMIN_NAME || 'Admin';
    await connectDB(env.mongoUri);
    const existing = await User.findOne({ email });
    if (existing) {
        console.log(`Admin user already exists: ${email}`);
    }
    else {
        const passwordHash = await bcrypt.hash(password, 10);
        await User.create({
            name,
            email,
            passwordHash,
            role: 'admin',
        });
        console.log(`Admin user created: ${email}`);
    }
    await disconnectDB();
}
seedAdmin().catch((err) => {
    console.error('Failed to seed admin:', err);
    process.exit(1);
});
//# sourceMappingURL=seedAdmin.js.map