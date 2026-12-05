const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Axios async/await client for the book endpoints defined in this application.
// Set PORT when running the server on a non-default port.
const API_BASE_URL = process.env.API_BASE_URL || `http://127.0.0.1:${process.env.PORT || 5000}`;

const fetchWithAxios = (pathBuilder) => async (req, res) => {
  try {
    const response = await axios.get(`${API_BASE_URL}${pathBuilder(req)}`);
    return res.status(response.status).json(response.data);
  } catch (error) {
    const status = error.response ? error.response.status : 502;
    const data = error.response
      ? error.response.data
      : { message: "Unable to retrieve book data from the API.", detail: error.message };
    return res.status(status).json(data);
  }
};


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


// Axios + async/await endpoints (Tasks 10–13).
// These endpoints call the standard book routes above using Axios and return the API data.
public_users.get("/books", fetchWithAxios(() => "/"));
public_users.get("/books/isbn/:isbn", fetchWithAxios(
  req => `/isbn/${encodeURIComponent(req.params.isbn)}`
));
public_users.get("/books/author/:author", fetchWithAxios(
  req => `/author/${encodeURIComponent(req.params.author)}`
));
public_users.get("/books/title/:title", fetchWithAxios(
  req => `/title/${encodeURIComponent(req.params.title)}`
));

module.exports.general = public_users;
