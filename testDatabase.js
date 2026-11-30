const db = require("./database");

// Show all database tables
db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log(rows);
    }

    db.close();
});