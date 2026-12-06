const mysql = require("mysql2");

const db = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "your password ",
    database: " name of data base ",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error("❌ DB Connection Failed:", err.message);
    } else {
        console.log("✅ Database Connected");
        connection.release();
    }
});

module.exports = db;
