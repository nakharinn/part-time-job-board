const express = require("express");
const db = require("../config/db");
const auth = require("../middleware/auth");
const multer = require("multer");
const path = require("path");

const router = express.Router();

// ================= STORAGE =================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "src/uploads/resumes/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ================= APPLY JOB =================
router.post("/", auth, upload.single("resume"), (req, res) => {
  if (req.user.status === "suspended") {
    return res.status(403).json({
      message: "บัญชีของคุณถูกระงับ ไม่สามารถสมัครงานได้",
    });
  }

  const job_id = req.body.job_id;
  const user_id = req.user.id;

  
  db.get(`SELECT * FROM jobs WHERE id = ?`, [job_id], (err, job) => {
    if (!job) return res.status(404).json({ message: "ไม่พบงาน" });

   
    if (Number(job.user_id) === Number(user_id)) {
      return res.status(400).json({
        message: "คุณไม่สามารถสมัครงานของตนเองได้",
      });
    }

    if (job.status === "closed") {
      return res.status(400).json({ message: "งานนี้ปิดรับสมัครแล้ว" });
    }

    db.get(
      `
      SELECT * FROM applications
      WHERE job_id = ? AND user_id = ?
    `,
      [job_id, user_id],
      (err, existing) => {
        if (existing) {
          return res.status(400).json({
            message: "คุณได้สมัครงานนี้แล้ว",
          });
        }

        db.run(
          `
        INSERT INTO applications 
        (job_id, user_id, resume, status, created_at)
        VALUES (?, ?, ?, 'pending', datetime('now'))
      `,
          [job_id, user_id, req.file.filename],
          function (err) {
            if (err) return res.status(400).json({ error: err.message });

            res.json({ message: "สมัครงานสำเร็จ" });
          },
        );
      },
    );
  });
});

// ================= CHECK APPLIED =================
router.get("/check/:jobId", auth, (req, res) => {
  const jobId = req.params.jobId;
  const userId = req.user.id;

  db.get(
    `SELECT id FROM applications WHERE job_id = ? AND user_id = ?`,
    [jobId, userId],
    (err, row) => {
      if (err) return res.status(400).json({ error: err.message });

      if (row) {
        return res.json({ applied: true });
      }

      res.json({ applied: false });
    },
  );
});

// ================= MY APPLICATIONS =================
router.get("/my", auth, (req, res) => {
  db.all(
    `
    SELECT applications.*, jobs.title, jobs.status as job_status
    FROM applications
    JOIN jobs ON applications.job_id = jobs.id
    WHERE applications.user_id = ?
    ORDER BY applications.created_at ASC
  `,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(400).json({ error: err.message });

      res.json(rows);
    },
  );
});

// ================= JOB APPLICANTS =================
router.get("/job/:jobId", auth, (req, res) => {
  const jobId = req.params.jobId;
  const ownerId = req.user.id;

  db.get(
    `SELECT id FROM jobs WHERE id = ? AND user_id = ?`,
    [jobId, ownerId],
    (err, job) => {
      if (!job) {
        return res.status(403).json({
          message: "คุณไม่มีสิทธิ์ดูผู้สมัครโพสต์นี้",
        });
      }

      db.all(
        `
        SELECT 
          applications.id,
          applications.status,
          applications.resume,
          users.name,
          users.email,
          users.phone
        FROM applications
        JOIN users ON applications.user_id = users.id
        WHERE applications.job_id = ?
        ORDER BY applications.created_at DESC
      `,
        [jobId],
        (err, rows) => {
          if (err) return res.status(400).json({ error: err.message });

          res.json(rows);
        },
      );
    },
  );
});

// ================= CANCEL APPLICATION =================
router.delete("/:jobId", auth, (req, res) => {
  const jobId = req.params.jobId;
  const userId = req.user.id;

  db.run(
    `
    DELETE FROM applications
    WHERE job_id = ? AND user_id = ?
  `,
    [jobId, userId],
    function (err) {
      if (err) return res.status(400).json({ error: err.message });

      if (this.changes === 0) {
        return res.status(404).json({
          message: "ไม่พบใบสมัคร",
        });
      }

      res.json({
        message: "ยกเลิกการสมัครสำเร็จ",
      });
    },
  );
});
// ================= UPDATE APPLICATION STATUS =================
router.put("/:id/status", auth, (req, res) => {

  const appId = req.params.id
  const { status } = req.body
  const userId = req.user.id

  // ดึง application + job owner
  db.get(`
    SELECT applications.*, jobs.user_id as owner_id
    FROM applications
    JOIN jobs ON applications.job_id = jobs.id
    WHERE applications.id = ?
  `, [appId], (err, app) => {

    if (err) return res.status(400).json({ error: err.message })
    if (!app) return res.status(404).json({ message: "ไม่พบใบสมัคร" })

    if (Number(app.owner_id) !== Number(userId)) {
      return res.status(403).json({ message: "ไม่มีสิทธิ์" })
    }

    const validStatus = ["pending","reviewing","interview","approved","rejected"]
    if (!validStatus.includes(status)) {
      return res.status(400).json({ message: "สถานะไม่ถูกต้อง" })
    }

    db.run(`
      UPDATE applications SET status = ?
      WHERE id = ?
    `, [status, appId], function (err) {

      if (err) return res.status(400).json({ error: err.message })

      res.json({ message: "อัปเดตสถานะสำเร็จ" })
    })

  })
})
// ================= ALL APPLICATIONS (ADMIN) =================
router.get('/', auth, (req, res) => {
  db.all(`
    SELECT 
      applications.*,
      users.name,
      users.email,
      jobs.title
    FROM applications
    JOIN users ON applications.user_id = users.id
    JOIN jobs ON applications.job_id = jobs.id
    ORDER BY applications.created_at DESC
  `, [], (err, rows) => {
    if (err) return res.status(400).json({ error: err.message })
    res.json(rows)
  })
})
module.exports = router;
