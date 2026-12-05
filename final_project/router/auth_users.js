const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
  // A username is valid when it has not already been registered.
  return users.some(user => user.username === username);
};

const authenticatedUser = (username, password) => {
  // Check that the supplied username and password match a registered user.
  return users.some(
    user => user.username === username && user.password === password
  );
};

//only registered users can login
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  // Create a signed token for the authenticated user.
  const accessToken = jwt.sign({ username }, "book-review-secret", {
    expiresIn: "1h"
  });

  const user = users.find(item => item.username === username);
  user.accessToken = accessToken;

  return res.status(200).json({
    message: "User successfully logged in",
    accessToken
  });
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  //Write your code here
  return res.status(300).json({message: "Yet to be implemented"});
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
