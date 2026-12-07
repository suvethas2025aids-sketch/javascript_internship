const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')

const Message = require('../models/Message')
const User = require('../models/User')

// Simple cookie parser
const parseCookies = (cookieHeader) => {
  return Object.fromEntries(
    cookieHeader
      .split(';')
      .map((item) => {
        const index = item.indexOf('=')

        if (index === -1) {
          return ['', '']
        }

        const key = item.slice(0, index).trim()
        const value = item.slice(index + 1).trim()

        try {
          return [key, decodeURIComponent(value)]
        } catch {
          return [key, value]
        }
      })
      .filter(([key]) => key),
  )
}

const initializeChatSocket = (io) => {
  // =====================================
  // 1. SOCKET AUTHENTICATION
  // =====================================

  io.use((socket, next) => {
    try {
      const cookieHeader = socket.request.headers.cookie || ''

      const cookies = parseCookies(cookieHeader)

      const token = cookies.token

      console.log('Cookie received:', !!token)
      console.log('JWT secret available:', !!process.env.JWT_SECRET)

      if (!token) {
        return next(new Error('Auth required'))
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error('Server authentication configuration error'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET)

      if (!decoded.id) {
        return next(new Error('Invalid user token'))
      }

      socket.userId = decoded.id

      console.log('JWT decoded successfully:', decoded.id)

      next()
    } catch (error) {
      console.error('JWT Error Name:', error.name)
      console.error('JWT Error Message:', error.message)

      next(new Error('Invalid token'))
    }
  })

  // =====================================
  // 2. SOCKET CONNECTION
  // =====================================

  io.on('connection', (socket) => {
    console.log('Authenticated user connected:', socket.userId)

    // Join personal room
    socket.join(`user:${socket.userId}`)

    // =====================================
    // 3. SEND MESSAGE
    // =====================================

    socket.on('chat_message', async (data, cb) => {
      try {
        const { receiverId, content } = data || {}

        // Validate receiver ID
        if (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId)) {
          return cb?.({
            success: false,
            message: 'Invalid receiver ID',
          })
        }

        // Validate message content
        if (typeof content !== 'string' || !content.trim()) {
          return cb?.({
            success: false,
            message: 'Message cannot be empty',
          })
        }

        // Prevent sending message to yourself
        if (receiverId === socket.userId.toString()) {
          return cb?.({
            success: false,
            message: 'You cannot send a message to yourself',
          })
        }

        // Check receiver exists
        const receiverExists = await User.exists({
          _id: receiverId,
        })

        if (!receiverExists) {
          return cb?.({
            success: false,
            message: 'Receiver does not exist',
          })
        }

        // Save message in MongoDB
        const message = await Message.create({
          sender: socket.userId,
          receiver: receiverId,
          content: content.trim(),
        })

        // Emit message to receiver
        io.to(`user:${receiverId}`).emit('receive_msg', message)

        // Send acknowledgement to sender
        cb?.({
          success: true,
          message,
        })

        console.log('Message sent successfully')
      } catch (error) {
        console.error('Chat message error:', error)

        cb?.({
          success: false,
          message: 'Failed to send message',
        })
      }
    })

    // =====================================
    // 4. DISCONNECT
    // =====================================

    socket.on('disconnect', (reason) => {
      console.log('User disconnected:', socket.userId, reason)
    })
  })
}

module.exports = initializeChatSocket