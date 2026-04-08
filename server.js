const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

// --- 1. Middleware Setup ---
app.use(cors()); 
app.use(express.json()); 
app.use(express.static(path.join(__dirname, 'public'))); 

// --- 2. Database Setup ---
const db = new sqlite3.Database('./students.db', (err) => {
    if (err) {
        console.error("Database error:", err.message);
    } else {
        console.log("Connected to the SQLite database.");
        db.run(`CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            roll_number TEXT NOT NULL,
            course TEXT NOT NULL
        )`);
    }
});

// --- 3. API Endpoints ---

// Get all students (Retrieve)
app.get('/api/students', (req, res) => {
    db.all("SELECT * FROM students", [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows); 
    });
});

// Add a new student (Create)
app.post('/api/students', (req, res) => {
    const { name, roll_number, course } = req.body;
    const sql = "INSERT INTO students (name, roll_number, course) VALUES (?, ?, ?)";
    
    db.run(sql, [name, roll_number, course], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: "Student added!", id: this.lastID });
    });
});

// Update a student (Update)
app.put('/api/students/:id', (req, res) => {
    const { name, roll_number, course } = req.body;
    const sql = "UPDATE students SET name = ?, roll_number = ?, course = ? WHERE id = ?";
    
    db.run(sql, [name, roll_number, course, req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: "Student updated successfully!" });
    });
});

// Delete a student (Delete) - NEW
// Delete a student (Delete) - UPDATED
app.delete('/api/students/:id', (req, res) => {
    const sql = "DELETE FROM students WHERE id = ?";
    
    // We wrap req.params.id in brackets [ ] to ensure SQLite handles the data type correctly
    db.run(sql, [req.params.id], function(err) {
        if (err) {
            console.error("Delete Error:", err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: "Student deleted successfully!" });
    });
});

// --- 4. Start the Server ---
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});