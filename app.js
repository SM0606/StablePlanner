const express = require("express");
const app = express();
const db = require("./database.js");
const port = 3000;

// Set up EJS and CSS
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));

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

//Start the website
app.listen(port, "127.0.0.1", () => {
  console.log(`Server is running on http://127.0.0.1:${port}`);
});