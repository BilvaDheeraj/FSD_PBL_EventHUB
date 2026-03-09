import mongoose from 'mongoose';
import Event from './models/Event';
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(__dirname, '../.env') });

async function run() {
    await mongoose.connect(process.env.MONGODB_URI as string);
    const events = await Event.find().lean();
    console.log("ALL EVENTS:", JSON.stringify(events, null, 2));
    process.exit(0);
}

run().catch(console.error);
