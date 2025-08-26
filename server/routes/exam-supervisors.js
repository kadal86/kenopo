const express = require('express')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')
const { validateRequest, schemas } = require('../middleware/validation')

const router = express.Router()

/**
 * @route GET /api/exam-supervisors
 * @desc Get all exam supervisors
 * @access Private
 */
router.get('/', authenticateUser, async (req, res) => {
  try {
    const { 
      exam_date,
      room_id,
      supervisor_id,
      subject,
      class: examClass,
      date_from,
      date_to,
      limit = 100,
      offset = 0
    } = req.query

    let query = supabase
      .from('exam_supervisors')
      .select(`
        *,
        rooms(room_code, room_name, building, floor),
        profiles(full_name, email)
      `)
      .order('exam_date', { ascending: true })
      .order('exam_time_start', { ascending: true })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (exam_date) query = query.eq('exam_date', exam_date)
    if (room_id) query = query.eq('room_id', room_id)
    if (supervisor_id) query = query.eq('supervisor_id', supervisor_id)
    if (subject) query = query.eq('subject', subject)
    if (examClass) query = query.eq('class', examClass)
    if (date_from) query = query.gte('exam_date', date_from)
    if (date_to) query = query.lte('exam_date', date_to)

    const { data, error, count } = await query

    if (error) throw error

    res.json({
      data: data || [],
      count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    })

  } catch (error) {
    console.error('Get exam supervisors error:', error)
    res.status(500).json({
      error: 'Failed to fetch exam supervisors',
      message: error.message
    })
  }
})

/**
 * @route POST /api/exam-supervisors
 * @desc Create new exam supervisor assignment
 * @access Private
 */
router.post('/', authenticateUser, validateRequest(schemas.examSupervisor), async (req, res) => {
  try {
    const examData = {
      ...req.body,
      created_by: req.user.id
    }

    const { data, error } = await supabase
      .from('exam_supervisors')
      .insert([examData])
      .select(`
        *,
        rooms(room_code, room_name, building, floor),
        profiles(full_name, email)
      `)
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Exam supervisor assigned successfully',
      data
    })

  } catch (error) {
    console.error('Create exam supervisor error:', error)
    res.status(500).json({
      error: 'Failed to assign exam supervisor',
      message: error.message
    })
  }
})

