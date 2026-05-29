const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

// ================= LOGIN =================
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get(`SELECT * FROM users WHERE email=?`, [email], (err, user) => {
    if (!user) {
      return res.status(400).json({ message: "ไม่พบผู้ใช้" });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(400).json({ message: "รหัสผ่านไม่ถูกต้อง" });
    }

    if (user.status === "suspended") {
      return res.status(403).json({
        message: "บัญชีของคุณถูกระงับ",
        suspended: true,
      });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, "SECRETKEY");

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  });
});

// ================= REGISTER =================
router.post("/register", async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "กรอกข้อมูลไม่ครบ" });
  }

  db.get(
    `SELECT * FROM users WHERE email = ?`,
    [email],
    async (err, existingUser) => {
      if (existingUser) {
        return res.status(400).json({ error: "อีเมลนี้ถูกใช้งานแล้ว" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.run(
        `
      INSERT INTO users (name, email, phone, password, role, status)
      VALUES (?, ?, ?, ?, 'user', 'active')
    `,
        [name, email, phone, hashedPassword],
        function (err) {
          if (err) return res.status(400).json({ error: err.message });

          res.json({ message: "สมัครสมาชิกสำเร็จ" });
        },
      );
    },
  );
});

module.exports = router;
