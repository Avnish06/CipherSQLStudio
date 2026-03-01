import pool from '../config/pg.js';
import format from 'pg-format';

export const executeQuery = async (schema, query) => {
    const client = await pool.connect();
    try {
        // Set search path to isolated schema
        await client.query(format('SET search_path TO %I', schema));

        // Execute user query
        const result = await client.query(query);
        return {
            rows: result.rows,
            fields: result.fields.map(f => f.name),
            rowCount: result.rowCount
        };
    } finally {
        client.release();
    }
};

export const setupSandbox = async (schema, tables) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Create isolated schema
        await client.query(format('DROP SCHEMA IF EXISTS %I CASCADE', schema));
        await client.query(format('CREATE SCHEMA %I', schema));
        await client.query(format('SET search_path TO %I', schema));

        // Create tables and insert data
        for (const table of tables) {
            const colDefs = table.columns.map(c => `${format.ident(c.columnName)} ${c.dataType}`).join(', ');
            await client.query(`CREATE TABLE ${format.ident(table.tableName)} (${colDefs})`);

            if (table.rows && table.rows.length > 0) {
                const columns = table.columns.map(c => c.columnName);
                const values = table.rows.map(row => columns.map(c => row[c]));
                const insertQuery = format(`INSERT INTO ${format.ident(table.tableName)} (%I) VALUES %L`, columns, values);
                await client.query(insertQuery);
            }
        }

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export const cleanupSandbox = async (schema) => {
    await pool.query(format('DROP SCHEMA IF EXISTS %I CASCADE', schema));
};
