import { GoogleGenerativeAI } from "@google/generative-ai";
import 'dotenv/config';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// Using gemini-flash-latest as it appeared in the available models list
const MODEL_NAME = "gemini-flash-latest";

export const generateHint = async (question, schema, currentQuery, error) => {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    const prompt = `
    You are a professional SQL instructor for "SQL Studio".
    Challenge Question: "${question}"
    Relevant Schema: ${JSON.stringify(schema)}
    Student's Current Query: "${currentQuery || 'None'}"
    Previous Error (if any): "${error || 'None'}"

    Instructions:
    - Provide a concise, highly relevant hint specific to THIS question.
    - Mention specific column names or tables from the schema if they help.
    - DO NOT give the full SQL query.
    - Explain the logic (e.g., "You might need a GROUP BY" or "Check your WHERE clause logic").
    - Be encouraging but professional.
  `;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (err) {
        console.error('LLM Error:', err);
        return "Check your table names and join conditions! Ensure you're selecting the right columns.";
    }
};

export const explainQuery = async (query, schema) => {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const prompt = `
    Explain the following SQL query in simple terms for a student:
    Query: "${query}"
    Database Schema: ${JSON.stringify(schema)}

    Provide a step-by-step breakdown of what the query is doing.
    `;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (err) {
        console.error('LLM explainQuery Error:', err);
        return "This query selects data based on your specific criteria. Try running it to see the results!";
    }
};

export const analyzeError = async (error, query, schema) => {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const prompt = `
    A student's SQL query failed. Analyze the error and provide a helpful, human-readable explanation and suggestion.
    Error: "${error}"
    Query: "${query}"
    Database Schema: ${JSON.stringify(schema)}

    Focus on explaining WHY it failed and how to fix it without giving the full solution away immediately.
    `;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (err) {
        console.error('LLM analyzeError Error:', err);
        return "There's a syntax error in your query. Check your keywords and punctuation.";
    }
};

export const generateExercise = async (difficulty, topic, schema) => {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const prompt = `
    Generate a SQL exercise for a student.
    Difficulty: ${difficulty} (Beginner, Intermediate, Advanced)
    Topic: ${topic || 'General SQL'}
    Database Schema: ${JSON.stringify(schema)}

    IMPORTANT: Return ONLY a raw JSON object. NO markdown formatting, NO backticks.
    {
        "question": "The exercise description",
        "hint": "A starting hint",
        "optimalQuery": "A sample correct SQL query"
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        // Robust JSON extraction
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        return {
            question: text,
            hint: "Try starting with a basic SELECT statement.",
            optimalQuery: "SELECT * FROM table;"
        };
    } catch (err) {
        console.error('LLM generateExercise Error:', err);
        return {
            question: "Find all records in the main table.",
            hint: "Use SELECT *",
            optimalQuery: "SELECT * FROM employees;"
        };
    }
};

export const scoreQuery = async (query, optimalQuery, result, schema) => {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const prompt = `
    Grade a student's SQL submission.
    Student Query: "${query}"
    Optimal Query: "${optimalQuery}"
    Execution Result: ${JSON.stringify(result)}
    Database Schema: ${JSON.stringify(schema)}

    Provide a score out of 100 and brief feedback on:
    1. Correctness
    2. Efficiency
    3. Readability
    `;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (err) {
        console.error('LLM scoreQuery Error:', err);
        return "Your query looks good! Keep practicing to improve your skills.";
    }
};
