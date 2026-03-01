import mongoose from 'mongoose';
import 'dotenv/config';
import User from './models/User.js';

async function listUsers() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    try {
        await mongoose.connect(process.env.MONGODB_URI, { family: 4 });
        console.log('Connected to DB');

        const users = await User.find({});
        console.log(`Found ${users.length} users:`);

        users.forEach(u => {
            console.log(`- ID: ${u._id}, Email: ${u.email}, Name: ${u.name}`);
        });

    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await mongoose.disconnect();
    }
}

listUsers();
