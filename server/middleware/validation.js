const Joi = require('joi')

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body)
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details.map(detail => detail.message)
      })
    }
    next()
  }
}

// Validation schemas
const schemas = {
  announcement: Joi.object({
    title: Joi.string().required().max(255),
    content: Joi.string().required(),
    category: Joi.string().valid('umum', 'akademik', 'ekstrakurikuler').required(),
    priority: Joi.string().valid('rendah', 'sedang', 'tinggi').required(),
    published: Joi.boolean().default(false)
  }),

  schedule: Joi.object({
    title: Joi.string().required().max(255),
    description: Joi.string().allow(''),
    date: Joi.date().required(),
    start_time: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
    end_time: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
    location: Joi.string().required().max(255),
    type: Joi.string().valid('akademik', 'ekstrakurikuler', 'rapat', 'acara').required()
  }),

  student: Joi.object({
    nis: Joi.string().required().max(20),
    name: Joi.string().required().max(255),
    class: Joi.string().required().max(10),
    gender: Joi.string().valid('L', 'P').required(),
    birth_date: Joi.date().required(),
    address: Joi.string().required(),
    phone: Joi.string().max(20),
    parent_phone: Joi.string().required().max(20)
  }),

  grade: Joi.object({
    student_id: Joi.string().uuid().required(),
    subject: Joi.string().required().max(100),
    semester: Joi.number().integer().min(1).max(2).required(),
    year: Joi.number().integer().min(2020).max(2030).required(),
    uts: Joi.number().min(0).max(100).required(),
    uas: Joi.number().min(0).max(100).required(),
    tugas: Joi.number().min(0).max(100).required(),
    final_grade: Joi.number().min(0).max(100).required()
  }),

  room: Joi.object({
    room_code: Joi.string().required().max(20),
    room_name: Joi.string().required().max(255),
    room_type: Joi.string().valid('kelas', 'laboratorium', 'perpustakaan', 'aula', 'kantor', 'lainnya').required(),
    capacity: Joi.number().integer().min(0).required(),
    floor: Joi.string().required().max(50),
    building: Joi.string().required().max(100),
    facilities: Joi.string().allow('').max(500),
    status: Joi.string().valid('aktif', 'maintenance', 'tidak_aktif').default('aktif')
  }),

  examSupervisor: Joi.object({
    exam_name: Joi.string().required().max(255),
    exam_date: Joi.date().required(),
    exam_time_start: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
    exam_time_end: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
    room_id: Joi.string().uuid().required(),
    supervisor_id: Joi.string().uuid().required(),
    subject: Joi.string().required().max(100),
    class: Joi.string().required().max(10),
    notes: Joi.string().allow('').max(500)
  })
}

module.exports = { validateRequest, schemas }