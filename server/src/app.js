const express = require('express')
const cors = require('cors')

require('./config/db')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static('src/uploads'))

app.get('/', (req, res) => {
  res.send('API is running...')
})

app.use('/api/auth', require('./routes/auth'))
app.use('/api/jobs', require('./routes/jobs'))
app.use('/api/applications', require('./routes/applications'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api/users', require('./routes/users'))

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})