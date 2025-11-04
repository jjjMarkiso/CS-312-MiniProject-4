import express from "express";
import cors from "cors";
import pkg from "pg";
import bcrypt from "bcrypt";

const { Pool } = pkg;
const app = express();
const port = 8000;

app.use(cors());
app.use(express.json());

// Connect to PostgreSQL
const pool = new Pool({
  connectionString: 'postgres://postgres:Jaymay2002!@localhost:5432/BlogDB',
});

// GET all blogs
app.get("/blogs", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.blog_id, b.title, b.body, b.date_created,
             u.name AS author_name, b.creator_user_id
      FROM blogs b
      JOIN users u ON b.creator_user_id = u.user_id
      ORDER BY b.blog_id DESC;
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

// POST a new blog
app.post("/blogs", async (req, res) => {
  const { title, body, creator_user_id } = req.body;

  if (!title || !body || !creator_user_id) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO blogs (title, body, creator_user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [title, body, creator_user_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error adding blog:", err);
    res.status(500).json({ error: "Database insert error" });
  }
});

// SIGNUP route
app.post("/signup", async (req, res) => {
  const { user_id, password, name } = req.body;

  if (!user_id || !password || !name)
    return res.status(400).json({ error: "All fields required" });

  try {
    // Check if user exists
    const existing = await pool.query("SELECT * FROM users WHERE user_id = $1", [user_id]);
    if (existing.rows.length > 0)
      return res.status(400).json({ error: "User already exists" });

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO users (user_id, password, name) VALUES ($1, $2, $3) RETURNING *",
      [user_id, hashedPassword, name]
    );

    res.status(201).json({ message: "Signup successful", user: result.rows[0] });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// SIGNIN route
app.post("/signin", async (req, res) => {
  const { user_id, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE user_id = $1",
      [user_id]
    );

    if (result.rows.length === 0)
      return res.status(401).json({ error: "Invalid credentials" });

    const user = result.rows[0];

    // Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ error: "Invalid credentials" });

    res.json({ message: "Signin successful", user });
  } catch (err) {
    console.error("Signin error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// DELETE a blog by ID (only creator can delete)
app.delete("/blogs/:id", async (req, res) => {
  const blogId = req.params.id;
  const { creator_user_id } = req.body; // sent from frontend

  try {
    // Check if the post belongs to the user
    const existing = await pool.query(
      "SELECT * FROM blogs WHERE blog_id = $1 AND creator_user_id = $2",
      [blogId, creator_user_id]
    );
    if (existing.rows.length === 0) {
      return res.status(403).json({ error: "Not authorized to delete this post" });
    }

    await pool.query("DELETE FROM blogs WHERE blog_id = $1", [blogId]);
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// UPDATE a blog by ID (only creator can edit)
app.put("/blogs/:id", async (req, res) => {
  const blogId = req.params.id;
  const { title, body, creator_user_id } = req.body;

  try {
    // Confirm that this user owns the post
    const existing = await pool.query(
      "SELECT * FROM blogs WHERE blog_id = $1 AND creator_user_id = $2",
      [blogId, creator_user_id]
    );

    if (existing.rows.length === 0) {
      return res.status(403).json({ error: "Not authorized to edit this post" });
    }

    const result = await pool.query(
      "UPDATE blogs SET title = $1, body = $2 WHERE blog_id = $3 RETURNING *",
      [title, body, blogId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

app.listen(port, () => console.log(`Server running on http://localhost:${port}`));