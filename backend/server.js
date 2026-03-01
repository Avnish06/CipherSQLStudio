import 'dotenv/config';
import express from 'express';
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import sqlRoutes from './routes/sqlRoutes.js';
import hintRoutes from './routes/hintRoutes.js';
import progressRoutes from './routes/progressRoutes.js';

const app = express();

const startServer = async () => {
    try {
        console.log("Initializing database connections...");
        // Connect to MongoDB
        await connectDB();

        // Middleware
        app.use(helmet());
        app.use(cors());
        app.use(express.json());
        app.use(morgan('dev'));

        // Routes
        app.use('/api/auth', authRoutes);
        app.use('/api/assignments', assignmentRoutes);
        app.use('/api/sql', sqlRoutes);
        app.use('/api/hints', hintRoutes);
        app.use('/api/progress', progressRoutes);

        // Error handling middleware
        app.use((err, req, res, next) => {
            console.error(err.stack);
            res.status(500).json({ message: 'Something went wrong!', error: err.message });
        });

        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("⛔ CRITICAL STARTUP ERROR:", error);
        process.exit(1);
    }
};

startServer();
