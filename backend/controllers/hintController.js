import { generateHint } from '../services/llmService.js';
import Assignment from '../models/Assignment.js';

export const getHint = async (req, res) => {
    const { assignmentId, currentQuery, lastError } = req.body;

    try {
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

        const hint = await generateHint(
            assignment.question,
            assignment.sampleTables.map(t => ({
                name: t.tableName,
                columns: t.columns.map(c => `${c.columnName} (${c.dataType})`)
            })),
            currentQuery,
            lastError
        );

        res.json({ hint });
    } catch (error) {
        res.status(500).json({ message: 'Error generating hint' });
    }
};
