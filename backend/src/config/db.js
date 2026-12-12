import mongoose from 'mongoose';
export async function connectDB(uri) {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
}
export async function disconnectDB() {
    await mongoose.disconnect();
}
//# sourceMappingURL=db.js.map