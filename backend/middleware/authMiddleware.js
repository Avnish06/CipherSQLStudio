import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            // Log for debugging
            console.log('--- AUTH ATTEMPT ---');
            console.log('Token exists:', !!token);

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('Decoded ID:', decoded.id);

            req.user = await User.findById(decoded.id).select('-password');
            if (!req.user) {
                console.error('User not found in DB for ID:', decoded.id);
                return res.status(401).json({ message: 'User no longer exists' });
            }

            console.log('Auth Success for User:', req.user._id);
            next();
        } catch (error) {
            console.error('Auth Middleware Error:', error.message);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        console.warn('Auth Middleware: No token provided in headers');
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};
