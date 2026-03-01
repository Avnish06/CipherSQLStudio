import mongoose from 'mongoose';
import 'dotenv/config';
import Assignment from './models/Assignment.js';
import UserProgress from './models/UserProgress.js';

async function diagnose() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    try {
        await mongoose.connect(process.env.MONGODB_URI, { family: 4 });
        console.log('Connected to DB');

        const ids = ['69a44147af65ed8bbee12064', '69a44147af65ed8bbee12069'];

        for (const id of ids) {
            console.log(`\n--- Checking ID: ${id} ---`);
            const assignment = await Assignment.findById(id);
            if (assignment) {
                console.log(`Assignment found: ${assignment.title}`);
                const progressCount = await UserProgress.countDocuments({ assignmentId: id });
                console.log(`Progress Count: ${progressCount}`);

                const progressList = await UserProgress.find({ assignmentId: id });
                console.log('Progress records:', progressList.length);
                for (const p of progressList) {
                    console.log(`  - User: ${p.userId}, Completed: ${p.isCompleted}`);
                }

            } else {
                console.log(`Assignment NOT FOUND`);
            }
        }

    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await mongoose.disconnect();
    }
}

diagnose();
