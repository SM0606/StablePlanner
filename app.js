const express = require("express");
const app = express();
const db = require("./database.js");
const port = 3000;

//Home pages
app.get("/", (req, res) => {
  res.send("Welcome to the Home Page!");
});

//Start the website
app.listen(port, "127.0.0.1", () => {
  console.log(`Server is running on http://127.0.0.1:${port}`);
});