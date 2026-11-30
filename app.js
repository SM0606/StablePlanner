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

    // Check if the user is logged in
    if (!req.session.user) {
        return res.redirect("/login");
    }

    const user_id = req.session.user.user_id;

    // Get the user's riding sessions
    const sql = "SELECT * FROM riding_sessions WHERE user_id = ?";

    db.all(sql, [user_id], (err, sessions) => {

        if (err) {
            return res.send("Unable to load riding sessions.");
        }

        res.render("dashboard", {
            username: req.session.user.username,
            sessions: sessions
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

//Start the website
app.listen(port, "127.0.0.1", () => {
  console.log(`Server is running on http://127.0.0.1:${port}`);
});