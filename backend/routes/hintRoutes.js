import express from 'express';
import * as hintController from '../controllers/hintController.js';

const router = express.Router();

router.post('/', hintController.getHint);

export default router;
