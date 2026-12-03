require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth");
const fasilitasRoutes = require("./routes/fasilitas");
const pengaduanRoutes = require("./routes/pengaduan");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Folder upload
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// API
app.use("/api/auth", authRoutes);
app.use("/api/fasilitas", fasilitasRoutes);
app.use("/api/pengaduan", pengaduanRoutes);

// Frontend
app.use(
  express.static(path.join(__dirname, "frontend"))
);

// Halaman utama
app.get("/", (req, res) => {
  res.sendFile(
    path.join(__dirname, "frontend", "index.html")
  );
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server berjalan di http://0.0.0.0:${PORT}`);
});