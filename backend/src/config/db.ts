import mongoose from 'mongoose';
import { logger } from '../utils/logger';

const connectDB = async (): Promise<void> => {
    try {
        const uri = process.env.DATABASE_URL || 'mongodb://localhost:27017/eventhub';
        await mongoose.connect(uri);
        logger.info(`✅ MongoDB connected: ${uri}`);
    } catch (err) {
        logger.error('❌ MongoDB connection error:', err);
        process.exit(1);
    }
};

mongoose.connection.on('disconnected', () => {
    logger.warn('⚠️  MongoDB disconnected');
});

export default connectDB;
