import UserProgress from '../models/UserProgress.js';
import mongoose from 'mongoose';

export const getUserProgress = async (req, res) => {
    let attempts = 0;
    const maxAttempts = 2;

    const executeFetch = async () => {
        try {
            console.log('--- FETCHING PROGRESS (Attempt', attempts + 1, ') ---');
            if (!req.user) {
                console.warn('Progress Controller: No req.user found');
                return res.status(401).json({ message: 'User not found in request' });
            }

            const { assignmentId } = req.params;
            console.log('User ID:', req.user._id);
            console.log('Assignment ID:', assignmentId);

            if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
                console.error('Invalid ObjectID format for Assignment:', assignmentId);
                return res.status(400).json({ message: 'Invalid assignment ID format' });
            }

            const progress = await UserProgress.findOne({
                userId: req.user._id,
                assignmentId: assignmentId
            });

            console.log('Progress found:', !!progress);
            res.json(progress || {});
        } catch (error) {
            if (attempts < maxAttempts - 1 && (error.message.includes('timeout') || error.message.includes('connection'))) {
                attempts++;
                console.warn(`Retrying progress fetch due to: ${error.message}`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                return executeFetch();
            }
            console.error('--- PROGRESS FETCH FINAL ERROR (500) ---');
            console.error('User:', req.user ? req.user._id : 'No User');
            console.error('Params:', req.params);
            console.error('Error Message:', error.message);
            console.error('Stack Trace:', error.stack);
            res.status(500).json({ message: 'Internal server error fetching progress', error: error.message });
        }
    };

    await executeFetch();
};
