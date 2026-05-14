import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pkg;

// databsee connection
const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "Devboard",
    password: "Glorious2000_",
    port: 5432,
});


pool.connect();


pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Connected to PostgreSQL');
    release(); // return the client back to the pool
  }
});
export default pool;