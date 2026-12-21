const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const mul = require("multer");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const foodDir = path.join(__dirname, "..", "frontend_Project", "delivar", "public", "Food");
fs.mkdirSync(foodDir, { recursive: true });
app.use("/Food", express.static(foodDir));

const upload = mul({
  storage: mul.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    file.mimetype === "image/png"
      ? cb(null, true)
      : cb(new Error("Only PNG files are allowed"));
  },
});

const db = new sqlite3.Database(path.join(__dirname, "foodList.db"));
const db2 = new sqlite3.Database(path.join(__dirname, "Admin.db"));

db.serialize(() => {
  db.run(`
            CREATE TABLE IF NOT EXISTS foodList (
                fid INTEGER PRIMARY KEY AUTOINCREMENT,
                FoodName TEXT NOT NULL,
                FoodPrice TEXT NOT NULL,
                FoodImg TEXT
                )
        `);
});

db2.serialize(() => {
  db2.run(`
            CREATE TABLE IF NOT EXISTS Admin (
            AdminID INTEGER PRIMARY KEY AUTOINCREMENT,
            AdminName TEXT NOT NULL,
            Role TEXT NOT NULL
            )
            `);
});

app.get("/", (req, res) => {
  res.send(" Food Delivery API is running. Try /foodList");
});
app.get("/foodList", (req, res) => {
  db.all("SELECT * FROM foodList", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/foodList", (req, res) => {
  const FoodName = String(req.body.FoodName || "").trim();
  const FoodPrice = String(req.body.FoodPrice || "").trim();
  const FoodImg = typeof req.body.FoodImg === "string" ? req.body.FoodImg.trim() : "";

  if (!FoodName || !FoodPrice) {
    return res.status(400).json({ error: "FoodName and FoodPrice are required" });
  }

  db.run(
    "INSERT OR IGNORE INTO foodList (FoodName, FoodPrice, FoodImg) VALUES (?, ?, ?)",
    [FoodName, FoodPrice, FoodImg],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0)
        return res.status(409).json({ error: "Food item already exists" });
      res.status(201).json({ fid: this.lastID, FoodName, FoodPrice, FoodImg });
    },
  );
});
app.post("/uploadFood", (req, res) => {
  upload.single("FoodImg")(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: "No File Received" });
    const safename = String(req.body.name || "").replace(/[^a-z0-9_-]/gi, "_");
    const filename = `${Date.now()}_${safename || "food"}.png`;
    fs.writeFile(path.join(foodDir, filename), req.file.buffer, (writeErr) => {
      if (writeErr) return res.status(500).json({ error: writeErr.message });
      res.status(201).json({ path: `/Food/${filename}` });
    });
  });
});

app.delete("/foodList/:fid", (req, res) => {
  const { fid } = req.params;
  db.run("delete from foodList where fid = ?", [fid], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0)
      return res.status(404).json({ error: "This Food Id does not existe" });
    res.status(200).json({ message: "This Food Id deleted successfully" });
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server is running!`);
  console.log(`Local:   http://localhost:${port}`);
  console.log(`Network: http://26.207.30.249:${port}`);
});
