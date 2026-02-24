import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("olda.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS school_info (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT,
    principal_name TEXT,
    principal_id TEXT,
    is_plt INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    nipd TEXT,
    gender TEXT,
    nisn TEXT,
    pob TEXT,
    dob TEXT,
    nik TEXT,
    religion TEXT,
    address TEXT,
    rombel TEXT,
    rt TEXT,
    rw TEXT,
    dusun TEXT,
    desa TEXT,
    kecamatan TEXT,
    prev_school TEXT,
    father_job TEXT,
    mother_job TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rombels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  INSERT OR IGNORE INTO school_info (id, name, principal_name, principal_id) 
  VALUES (1, 'SD Negeri 001 Gunung Sari', 'Hj. Seri Tuti Andayani, S.Pd.SD', 'NIP 196507071994062001');

  try {
    db.exec("ALTER TABLE school_info ADD COLUMN is_plt INTEGER DEFAULT 0");
  } catch (e) {
    // Column already exists
  }
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/school", (req, res) => {
    const info = db.prepare("SELECT * FROM school_info WHERE id = 1").get();
    res.json(info);
  });

  app.post("/api/school", (req, res) => {
    const { name, principal_name, principal_id, is_plt } = req.body;
    db.prepare("UPDATE school_info SET name = ?, principal_name = ?, principal_id = ?, is_plt = ? WHERE id = 1")
      .run(name, principal_name, principal_id, is_plt ? 1 : 0);
    res.json({ success: true });
  });

  app.get("/api/rombels", (req, res) => {
    const rombels = db.prepare("SELECT * FROM rombels ORDER BY name ASC").all();
    res.json(rombels);
  });

  app.post("/api/rombels", (req, res) => {
    const { name } = req.body;
    try {
      const info = db.prepare("INSERT INTO rombels (name) VALUES (?)").run(name);
      res.json({ id: info.lastInsertRowid });
    } catch (err) {
      res.status(400).json({ error: "Rombel already exists" });
    }
  });

  app.put("/api/rombels/:id", (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    db.prepare("UPDATE rombels SET name = ? WHERE id = ?").run(name, id);
    res.json({ success: true });
  });

  app.delete("/api/rombels/:id", (req, res) => {
    db.prepare("DELETE FROM rombels WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/students", (req, res) => {
    const students = db.prepare("SELECT * FROM students ORDER BY name ASC").all();
    res.json(students);
  });

  app.post("/api/students", (req, res) => {
    const student = req.body;
    const info = db.prepare(`
      INSERT INTO students (name, nipd, gender, nisn, pob, dob, nik, religion, address, rombel, rt, rw, dusun, desa, kecamatan, prev_school, father_job, mother_job)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      student.name, student.nipd, student.gender, student.nisn, student.pob, student.dob, 
      student.nik, student.religion, student.address, student.rombel, student.rt, student.rw,
      student.dusun, student.desa, student.kecamatan, student.prev_school, student.father_job, student.mother_job
    );
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/students/:id", (req, res) => {
    const { id } = req.params;
    const student = req.body;
    db.prepare(`
      UPDATE students SET 
        name = ?, nipd = ?, gender = ?, nisn = ?, pob = ?, dob = ?, nik = ?, 
        religion = ?, address = ?, rombel = ?, rt = ?, rw = ?, dusun = ?, 
        desa = ?, kecamatan = ?, prev_school = ?, father_job = ?, mother_job = ?
      WHERE id = ?
    `).run(
      student.name, student.nipd, student.gender, student.nisn, student.pob, student.dob, 
      student.nik, student.religion, student.address, student.rombel, student.rt, student.rw,
      student.dusun, student.desa, student.kecamatan, student.prev_school, student.father_job, student.mother_job,
      id
    );
    res.json({ success: true });
  });

  app.delete("/api/students/:id", (req, res) => {
    db.prepare("DELETE FROM students WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/students", (req, res) => {
    db.prepare("DELETE FROM students").run();
    res.json({ success: true });
  });

  app.post("/api/students/import", (req, res) => {
    const students = req.body;
    const insert = db.prepare(`
      INSERT INTO students (name, nipd, gender, nisn, pob, dob, nik, religion, address, rombel, rt, rw, dusun, desa, kecamatan, prev_school, father_job, mother_job)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((data) => {
      for (const s of data) {
        insert.run(
          s.name, s.nipd, s.gender, s.nisn, s.pob, s.dob, 
          s.nik, s.religion, s.address, s.rombel, s.rt, s.rw,
          s.dusun, s.desa, s.kecamatan, s.prev_school, s.father_job, s.mother_job
        );
      }
    });

    insertMany(students);
    res.json({ success: true, count: students.length });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve("dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
