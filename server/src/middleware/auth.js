const jwt = require('jsonwebtoken')
const db = require('../config/db')

module.exports = (req,res,next)=>{

  const authHeader = req.headers.authorization

  if(!authHeader){
    return res.status(401).json({message:"Unauthorized"})
  }

  const token = authHeader.split(' ')[1]

  try{
    const decoded = jwt.verify(token,"SECRETKEY")

    db.get(`SELECT status FROM users WHERE id = ?`,
    [decoded.id],
    (err,user)=>{

      if(err) return res.status(500).json({error:err.message})
      if(!user) return res.status(401).json({message:"ไม่พบผู้ใช้"})

      if(user.status === 'suspended'){
        return res.status(403).json({
          message:"บัญชีของคุณถูกระงับ",
          suspended:true
        })
      }

      req.user = decoded
      next()
    })

  }catch(err){
    return res.status(401).json({message:"Token ไม่ถูกต้อง"})
  }
}