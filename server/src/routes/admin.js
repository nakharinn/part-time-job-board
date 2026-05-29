const express = require('express')
const db = require('../config/db')
const auth = require('../middleware/auth')
const admin = require('../middleware/admin')

const router = express.Router()

// ================= USERS =================
router.get('/users', auth, admin, (req,res)=>{
  db.all(`
    SELECT id,name,email,role,status
    FROM users
    ORDER BY id ASC
  `,[],(err,rows)=>{
    if(err) return res.status(400).json({error:err.message})
    res.json(rows)
  })
})

router.put('/users/:id/status', auth, admin, (req,res)=>{
  const { status } = req.body

  if(!['active','suspended'].includes(status)){
    return res.status(400).json({message:"สถานะไม่ถูกต้อง"})
  }

  db.run(`
    UPDATE users SET status = ?
    WHERE id = ?
  `,[status,req.params.id],
  function(err){
    if(err) return res.status(400).json({error:err.message})
    res.json({message:"อัปเดตสถานะผู้ใช้สำเร็จ"})
  })
})


// ================= JOBS =================
router.get('/jobs', auth, admin, (req,res)=>{
  db.all(`
    SELECT 
      jobs.id,
      jobs.title,
      jobs.status,
      jobs.created_at,
      users.name AS owner_name,
      COUNT(applications.id) AS applicant_count
    FROM jobs
    INNER JOIN users ON jobs.user_id = users.id
    LEFT JOIN applications ON jobs.id = applications.job_id
    GROUP BY 
      jobs.id,
      jobs.title,
      jobs.status,
      jobs.created_at,
      users.name
    ORDER BY jobs.created_at ASC
  `,[],(err,rows)=>{
    if(err) return res.status(400).json({error:err.message})
    res.json(rows)
  })
})


router.delete('/jobs/:id', auth, admin, (req,res)=>{
  db.run(`DELETE FROM jobs WHERE id = ?`,
  [req.params.id],
  function(err){
    if(err) return res.status(400).json({error:err.message})
    res.json({message:"ลบโพสต์สำเร็จ"})
  })
})


// ================= APPLICATIONS =================
router.get('/applications', auth, admin, (req,res)=>{
  db.all(`
    SELECT 
      applications.id,
      applications.status,
      applications.resume,
      applications.created_at,
      users.name,
      users.email,
      users.phone,
      jobs.title
    FROM applications
    INNER JOIN users ON applications.user_id = users.id
    INNER JOIN jobs ON applications.job_id = jobs.id
    ORDER BY applications.created_at ASC
  `,[],(err,rows)=>{
    if(err) return res.status(400).json({error:err.message})
    res.json(rows)
  })
})

router.put('/applications/:id/status', auth, admin, (req,res)=>{
  const { status } = req.body

  if(!['pending','reviewing','interview','approved','rejected'].includes(status)){
    return res.status(400).json({message:"สถานะไม่ถูกต้อง"})
  }

  db.run(`
    UPDATE applications SET status = ?
    WHERE id = ?
  `,[status,req.params.id],
  function(err){
    if(err) return res.status(400).json({error:err.message})
    res.json({message:"อัปเดตสถานะใบสมัครสำเร็จ"})
  })
})

router.delete('/applications/:id', auth, admin, (req,res)=>{
  db.run(`DELETE FROM applications WHERE id = ?`,
  [req.params.id],
  function(err){
    if(err) return res.status(400).json({error:err.message})
    res.json({message:"ลบใบสมัครสำเร็จ"})
  })
})

// ================= APPROVE JOB =================
router.put('/jobs/:id/approve', auth, (req,res)=>{

  if(req.user.role !== 'admin'){
    return res.status(403).json({message:"ไม่มีสิทธิ์"})
  }

  db.run(`
    UPDATE jobs SET status = 'approved'
    WHERE id = ?
  `,
  [req.params.id],
  function(err){
    if(err) return res.status(400).json({error:err.message})
    res.json({message:"อนุมัติสำเร็จ"})
  })
})

// ================= REJECT JOB =================
router.put('/jobs/:id/reject', auth, (req,res)=>{

  if(req.user.role !== 'admin'){
    return res.status(403).json({message:"ไม่มีสิทธิ์"})
  }

  db.run(`
    UPDATE jobs SET status = 'rejected'
    WHERE id = ?
  `,
  [req.params.id],
  function(err){
    if(err) return res.status(400).json({error:err.message})
    res.json({message:"ไม่อนุมัติสำเร็จ"})
  })
})

module.exports = router