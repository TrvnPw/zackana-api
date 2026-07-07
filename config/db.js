const mysql = require('mysql2');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'db_zackana_store',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Gunakan .promise() di sini saat export!
module.exports = pool.promise();