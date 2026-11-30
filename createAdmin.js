const db = require("./database");

// Create a test administrator account
const sql = `INSERT INTO users (username, email, password, role)
             VALUES (?, ?, ?, ?)`;

db.run(sql, ["Admin", "admin@example.com", "AdminTest123!", "admin"], function(err) {

    if (err) {
        console.log("Unable to create administrator.");
    } else {
        console.log("Administrator created successfully!");
    }

    db.close();
});