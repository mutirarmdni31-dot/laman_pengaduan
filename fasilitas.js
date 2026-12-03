const express = require("express");
const db = require("../config/database");

const router = express.Router();

router.get("/", (req, res) => {
  db.query(
    "SELECT * FROM fasilitas ORDER BY id_fasilitas DESC",
    (err, result) => {
      if (err) {
        console.error("Gagal mengambil fasilitas:", err.message);
        return res.status(500).json({
          message: "Gagal mengambil fasilitas"
        });
      }

      res.json(result.rows);
    }
  );
});

router.get("/:kode_qr", (req, res) => {
  db.query(
    "SELECT * FROM fasilitas WHERE kode_qr = $1",
    [req.params.kode_qr],
    (err, result) => {
      if (err) {
        console.error("Database error:", err.message);
        return res.status(500).json({
          message: "Database error"
        });
      }

      if (!result.rows.length) {
        return res.status(404).json({
          message: "Fasilitas tidak ditemukan"
        });
      }

      res.json(result.rows[0]);
    }
  );
});

module.exports = router;