const mysql = require("mysql2");
require("dotenv").config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "",
    database: process.env.DB_NAME || "barbearia",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000
});

// Teste de conexão
pool.getConnection((err, conn) => {
    if (err) {
        console.error("❌ Erro MySQL:", err.code);
        return;
    }
    console.log("✅ MySQL conectado com pool");
    conn.release();
});

module.exports = pool.promise();