/**
 * @route GET /api/exam-supervisors/:id
 * @desc Get exam supervisor by ID
 * @access Private
 */
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('exam_supervisors')
      .select(`
        *,
        rooms(room_code, room_name, building, floor),
        profiles(full_name, email)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Exam supervisor not found'
      })
    }

    res.json({ data })

  } catch (error) {
    console.error('Get exam supervisor error:', error)
    res.status(500).json({
      error: 'Failed to fetch exam supervisor',
      message: error.message
    })
  }
})

/**
 * @route GET /api/exam-supervisors/schedule/:supervisor_id
 * @desc Get exam schedule for specific supervisor
 * @access Private
 */
router.get('/schedule/:supervisor_id', authenticateUser, async (req, res) => {
  try {
    const { supervisor_id } = req.params
    const { date_from, date_to } = req.query

    let query = supabase
      .from('exam_supervisors')
      .select(`
        *,
        rooms(room_code, room_name, building, floor)
      `)
      .eq('supervisor_id', supervisor_id)
      .order('exam_date', { ascending: true })
      .order('exam_time_start', { ascending: true })

    if (date_from) query = query.gte('exam_date', date_from)
    if (date_to) query = query.lte('exam_date', date_to)

    const { data, error } = await query

    if (error) throw error

    res.json({
      data: data || [],
      supervisor_id
    })

  } catch (error) {
    console.error('Get supervisor schedule error:', error)
    res.status(500).json({
      error: 'Failed to fetch supervisor schedule',
      message: error.message
    })
  }
})

/**
 * @route GET /api/exam-supervisors/room/:room_id
 * @desc Get exam schedule for specific room
 * @access Private
 */
router.get('/room/:room_id', authenticateUser, async (req, res) => {
  try {
    const { room_id } = req.params
    const { date_from, date_to } = req.query

    let query = supabase
      .from('exam_supervisors')
      .select(`
        *,
        profiles(full_name, email)
      `)
      .eq('room_id', room_id)
      .order('exam_date', { ascending: true })
      .order('exam_time_start', { ascending: true })

    if (date_from) query = query.gte('exam_date', date_from)
    if (date_to) query = query.lte('exam_date', date_to)

    const { data, error } = await query

    if (error) throw error

    res.json({
      data: data || [],
      room_id
    })

  } catch (error) {
    console.error('Get room schedule error:', error)
    res.status(500).json({
      error: 'Failed to fetch room schedule',
      message: error.message
    })
  }
})

/**
 * @route PUT /api/exam-supervisors/:id
 * @desc Update exam supervisor assignment
 * @access Private
 */
router.put('/:id', authenticateUser, validateRequest(schemas.examSupervisor), async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('exam_supervisors')
      .update(req.body)
      .eq('id', id)
      .select(`
        *,
        rooms(room_code, room_name, building, floor),
        profiles(full_name, email)
      `)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Exam supervisor not found'
      })
    }

    res.json({
      message: 'Exam supervisor updated successfully',
      data
    })

  } catch (error) {
    console.error('Update exam supervisor error:', error)
    res.status(500).json({
      error: 'Failed to update exam supervisor',
      message: error.message
    })
  }
})

/**
 * @route DELETE /api/exam-supervisors/:id
 * @desc Delete exam supervisor assignment
 * @access Private
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('exam_supervisors')
      .delete()
      .eq('id', id)

    if (error) throw error

    res.json({
      message: 'Exam supervisor assignment deleted successfully'
    })

  } catch (error) {
    console.error('Delete exam supervisor error:', error)
    res.status(500).json({
      error: 'Failed to delete exam supervisor assignment',
      message: error.message
    })
  }
})

/**
 * @route GET /api/exam-supervisors/conflicts/check
 * @desc Check for scheduling conflicts
 * @access Private
 */
router.get('/conflicts/check', authenticateUser, async (req, res) => {
  try {
    const { exam_date, exam_time_start, exam_time_end, room_id, supervisor_id } = req.query

    if (!exam_date || !exam_time_start || !exam_time_end) {
      return res.status(400).json({
        error: 'exam_date, exam_time_start, and exam_time_end are required'
      })
    }

    const conflicts = []

    // Check room conflicts
    if (room_id) {
      const { data: roomConflicts, error: roomError } = await supabase
        .from('exam_supervisors')
        .select(`
          *,
          profiles(full_name)
        `)
        .eq('room_id', room_id)
        .eq('exam_date', exam_date)
        .or(`exam_time_start.lte.${exam_time_end},exam_time_end.gte.${exam_time_start}`)

      if (roomError) throw roomError

      if (roomConflicts.length > 0) {
        conflicts.push({
          type: 'room',
          message: 'Room is already booked for this time',
          conflicts: roomConflicts
        })
      }
    }

    // Check supervisor conflicts
    if (supervisor_id) {
      const { data: supervisorConflicts, error: supervisorError } = await supabase
        .from('exam_supervisors')
        .select(`
          *,
          rooms(room_code, room_name)
        `)
        .eq('supervisor_id', supervisor_id)
        .eq('exam_date', exam_date)
        .or(`exam_time_start.lte.${exam_time_end},exam_time_end.gte.${exam_time_start}`)

      if (supervisorError) throw supervisorError

      if (supervisorConflicts.length > 0) {
        conflicts.push({
          type: 'supervisor',
          message: 'Supervisor is already assigned for this time',
          conflicts: supervisorConflicts
        })
      }
    }

    res.json({
      has_conflicts: conflicts.length > 0,
      conflicts
    })

  } catch (error) {
    console.error('Check conflicts error:', error)
    res.status(500).json({
      error: 'Failed to check conflicts',
      message: error.message
    })
  }
})

module.exports = router