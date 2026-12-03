
const { Pool } = require("pg");

const db = new Pool({
  connectionString:
    process.env.DATABASE_URL || process.env.Database_url,
  ssl: {
    rejectUnauthorized: false
  }
});

db.connect((err, client, release) => {
  if (err) {
    console.error("Database gagal terhubung:", err.message);
    return;
  }

  console.log("Database Supabase berhasil terhubung");
  release();
});

module.exports = db;
