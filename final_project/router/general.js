const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(200).json({
    message: "User successfully registered. Now you can login"
  });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  // Return every book currently available in the book store.
  return res.status(200).json(books);
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  // ISBN values are the keys in booksdb.js.
  const book = books[req.params.isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.status(200).json(book);
 });
  
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  // Match author names without case sensitivity.
  const requestedAuthor = req.params.author.toLowerCase();
  const matchingBooks = Object.fromEntries(
    Object.entries(books).filter(([, book]) =>
      book.author.toLowerCase() === requestedAuthor
    )
  );
  return res.status(200).json(matchingBooks);
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  // Search titles without case sensitivity; partial title matches are supported.
  const requestedTitle = req.params.title.toLowerCase();
  const matchingBooks = Object.fromEntries(
    Object.entries(books).filter(([, book]) =>
      book.title.toLowerCase().includes(requestedTitle)
    )
  );
  return res.status(200).json(matchingBooks);
});

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
  // Return the current reviews for the requested book.
  const book = books[req.params.isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
