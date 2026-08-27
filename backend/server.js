const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// Connect to database
db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:");
    console.error(err.message);
    return;
  }

  console.log("✅ Connected to MySQL database");
});

// Test API
app.get("/api", (req, res) => {
  res.json({
    message: "Student Management API is running"
  });
});

// Get all students
app.get("/api/students", (req, res) => {
  const sql = "SELECT * FROM students ORDER BY id DESC";

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Database error"
      });
    }

    res.json(results);
  });
});

// Get one student
app.get("/api/students/:id", (req, res) => {
  const { id } = req.params;

  const sql = "SELECT * FROM students WHERE id = ?";

  db.query(sql, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database error"
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json(results[0]);
  });
});

// Add student
app.post("/api/students", (req, res) => {
  const { name, email, course } = req.body;

  if (!name || !email || !course) {
    return res.status(400).json({
      message: "Name, email and course are required"
    });
  }

  const sql = `
    INSERT INTO students (name, email, course)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [name, email, course], (err, result) => {
    if (err) {
      console.error(err);

      return res.status(500).json({
        message: "Failed to add student"
      });
    }

    res.status(201).json({
      message: "Student added successfully",
      student: {
        id: result.insertId,
        name,
        email,
        course
      }
    });
  });
});

// Update student
app.put("/api/students/:id", (req, res) => {
  const { id } = req.params;
  const { name, email, course } = req.body;

  if (!name || !email || !course) {
    return res.status(400).json({
      message: "Name, email and course are required"
    });
  }

  const sql = `
    UPDATE students
    SET name = ?, email = ?, course = ?
    WHERE id = ?
  `;

  db.query(sql, [name, email, course, id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to update student"
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      message: "Student updated successfully"
    });
  });
});

// Delete student
app.delete("/api/students/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM students WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to delete student"
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      message: "Student deleted successfully"
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});