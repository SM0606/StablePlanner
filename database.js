//Create security logs table
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");

// Create the database
const db = new sqlite3.Database("./stableplanner-secure.db");

db.serialize(() => {

    // Enable foreign keys
    db.run("PRAGMA foreign_keys = ON");

    // Create users table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'rider'
        )
    `);

    // Create riding sessions table
    db.run(`
        CREATE TABLE IF NOT EXISTS riding_sessions (
            session_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            horse_name TEXT NOT NULL,
            activity TEXT NOT NULL,
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            notes TEXT,
            status TEXT DEFAULT 'Planned',
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
    `);

    // Create security logs table
    db.run(`
        CREATE TABLE IF NOT EXISTS security_logs (
            log_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            event_type TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            details TEXT,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
    `);

});

// Allow other files to use the database
module.exports = db;