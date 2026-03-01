import express from 'express';
import * as sqlController from '../controllers/sqlController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/execute', protect, sqlController.runQuery);
router.post('/explain', protect, sqlController.explainQuery);

export default router;
