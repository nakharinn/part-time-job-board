const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database.sqlite");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      phone TEXT,
      role TEXT DEFAULT 'user',
      status TEXT DEFAULT 'active'
    )
  `);

  db.run(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    company_name TEXT,
    description TEXT,
    location TEXT,
    salary TEXT,
    logo TEXT,
    cover_image TEXT,
    status TEXT DEFAULT 'open',
    user_id INTEGER,
    created_at TEXT
  )
`);

  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER,
      user_id INTEGER,
      resume TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT
    )
  `);
});

module.exports = db;
