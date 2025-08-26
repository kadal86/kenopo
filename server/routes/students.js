const express = require('express')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')
const { validateRequest, schemas } = require('../middleware/validation')

const router = express.Router()

/**
 * @route GET /api/students
 * @desc Get all students
 * @access Private
 */
router.get('/', authenticateUser, async (req, res) => {
  try {
    const { 
      class: studentClass,
      gender,
      search,
      limit = 50,
      offset = 0
    } = req.query

    let query = supabase
      .from('students')
      .select('*')
      .order('name', { ascending: true })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (studentClass) query = query.eq('class', studentClass)
    if (gender) query = query.eq('gender', gender)
    if (search) {
      query = query.or(`name.ilike.%${search}%,nis.ilike.%${search}%`)
    }

    const { data, error, count } = await query

    if (error) throw error

    res.json({
      data: data || [],
      count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    })

  } catch (error) {
    console.error('Get students error:', error)
    res.status(500).json({
      error: 'Failed to fetch students',
      message: error.message
    })
  }
})

/**
 * @route POST /api/students
 * @desc Create new student
 * @access Private
 */
router.post('/', authenticateUser, validateRequest(schemas.student), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('students')
      .insert([req.body])
      .select('*')
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Student created successfully',
      data
    })

  } catch (error) {
    console.error('Create student error:', error)
    res.status(500).json({
      error: 'Failed to create student',
      message: error.message
    })
  }
})

/**
 * @route GET /api/students/:id
 * @desc Get student by ID
 * @access Private
 */
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Student not found'
      })
    }

    res.json({ data })

  } catch (error) {
    console.error('Get student error:', error)
    res.status(500).json({
      error: 'Failed to fetch student',
      message: error.message
    })
  }
})

/**
 * @route GET /api/students/:id/grades
 * @desc Get student grades
 * @access Private
 */
router.get('/:id/grades', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params
    const { semester, year } = req.query

    let query = supabase
      .from('grades')
      .select('*')
      .eq('student_id', id)
      .order('subject', { ascending: true })

    if (semester) query = query.eq('semester', parseInt(semester))
    if (year) query = query.eq('year', parseInt(year))

    const { data, error } = await query

    if (error) throw error

    res.json({
      data: data || []
    })

  } catch (error) {
    console.error('Get student grades error:', error)
    res.status(500).json({
      error: 'Failed to fetch student grades',
      message: error.message
    })
  }
})

/**
 * @route PUT /api/students/:id
 * @desc Update student
 * @access Private
 */
router.put('/:id', authenticateUser, validateRequest(schemas.student), async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('students')
      .update(req.body)
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Student not found'
      })
    }

    res.json({
      message: 'Student updated successfully',
      data
    })

  } catch (error) {
    console.error('Update student error:', error)
    res.status(500).json({
      error: 'Failed to update student',
      message: error.message
    })
  }
})

/**
 * @route DELETE /api/students/:id
 * @desc Delete student
 * @access Private
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id)

    if (error) throw error

    res.json({
      message: 'Student deleted successfully'
    })

  } catch (error) {
    console.error('Delete student error:', error)
    res.status(500).json({
      error: 'Failed to delete student',
      message: error.message
    })
  }
})

module.exports = router