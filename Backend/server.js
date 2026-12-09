const express = require('express')
const connectDB = require('./config/db')
const helmet = require('helmet')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const errorHandler = require('./middleware/errorMiddleware')
const http = require('http')
const { Server } = require('socket.io')

require('dotenv').config()

const app = express()

connectDB()

const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
})

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
)

app.use(helmet())
app.use(express.json())
app.use(cookieParser())

app.use('/auth', require('./routes/authRoutes'))
app.use('/tasks', require('./routes/taskRoutes'))
app.use('/api', require('./routes/uploadRoutes'))
app.use('/ai', require('./routes/aiRoutes'))

app.get('/api', (req, res) => {
  res.send('Get api working')
})

require('./sockets/chatSockets')(io)

app.use(errorHandler)

if (require.main === module) {
  server.listen(3000, () => {
    console.log('Server running on port 3000')
  })
}

module.exports = app
