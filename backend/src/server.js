import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
async function startServer() {
    try {
        await connectDB(env.mongoUri);
        app.listen(env.port, () => {
            console.log(`Server running on port ${env.port}`);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=server.js.map