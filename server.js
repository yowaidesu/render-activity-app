import express from "express";
import bodyParser from "body-parser";
import pkg from "pg";
const { Pool } = pkg;

const app = express();
app.use(bodyParser.json());
app.use(express.static("public"));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Create table if not exists
await pool.query(`
  CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL
  )
`);

// Upload message
app.post("/upload", async (req, res) => {
  const { content } = req.body;
  await pool.query("INSERT INTO messages (content) VALUES ($1)", [content]);
  res.send("✅ Data stored in cloud!");
});

// Read messages
app.get("/messages", async (req, res) => {
  const result = await pool.query("SELECT * FROM messages");
  res.json(result.rows);
});

app.listen(3000, () => console.log("Server running on port 3000"));
