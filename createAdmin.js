const db = require("./database");
const bcrypt = require("bcrypt");

// Create a test administrator account
async function createAdmin() {

    try {

        const password = process.env.ADMIN_PASSWORD;

        if (!password) {
            console.log("Administrator password is required.");
            db.close();
            return;
        }

        // Hash the administrator password
        const hashedPassword = await bcrypt.hash(password, 12);

        const sql = `
            INSERT INTO users (username, email, password, role)
            VALUES (?, ?, ?, ?)
        `;

        db.run(sql, ["Admin", "admin@example.com", hashedPassword, "admin"], function(err) {

            if (err) {
                console.log("Unable to create administrator.");
            } else {
                console.log("Administrator created successfully!");
            }

            db.close();
        });

    } catch (err) {
        console.log("Unable to create administrator.");
        db.close();
    }
}

createAdmin();

