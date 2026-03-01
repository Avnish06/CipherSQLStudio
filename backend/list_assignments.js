import mongoose from 'mongoose';
import 'dotenv/config';
import Assignment from './models/Assignment.js';

async function listAssignments() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    try {
        await mongoose.connect(process.env.MONGODB_URI, { family: 4 });
        console.log('Connected to DB');

        const assignments = await Assignment.find({});
        console.log(`Found ${assignments.length} assignments:`);

        assignments.forEach(a => {
            console.log(`- ID: ${a._id}, Title: ${a.title}`);
        });

    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await mongoose.disconnect();
    }
}

listAssignments();
