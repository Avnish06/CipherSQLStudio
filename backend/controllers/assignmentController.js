import Assignment from '../models/Assignment.js';
import { generateExercise, scoreQuery } from '../services/llmService.js';

export const getAllAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({}, { sampleTables: 0 }); // Exclude sample data for list view
        res.json(assignments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAssignmentById = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
        res.json(assignment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin only (for seeding)
export const createAssignment = async (req, res) => {
    try {
        const assignment = new Assignment(req.body);
        const newAssignment = await assignment.save();
        res.status(201).json(newAssignment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const generateDynamicExercise = async (req, res) => {
    const { difficulty, topic, assignmentId } = req.body;

    try {
        let schema = [];
        if (assignmentId) {
            const assignment = await Assignment.findById(assignmentId);
            if (assignment) {
                schema = assignment.sampleTables.map(t => ({
                    name: t.tableName,
                    columns: t.columns.map(c => `${c.columnName} (${c.dataType})`)
                }));
            }
        }

        const exercise = await generateExercise(difficulty, topic, schema);
        res.json(exercise);
    } catch (error) {
        res.status(500).json({ message: 'Error generating dynamic exercise' });
    }
};

export const gradeSubmission = async (req, res) => {
    const { assignmentId, sql, result } = req.body;

    try {
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

        const schema = assignment.sampleTables.map(t => ({
            name: t.tableName,
            columns: t.columns.map(c => `${c.columnName} (${c.dataType})`)
        }));

        const grading = await scoreQuery(sql, assignment.expectedOutput.query, result, schema);
        res.json({ grading });
    } catch (error) {
        res.status(500).json({ message: 'Error grading submission' });
    }
};
