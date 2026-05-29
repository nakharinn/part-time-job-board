const express = require("express");
const db = require("../config/db");
const auth = require("../middleware/auth");
const multer = require("multer");
const path = require("path");

const router = express.Router();

// ================= STORAGE =================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === "logo") {
      cb(null, "src/uploads/logos/");
    } else if (file.fieldname === "cover_image") {
      cb(null, "src/uploads/covers/");
    } else {
      cb(null, "src/uploads/");
    }
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ================= PUBLIC JOBS =================
router.get("/", (req, res) => {
  const { search, location, salary } = req.query;

  let userId = null;
  const authHeader = req.headers.authorization;

  if (authHeader) {
    try {
      const token = authHeader.split(" ")[1];
      const jwt = require("jsonwebtoken");
      const decoded = jwt.verify(token, "SECRETKEY");
      userId = decoded.id;
    } catch (err) {
      userId = null;
    }
  }

  let query = `
    SELECT * FROM jobs
    WHERE status = 'open'
  `;

  let params = [];

  if (userId) {
    query += ` AND user_id != ?`;
    params.push(userId);
  }

  if (search && search.trim() !== "") {
    query += ` AND (title LIKE ? OR company_name LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json(rows);
  });
});

// ================= CREATE JOB =================
router.post(
  "/",
  auth,
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "cover_image", maxCount: 1 },
  ]),
  (req, res) => {
    if (req.user.status === "suspended") {
      return res.status(403).json({
        message: "บัญชีของคุณถูกระงับ ไม่สามารถสร้างโพสต์ได้",
      });
    }

    const { title, description, location, salary, company_name } = req.body;
    const logo = req.files?.logo ? req.files.logo[0].filename : null;
    const cover = req.files?.cover_image
      ? req.files.cover_image[0].filename
      : null;

    db.run(
      `
    INSERT INTO jobs
    (title, company_name, description, location, salary, logo, cover_image, status, user_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?, datetime('now'))
  `,
      [
        title,
        company_name,
        description,
        location,
        salary,
        logo,
        cover,
        req.user.id,
      ],
      function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "สร้างประกาศสำเร็จ" });
      },
    );
  },
);

// ================= MY JOBS =================
router.get("/my", auth, (req, res) => {
  db.all(
    `
    SELECT j.*, 
    COUNT(a.id) as applicant_count
    FROM jobs j
    LEFT JOIN applications a ON j.id = a.job_id
    WHERE j.user_id = ?
    GROUP BY j.id
    ORDER BY j.id ASC
  `,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json(rows);
    },
  );
});

// ================= UPDATE JOB =================
router.put(
  "/:id",
  auth,
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "cover_image", maxCount: 1 },
  ]),
  (req, res) => {
    const jobId = req.params.id;

    db.get(`SELECT * FROM jobs WHERE id = ?`, [jobId], (err, job) => {
      if (!job) return res.status(404).json({ message: "ไม่พบงาน" });
      if (Number(job.user_id) !== Number(req.user.id)) {
        return res.status(403).json({ message: "ไม่มีสิทธิ์" });
      }

      const { title, company_name, description, location, salary } = req.body;

      const logo = req.files?.logo ? req.files.logo[0].filename : job.logo;

      const cover = req.files?.cover_image
        ? req.files.cover_image[0].filename
        : job.cover_image;

      db.run(
        `
      UPDATE jobs SET
        title = ?,
        company_name = ?,
        description = ?,
        location = ?,
        salary = ?,
        logo = ?,
        cover_image = ?
      WHERE id = ?
    `,
        [
          title,
          company_name,
          description,
          location,
          salary,
          logo,
          cover,
          jobId,
        ],
        function (err) {
          if (err) return res.status(400).json({ error: err.message });

          res.json({ message: "อัปเดตงานสำเร็จ" });
        },
      );
    });
  },
);

// ================= UPDATE JOB STATUS =================
router.put("/:id/status", auth, (req, res) => {
  const jobId = req.params.id;
  const { status } = req.body;

  db.get(`SELECT * FROM jobs WHERE id = ?`, [jobId], (err, job) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!job) return res.status(404).json({ message: "ไม่พบงาน" });

    // เช็คว่าเป็นเจ้าของโพสต์
    if (Number(job.user_id) !== Number(req.user.id)) {
      return res.status(403).json({ message: "ไม่มีสิทธิ์" });
    }

    // เช็คค่า status ให้ถูกต้อง
    if (!["open", "closed"].includes(status)) {
      return res.status(400).json({ message: "สถานะไม่ถูกต้อง" });
    }

    db.run(
      `UPDATE jobs SET status = ? WHERE id = ?`,
      [status, jobId],
      function (err) {
        if (err) return res.status(400).json({ error: err.message });

        res.json({ message: "อัปเดตสถานะสำเร็จ" });
      },
    );
  });
});

// ================= DELETE JOB =================
router.delete("/:id", auth, (req, res) => {
  db.run(`DELETE FROM jobs WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: "ลบงานสำเร็จ" });
  });
});

// ================= GET JOB DETAIL =================
router.get("/:id", (req, res) => {
  const id = req.params.id;

  db.get(`SELECT * FROM jobs WHERE id = ?`, [id], (err, row) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!row) return res.status(404).json({ message: "ไม่พบงาน" });

    res.json(row);
  });
});

module.exports = router;
