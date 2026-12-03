const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { nama, email, password } = req.body;

    if (!nama || !email || !password) {
      return res.status(400).json({ message: "Semua data harus diisi" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (nama, email, password, role) VALUES ($1, $2, $3, 'mahasiswa')",
      [nama, email, hashedPassword],
      (err) => {
        if (err) {
          console.error("Register error:", err.message);
          return res.status(400).json({ message: "Email sudah digunakan" });
        }

        res.json({ message: "Registrasi berhasil" });
      }
    );
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = $1",
    [email],
    async (err, result) => {
      if (err) {
        console.error("Login database error:", err.message);
        return res.status(500).json({ message: "Database error" });
      }

      if (!result.rows.length) {
        return res.status(401).json({
          message: "Email atau password salah"
        });
      }

      const user = result.rows[0];

      const valid = await bcrypt.compare(password, user.password);

      if (!valid) {
        return res.status(401).json({
          message: "Email atau password salah"
        });
      }

      const token = jwt.sign(
        {
          id_user: user.id_user,
          role: user.role
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d"
        }
      );

      res.json({
        message: "Login berhasil",
        token,
        user: {
          id_user: user.id_user,
          nama: user.nama,
          email: user.email,
          role: user.role
        }
      });
    }
  );
});

module.exports = router;