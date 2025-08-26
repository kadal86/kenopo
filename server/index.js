const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')
require('dotenv').config()

// Import routes
const authRoutes = require('./routes/auth')
const announcementRoutes = require('./routes/announcements')
const scheduleRoutes = require('./routes/schedules')
const documentRoutes = require('./routes/documents')
const gradeRoutes = require('./routes/grades')
const studentRoutes = require('./routes/students')
const dashboardRoutes = require('./routes/dashboard')
const roomRoutes = require('./routes/rooms')
const examSupervisorRoutes = require('./routes/exam-supervisors')

const app = express()
const PORT = process.env.PORT || 3001

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
})

// Middleware
app.use(helmet())
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}))
app.use(limiter)
app.use(morgan('combined'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Pusmendik API Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/schedules', scheduleRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/grades', gradeRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/rooms', roomRoutes)
app.use('/api/exam-supervisors', examSupervisorRoutes)

// API Documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Pusmendik API Server',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/login': 'Login user',
        'POST /api/auth/logout': 'Logout user',
        'GET /api/auth/profile': 'Get user profile'
      },
      announcements: {
        'GET /api/announcements': 'Get all announcements',
        'POST /api/announcements': 'Create announcement',
        'GET /api/announcements/:id': 'Get announcement by ID',
        'PUT /api/announcements/:id': 'Update announcement',
        'DELETE /api/announcements/:id': 'Delete announcement'
      },
      schedules: {
        'GET /api/schedules': 'Get all schedules',
        'POST /api/schedules': 'Create schedule',
        'GET /api/schedules/:id': 'Get schedule by ID',
        'PUT /api/schedules/:id': 'Update schedule',
        'DELETE /api/schedules/:id': 'Delete schedule'
      },
      documents: {
        'GET /api/documents': 'Get all documents',
        'POST /api/documents': 'Upload document',
        'GET /api/documents/:id': 'Get document by ID',
        'PUT /api/documents/:id': 'Update document',
        'DELETE /api/documents/:id': 'Delete document',
        'GET /api/documents/:id/download': 'Download document'
      },
      grades: {
        'GET /api/grades': 'Get all grades',
        'POST /api/grades': 'Create grade',
        'GET /api/grades/:id': 'Get grade by ID',
        'PUT /api/grades/:id': 'Update grade',
        'DELETE /api/grades/:id': 'Delete grade',
        'GET /api/grades/student/:studentId': 'Get grades by student'
      },
      students: {
        'GET /api/students': 'Get all students',
        'POST /api/students': 'Create student',
        'GET /api/students/:id': 'Get student by ID',
        'PUT /api/students/:id': 'Update student',
        'DELETE /api/students/:id': 'Delete student',
        'GET /api/students/:id/grades': 'Get student grades'
      },
      dashboard: {
        'GET /api/dashboard/stats': 'Get dashboard statistics',
        'GET /api/dashboard/activities': 'Get recent activities',
        'GET /api/dashboard/grades-distribution': 'Get grade distribution',
        'GET /api/dashboard/monthly-stats': 'Get monthly statistics'
      },
      rooms: {
        'GET /api/rooms': 'Get all rooms',
        'POST /api/rooms': 'Create room',
        'GET /api/rooms/:id': 'Get room by ID',
        'PUT /api/rooms/:id': 'Update room',
        'DELETE /api/rooms/:id': 'Delete room',
        'GET /api/rooms/available/:date/:time': 'Get available rooms',
        'GET /api/rooms/statistics/summary': 'Get room statistics'
      },
      examSupervisors: {
        'GET /api/exam-supervisors': 'Get all exam supervisors',
        'POST /api/exam-supervisors': 'Create exam supervisor',
        'GET /api/exam-supervisors/:id': 'Get exam supervisor by ID',
        'PUT /api/exam-supervisors/:id': 'Update exam supervisor',
        'DELETE /api/exam-supervisors/:id': 'Delete exam supervisor',
        'GET /api/exam-supervisors/schedule/:supervisor_id': 'Get supervisor schedule',
        'GET /api/exam-supervisors/room/:room_id': 'Get room schedule',
        'GET /api/exam-supervisors/conflicts/check': 'Check scheduling conflicts'
      }
    }
  })
})

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
    availableEndpoints: '/api'
  })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
  })
})

app.listen(PORT, () => {
  console.log(`🚀 Pusmendik API Server running on port ${PORT}`)
  console.log(`📋 API Documentation: http://localhost:${PORT}/api`)
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`)
})

module.exports = app