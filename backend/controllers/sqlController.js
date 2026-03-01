import Assignment from '../models/Assignment.js';
import UserProgress from '../models/UserProgress.js';
import { executeQuery, setupSandbox } from '../services/sqlEngine.js';
import { analyzeError, explainQuery as explainQueryAI } from '../services/llmService.js';

export const runQuery = async (req, res) => {
    const { assignmentId, sql } = req.body;
    const sessionId = req.headers['x-session-id'] || 'default';
    const schemaName = `workspace_${sessionId}`;

    try {
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

        // Setup sandbox if not exists (In production, consider a cache or checking if schema exists)
        await setupSandbox(schemaName, assignment.sampleTables);

        // Execute query
        const result = await executeQuery(schemaName, sql);

        // Check if result matches expected output (optional but good for UX)
        const isCorrect = JSON.stringify(result.rows) === JSON.stringify(assignment.expectedOutput.value);

        // Save progress if authenticated
        if (req.user) {
            await UserProgress.findOneAndUpdate(
                { userId: req.user._id, assignmentId },
                {
                    $set: { sqlQuery: sql, isCompleted: isCorrect, lastAttempt: new Date() },
                    $inc: { attemptCount: 1 }
                },
                { upsert: true, new: true }
            );
        }

        res.json({
            ...result,
            isCorrect,
            message: isCorrect ? 'Great job! Your query returned the correct result.' : 'Query executed successfully.'
        });
    } catch (error) {
        console.error('SQL Execution Error:', error);

        let aiAnalysis = null;
        try {
            const assignment = await Assignment.findById(assignmentId);
            if (assignment) {
                const schema = assignment.sampleTables.map(t => ({
                    name: t.tableName,
                    columns: t.columns.map(c => `${c.columnName} (${c.dataType})`)
                }));
                aiAnalysis = await analyzeError(error.message, sql, schema);
            }
        } catch (aiErr) {
            console.error('AI Analysis Error:', aiErr);
        }

        res.status(400).json({
            message: 'SQL Error',
            error: error.message,
            aiAnalysis: aiAnalysis || "I'm unable to analyze this specific error right now."
        });
    }
};

export const explainQuery = async (req, res) => {
    const { assignmentId, sql } = req.body;

    try {
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

        const schema = assignment.sampleTables.map(t => ({
            name: t.tableName,
            columns: t.columns.map(c => `${c.columnName} (${c.dataType})`)
        }));

        const explanation = await explainQueryAI(sql, schema);
        res.json({ explanation });
    } catch (error) {
        res.status(500).json({ message: 'Error explaining query' });
    }
};
