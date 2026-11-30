const express = require("express");
const app = express();
const db = require("./database.js");
const port = 3000;
const session = require("express-session");
const crypto = require("node:crypto");

// Set up EJS and CSS
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));
// Set up user sessions
app.use(session({
    secret: crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false
}));

// Registration page
app.get("/register", (req, res) => {
    res.render("register");
});

// Register a new user
app.post("/register", (req, res) => {

    const { username, email, password } = req.body;

    // Check that all fields are filled in
    if (!username || !email || !password) {
        return res.send("Please fill in all fields.");
    }

    // Save the user to the database
    const sql = `
        INSERT INTO users (username, email, password)
        VALUES (?, ?, ?)
    `;

    db.run(sql, [username, email, password], function (err) {

        if (err) {
            return res.send("Unable to create account.");
        }

        res.send("Account created successfully!");

    });
});

//Home pages
app.get("/", (req, res) => {
  res.send("Welcome to the Home Page!");
});

// Login page
app.get("/login", (req, res) => {
    res.render("login");
});
// Check login details
app.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql = `
        SELECT * FROM users
        WHERE email = ? AND password = ?
    `;

    db.get(sql, [email, password], (err, user) => {

        if (err) {
            return res.send("Something went wrong.");
        }

        if (!user) {
            return res.send("Invalid email or password.");
        }

        // Remember the logged-in user
req.session.user = {
    user_id: user.user_id,
    username: user.username,
    role: user.role
};

res.redirect("/dashboard");

    });
});

// Rider dashboard
app.get("/dashboard", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const user_id = req.session.user.user_id;
    const search = req.query.search || "";

    // Search the user's riding sessions
    const sql = `SELECT * FROM riding_sessions
        WHERE user_id = ?
        AND (horse_name LIKE ? OR activity LIKE ?)`;

    db.all(sql, [user_id, `%${search}%`, `%${search}%`], (err, sessions) => {

        if (err) {
            return res.send("Unable to load riding sessions.");
        }

        res.render("dashboard", {
            username: req.session.user.username,
            sessions: sessions,
            search: search
        });
    });
});

// Log the user out
app.post("/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            return res.send("Unable to log out.");
        }

        res.clearCookie("connect.sid");
        res.redirect("/login");

    });
});

// Add riding session page
app.get("/sessions/add", (req, res) => {

    // Check if the user is logged in
    if (!req.session.user) {
        return res.redirect("/login");
    }

    res.render("addSession");
});

// Save a new riding session
app.post("/sessions/add", (req, res) => {

    // Check if the user is logged in
    if (!req.session.user) {
        return res.redirect("/login");
    }

    const { horse_name, activity, date, time, notes } = req.body;
    const user_id = req.session.user.user_id;

    // Check required fields
    if (!horse_name || !activity || !date || !time) {
        return res.send("Please fill in all required fields.");
    }

    // Save the session to the database
    const sql = `INSERT INTO riding_sessions
        (user_id, horse_name, activity, date, time, notes)
        VALUES (?, ?, ?, ?, ?, ?)`;

    db.run(sql, [user_id, horse_name, activity, date, time, notes], function(err) {

        if (err) {
            return res.send("Unable to save riding session.");
        }

        res.redirect("/dashboard");
    });
});

// Delete a riding session
app.post("/sessions/delete/:id", (req, res) => {

    // Check if the user is logged in
    if (!req.session.user) {
        return res.redirect("/login");
    }

    const session_id = req.params.id;
    const user_id = req.session.user.user_id;

    // Delete the user's riding session
    const sql = "DELETE FROM riding_sessions WHERE session_id = ? AND user_id = ?";

    db.run(sql, [session_id, user_id], function(err) {

        if (err) {
            return res.send("Unable to delete riding session.");
        }

        if (this.changes === 0) {
            return res.status(404).send("Riding session not found.");
        }

        res.redirect("/dashboard");
    });
});

// Open the edit riding session page
app.get("/sessions/edit/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const session_id = req.params.id;
    const user_id = req.session.user.user_id;

    const sql = "SELECT * FROM riding_sessions WHERE session_id = ? AND user_id = ?";

    db.get(sql, [session_id, user_id], (err, session) => {

        if (err) {
            return res.send("Unable to load riding session.");
        }

        if (!session) {
            return res.status(404).send("Riding session not found.");
        }

        res.render("editSession", { session: session });
    });
});
// Update a riding session
app.post("/sessions/edit/:id", (req, res) => {

    // Check if the user is logged in
    if (!req.session.user) {
        return res.redirect("/login");
    }

    const session_id = req.params.id;
    const user_id = req.session.user.user_id;
    const { horse_name, activity, date, time, notes } = req.body;

    // Check required fields
    if (!horse_name || !activity || !date || !time) {
        return res.send("Please fill in all required fields.");
    }

    // Update the riding session
    const sql = `UPDATE riding_sessions
        SET horse_name = ?, activity = ?, date = ?, time = ?, notes = ?
        WHERE session_id = ? AND user_id = ?`;

    db.run(sql, [horse_name, activity, date, time, notes, session_id, user_id], function(err) {

        if (err) {
            return res.send("Unable to update riding session.");
        }

        if (this.changes === 0) {
            return res.status(404).send("Riding session not found.");
        }

        res.redirect("/dashboard");
    });
});

// Mark a riding session as completed
app.post("/sessions/complete/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const session_id = req.params.id;
    const user_id = req.session.user.user_id;

    const sql = `UPDATE riding_sessions
        SET status = 'Completed'
        WHERE session_id = ? AND user_id = ?`;

    db.run(sql, [session_id, user_id], function(err) {

        if (err) {
            return res.send("Unable to complete riding session.");
        }

        if (this.changes === 0) {
            return res.status(404).send("Riding session not found.");
        }

        res.redirect("/dashboard");
    });
});

//Start the website
app.listen(port, "127.0.0.1", () => {
  console.log(`Server is running on http://127.0.0.1:${port}`);
});