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

// Add or update a review for a book. The JWT middleware sets req.user.
regd_users.put("/auth/review/:isbn", (req, res) => {
  const { isbn } = req.params;
  const { review } = req.body;
  const username = req.user && req.user.username;

  if (!username) {
    return res.status(401).json({ message: "Authentication required." });
  }

  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  if (typeof review !== "string" || review.trim() === "") {
    return res.status(400).json({ message: "A non-empty review is required." });
  }

  const isUpdate = Object.prototype.hasOwnProperty.call(book.reviews, username);
  book.reviews[username] = review.trim();

  return res.status(200).json({
    message: isUpdate ? "Review successfully updated" : "Review successfully added",
    reviews: book.reviews
  });
});

// Delete only the authenticated user's review for the selected book.
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const { isbn } = req.params;
  const username = req.user && req.user.username;

  if (!username) {
    return res.status(401).json({ message: "Authentication required." });
  }

  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  if (!Object.prototype.hasOwnProperty.call(book.reviews, username)) {
    return res.status(404).json({ message: "Review not found for this user." });
  }

  delete book.reviews[username];
  return res.status(200).json({
    message: "Review successfully deleted",
    reviews: book.reviews
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
