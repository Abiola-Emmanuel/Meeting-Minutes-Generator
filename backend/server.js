import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2';
import bcrypt from 'bcrypt'

const app = express();
app.use(cors());
app.use(express.json())

dotenv.config();

const PORT = 5000;

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'emmandb',
  database: 'task_manager'
})

db.connect((err) => {
  if (err) {
    console.error('Databse connection failed: ', err);
    return;
  }
  console.log('Connected to MySql database 😊');

})

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // insert user into DB

  const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
  db.query(sql, [name, email, password], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    return res.status(201).json({ message: 'User registered successfully!' });
  })
})

// LOGIN ROUTE

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  // Debug: log the body so we know what frontend sends
  console.log("Login attempt:", req.body);

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    (err, results) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Database query failed" });
      }

      if (results.length === 0) {
        return res.status(400).json({ error: "User not found. Please register first." });
      }

      const user = results[0];

      if (user.password !== password) {
        return res.status(400).json({ error: "Wrong password, please try again." });
      }

      res.json({
        message: "Login successful 🎉",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });

      console.log(email + " " + 'logged in successfully');
    }
  );
});

// MEETINGS ROUTE

app.post('/api/meetings', (req, res) => {
  const { user_id, title, scheduled_at } = req.body;

  if (!user_id || !title) {
    return res.status(400).json({ error: 'user_id and title are required' });
  }

  function formatDate(scheduled_at) {
    if (!scheduled_at) return null;
    return scheduled_at.replace('T', " ") + ':00'
  }

  const sql = `INSERT INTO meetings (user_id, title, scheduled_at)
  VALUES(?, ?, ?)`;

  const scheduledVal = formatDate(scheduled_at)


  db.query(sql, [user_id, title, scheduledVal], (err, result) => {
    if (err) {
      console.error('Create meeting DB error: ', err);
      return res.status(500).json({ error: 'Database error creating meeting' })
    }

    return res.status(201).json({
      message: 'Meeting created',
      meetingId: result.insertId
    })
  })
})

// Get Meeting By ID

app.get('/api/meetings/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'SELECT * FROM meetings WHERE id = ? ';

  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error("Get meeting DB error:", err);
      return res.status(500).json({ error: "Database error fetching meeting" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    return res.json(results[0]);
  })
})

// Save notes for a meeting

app.post('/api/meetings/:id/notes', (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;

  console.log('Saving note');


  if (!notes) {
    return res.status(400).json({ error: "Notes cannot be empty" });
  }

  const sql = "INSERT INTO meeting_notes (meeting_id, notes) VALUES (?, ?) ON DUPLICATE KEY UPDATE notes = VALUES(notes), updated_at= CURRENT_TIMESTAMP";

  db.query(sql, [id, notes], (err, results) => {
    if (err) {
      console.error("Save notes DB error:", err);
      return res.status(500).json({ error: "Database error saving notes" });
    }

    res.json({ message: "Notes saved successfully" });
  })

  console.log('Saved note');

})

// Fetch notes for a meeting
app.get('/api/meetings/:id/notes', (req, res) => {
  const { id } = req.params;

  const sql = "SELECT notes FROM meeting_notes WHERE meeting_id = ?";

  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error("Fetch notes DB error:", err);
      return res.status(500).json({ error: "Database error fetching notes" });
    }

    if (results.length === 0) {
      return res.json({ notes: "" }); // No notes yet
    }

    res.json({ notes: results[0].notes });
  });
});

// Get all meetings for a user

app.get('/api/meetings', (req, res) => {
  const { user_id } = req.query

  if (!user_id) {
    return res.status(400).json({ error: "user_id is required" });
  }

  const sql = 'SELECT * FROM meetings WHERE user_id = ? ORDER BY scheduled_at DESC';

  db.query(sql, [user_id], (err, results) => {
    if (err) {
      console.error("Get all meetings DB error:", err);
      return res.status(500).json({ error: "Database error fetching meetings" });
    }
    return res.json(results);
  });

})

// Get all meetings for a specific user
app.get("/api/meetings/user/:user_id", (req, res) => {
  const { user_id } = req.params;

  console.log("Fetching meetings for user_id:", user_id);

  const sql = "SELECT * FROM meetings WHERE user_id = ? ORDER BY created_at DESC";

  db.query(sql, [user_id], (err, results) => {
    if (err) {
      console.error("Error fetching meetings:", err);
      return res.status(500).json({ error: "Failed to fetch meetings" });
    }

    console.log("Meetings fetched:", results);
    res.json(results);
  });
});





app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
})