const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();

// 1. SAST Trigger: Hardcoded credential / secret
const AWS_SECRET_KEY = "AKIAIOSFODNN7EXAMPLE/FakeKeyDoNotUse"; 

const db = new sqlite3.Database(':memory:');

// (Setting up a fake user table for the demo)
db.serialize(() => {
    db.run("CREATE TABLE users (id INT, username TEXT, password TEXT)");
    db.run("INSERT INTO users VALUES (1, 'admin', 'super-secret-pass')");
});

// 2. SAST Trigger: SQL Injection (SQLi)
// Vulnerable because it directly concatenates user input into the query string
app.get('/search', (req, res) => {
    const username = req.query.username;
    
    // A SAST tool will trace 'username' from the HTTP request straight into this query
    const query = "SELECT * FROM users WHERE username = '" + username + "'"; 
    
    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).send("Database error");
        } else {
            res.json(rows);
        }
    });
});

app.listen(3000, () => {
    console.log('Vulnerable app listening on port 3000');
});
