import express from 'express';
import * as assignmentController from '../controllers/assignmentController.js';

const router = express.Router();

router.get('/', assignmentController.getAllAssignments);
router.get('/:id', assignmentController.getAssignmentById);
router.post('/', assignmentController.createAssignment);
router.post('/generate-dynamic', assignmentController.generateDynamicExercise);
router.post('/grade', assignmentController.gradeSubmission);

export default router;
