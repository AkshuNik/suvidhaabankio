// const { Pool } = require('pg');
// require('dotenv').config();

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
// });

// module.exports = pool;

const { Pool } = require('pg');
const { parse } = require('pg-connection-string');
require('dotenv').config();

// Debug log
console.log('DATABASE_URL:', process.env.DATABASE_URL);

// ✅ Safety check
if (!process.env.DATABASE_URL) {
  throw new Error('❌ DATABASE_URL is not defined in .env file');
}

const config = parse(process.env.DATABASE_URL);

// Optional debug logs
console.log('DB config:', config);
console.log('Password type:', typeof config.password);  // should be 'string'

const pool = new Pool({
  user: config.user,
  host: config.host,
  database: config.database,
  password: config.password,
  port: config.port,
  ssl: false, // set to true for production with SSL
});

module.exports = pool;


