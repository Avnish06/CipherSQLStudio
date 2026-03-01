import mongoose from 'mongoose';

const sampleTableSchema = new mongoose.Schema({
    tableName: { type: String, required: true },
    columns: [{
        columnName: { type: String, required: true },
        dataType: { type: String, required: true }
    }],
    rows: [mongoose.Schema.Types.Mixed]
});

const assignmentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    question: { type: String, required: true },
    sampleTables: [sampleTableSchema],
    expectedOutput: {
        type: { type: String, required: true },
        value: mongoose.Schema.Types.Mixed
    }
}, { timestamps: true });

export default mongoose.model('Assignment', assignmentSchema);
