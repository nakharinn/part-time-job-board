const express = require('express')
const db = require('../config/db')
const auth = require('../middleware/auth')
const bcrypt = require('bcryptjs')

const router = express.Router()

// GET users ทั้งหมด
router.get('/', (req, res) => {
  db.all(`SELECT id, name, email, role, status FROM users`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(rows)
  })
})

// UPDATE PROFILE
router.put('/profile', auth, (req,res)=>{
  const { name, password } = req.body
  const userId = req.user.id

  if(password){
    const hash = bcrypt.hashSync(password,10)

    db.run(`
      UPDATE users SET name = ?, password = ?
      WHERE id = ?
    `,[name,hash,userId],
    function(err){
      if(err) return res.status(400).json({error:err.message})
      res.json({message:"อัปเดตข้อมูลสำเร็จ"})
    })
  }else{
    db.run(`
      UPDATE users SET name = ?
      WHERE id = ?
    `,[name,userId],
    function(err){
      if(err) return res.status(400).json({error:err.message})
      res.json({message:"อัปเดตข้อมูลสำเร็จ"})
    })
  }
})

// STATUS
router.get('/status', auth, (req,res)=>{
  db.get(`SELECT status FROM users WHERE id = ?`,
  [req.user.id],
  (err,user)=>{
    if(err) return res.status(500).json({error:err.message})
    res.json({status:user.status})
  })
})

module.exports = router