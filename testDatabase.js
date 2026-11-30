const db = require("./database");
// Check saved users
db.all("SELECT user_id, username, email, role FROM users", (err, rows) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log(rows);
    }
});
// Show all database tables
db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log(rows);
    }

    db.close();
});