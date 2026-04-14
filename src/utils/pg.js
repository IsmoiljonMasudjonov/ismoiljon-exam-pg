import { Pool } from "pg";

const pool = new Pool({
    user: process.env.PG_USER,
    host: process.env.PG_HOST,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DBNAME,
    port: process.env.PG_PORT,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000
});

let client;

export async function query(sql, ...params){
    try {
        client = await pool.connect();
        const result = await client.query(sql, params);
        return result.rows;
    } catch (error) {
        console.error( error );
    } finally {
        client.release();
    }
}
