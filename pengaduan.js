const express = require("express");
const multer = require("multer");
const db = require("../config/database");
const auth = require("../middleware/auth");
const { createClient } = require("@supabase/supabase-js");

const router = express.Router();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Upload foto menggunakan memory
const upload = multer({
  storage: multer.memoryStorage()
});


// ==========================================
// KIRIM PENGADUAN
// ==========================================

router.post("/", auth, upload.single("foto"), async (req, res) => {
  try {
    const id_fasilitas = req.body.id_fasilitas;
    const judul = req.body.judul;
    const deskripsi = req.body.deskripsi;

    if (!id_fasilitas || !judul || !deskripsi) {
      return res.status(400).json({
        message: "Data pengaduan belum lengkap"
      });
    }

    let foto = null;


    // ======================================
    // UPLOAD FOTO KE SUPABASE STORAGE
    // ======================================

    if (req.file) {
      const ext = req.file.originalname
        .split(".")
        .pop()
        .toLowerCase();

      const namaFile =
        Date.now() +
        "-" +
        Math.round(Math.random() * 1000000000) +
        "." +
        ext;

      const hasilUpload = await supabase.storage
        .from("pengaduan-foto")
        .upload(
          namaFile,
          req.file.buffer,
          {
            contentType: req.file.mimetype,
            upsert: false
          }
        );

      if (hasilUpload.error) {
        console.error(
          "Gagal upload foto:",
          hasilUpload.error.message
        );

        return res.status(500).json({
          message: "Gagal mengupload foto"
        });
      }

      const hasilUrl = supabase.storage
        .from("pengaduan-foto")
        .getPublicUrl(namaFile);

      foto = hasilUrl.data.publicUrl;
    }


    // ======================================
    // SIMPAN KE DATABASE
    // ======================================

    const query = `
      INSERT INTO pengaduan
      (id_user, id_fasilitas, judul, deskripsi, foto)
      VALUES ($1, $2, $3, $4, $5)
    `;

    db.query(
      query,
      [
        req.user.id_user,
        id_fasilitas,
        judul,
        deskripsi,
        foto
      ],
      (err) => {
        if (err) {
          console.error(
            "Gagal menyimpan pengaduan:",
            err.message
          );

          return res.status(500).json({
            message: "Gagal menyimpan pengaduan"
          });
        }

        res.json({
          message: "Pengaduan berhasil dikirim"
        });
      }
    );

  } catch (error) {
    console.error(
      "Error pengaduan:",
      error.message
    );

    res.status(500).json({
      message: "Terjadi kesalahan server"
    });
  }
});


// ==========================================
// RIWAYAT PENGADUAN MAHASISWA
// ==========================================

router.get("/saya", auth, (req, res) => {

  const query = `
    SELECT p.*, f.nama_fasilitas, f.lokasi
    FROM pengaduan p
    JOIN fasilitas f
    ON p.id_fasilitas = f.id_fasilitas
    WHERE p.id_user = $1
    ORDER BY p.tanggal_pengaduan DESC
  `;

  db.query(
    query,
    [req.user.id_user],
    (err, result) => {

      if (err) {
        console.error(
          "Gagal mengambil riwayat:",
          err.message
        );

        return res.status(500).json({
          message: "Gagal mengambil riwayat"
        });
      }

      res.json(result.rows);
    }
  );
});


// ==========================================
// DATA PENGADUAN ADMIN
// ==========================================

router.get("/admin", auth, (req, res) => {

  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Akses admin diperlukan"
    });
  }

  const query = `
    SELECT p.*, u.nama, u.email,
           f.nama_fasilitas, f.lokasi
    FROM pengaduan p
    JOIN users u
    ON p.id_user = u.id_user
    JOIN fasilitas f
    ON p.id_fasilitas = f.id_fasilitas
    ORDER BY p.tanggal_pengaduan DESC
  `;

  db.query(
    query,
    (err, result) => {

      if (err) {
        console.error(
          "Gagal mengambil data:",
          err.message
        );

        return res.status(500).json({
          message: "Gagal mengambil data"
        });
      }

      res.json(result.rows);
    }
  );
});


// ==========================================
// UBAH STATUS PENGADUAN
// ==========================================

router.put("/:id/status", auth, (req, res) => {

  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Akses admin diperlukan"
    });
  }

  const status = req.body.status;

  const allowed = [
    "menunggu",
    "diproses",
    "selesai",
    "ditolak"
  ];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: "Status tidak valid"
    });
  }

  const query = `
    UPDATE pengaduan
    SET status = $1
    WHERE id_pengaduan = $2
  `;

  db.query(
    query,
    [
      status,
      req.params.id
    ],
    (err) => {

      if (err) {
        console.error(
          "Gagal mengubah status:",
          err.message
        );

        return res.status(500).json({
          message: "Gagal mengubah status"
        });
      }

      res.json({
        message: "Status berhasil diperbarui"
      });
    }
  );
});


module.exports = router;