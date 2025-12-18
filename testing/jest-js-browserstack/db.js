require('dotenv').config();
const mysql = require('mysql2');

const pool = mysql.createPool({
	host: process.env.DB_HOST,
	user: process.env.DB_USER,
	password: process.env.DB_PASS,
	database: process.env.DB_NAME,
	waitForConnections: true,
	connectionLimit: 10,
	queueLimit: 0
});

const promisedPool = pool.promise();

async function closePool() {
	try {
		await promisedPool.end();
		console.log('Database pool closed.');
	} catch (error) {
		console.error('Error closing the database pool:', error);
	}
}

// Export both the pool and the close function
module.exports = { db: promisedPool, closePool };
