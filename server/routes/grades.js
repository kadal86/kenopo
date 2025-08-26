const express = require('express')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')
const { validateRequest, schemas } = require('../middleware/validation')

const router = express.Router()

/**
 * @route GET /api/grades
 * @desc Get all grades
 * @access Private
 */
router.get('/', authenticateUser, async (req, res) => {
  try {
    const { 
      student_id,
      subject,
      semester,
      year,
      class: studentClass,
      limit = 100,
      offset = 0
    } = req.query

    let query = supabase
      .from('grades')
      .select(`
        *,
        students(name, class),
        profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (student_id) query = query.eq('student_id', student_id)
    if (subject) query = query.eq('subject', subject)
    if (semester) query = query.eq('semester', parseInt(semester))
    if (year) query = query.eq('year', parseInt(year))

    const { data, error, count } = await query

    if (error) throw error

    // Filter by class if provided
    let filteredData = data || []
    if (studentClass) {
      filteredData = filteredData.filter(grade => 
        grade.students && grade.students.class === studentClass
      )
    }

    res.json({
      data: filteredData,
      count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    })

  } catch (error) {
    console.error('Get grades error:', error)
    res.status(500).json({
      error: 'Failed to fetch grades',
      message: error.message
    })
  }
})

/**
 * @route POST /api/grades
 * @desc Create new grade
 * @access Private
 */
router.post('/', authenticateUser, validateRequest(schemas.grade), async (req, res) => {
  try {
    const gradeData = {
      ...req.body,
      created_by: req.user.id
    }

    const { data, error } = await supabase
      .from('grades')
      .insert([gradeData])
      .select(`
        *,
        students(name, class)
      `)
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Grade created successfully',
      data
    })

  } catch (error) {
    console.error('Create grade error:', error)
    res.status(500).json({
      error: 'Failed to create grade',
      message: error.message
    })
  }
})

/**
 * @route GET /api/grades/student/:studentId
 * @desc Get grades by student ID
 * @access Private
 */
router.get('/student/:studentId', authenticateUser, async (req, res) => {
  try {
    const { studentId } = req.params
    const { semester, year } = req.query

    let query = supabase
      .from('grades')
      .select(`
        *,
        students(name, class),
        profiles(full_name)
      `)
      .eq('student_id', studentId)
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
 * @route GET /api/grades/statistics
 * @desc Get grade statistics
 * @access Private
 */
router.get('/statistics', authenticateUser, async (req, res) => {
  try {
    const { subject, semester, year, class: studentClass } = req.query

    let query = supabase
      .from('grades')
      .select(`
        final_grade,
        subject,
        students(class)
      `)

    if (subject) query = query.eq('subject', subject)
    if (semester) query = query.eq('semester', parseInt(semester))
    if (year) query = query.eq('year', parseInt(year))

    const { data, error } = await query

    if (error) throw error

    let filteredData = data || []
    if (studentClass) {
      filteredData = filteredData.filter(grade => 
        grade.students && grade.students.class === studentClass
      )
    }

    // Calculate statistics
    const grades = filteredData.map(g => g.final_grade)
    const average = grades.length ? grades.reduce((a, b) => a + b, 0) / grades.length : 0
    const highest = grades.length ? Math.max(...grades) : 0
    const lowest = grades.length ? Math.min(...grades) : 0

    // Grade distribution
    const distribution = {
      'A (90-100)': 0,
      'B (80-89)': 0,
      'C (70-79)': 0,
      'D (60-69)': 0,
      'E (<60)': 0
    }

    grades.forEach(grade => {
      if (grade >= 90) distribution['A (90-100)']++
      else if (grade >= 80) distribution['B (80-89)']++
      else if (grade >= 70) distribution['C (70-79)']++
      else if (grade >= 60) distribution['D (60-69)']++
      else distribution['E (<60)']++
    })

    res.json({
      statistics: {
        total_grades: grades.length,
        average: Math.round(average * 100) / 100,
        highest,
        lowest,
        distribution
      }
    })

  } catch (error) {
    console.error('Get grade statistics error:', error)
    res.status(500).json({
      error: 'Failed to fetch grade statistics',
      message: error.message
    })
  }
})

/**
 * @route PUT /api/grades/:id
 * @desc Update grade
 * @access Private
 */
router.put('/:id', authenticateUser, validateRequest(schemas.grade), async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('grades')
      .update(req.body)
      .eq('id', id)
      .select(`
        *,
        students(name, class)
      `)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Grade not found'
      })
    }

    res.json({
      message: 'Grade updated successfully',
      data
    })

  } catch (error) {
    console.error('Update grade error:', error)
    res.status(500).json({
      error: 'Failed to update grade',
      message: error.message
    })
  }
})

/**
 * @route DELETE /api/grades/:id
 * @desc Delete grade
 * @access Private
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('grades')
      .delete()
      .eq('id', id)

    if (error) throw error

    res.json({
      message: 'Grade deleted successfully'
    })

  } catch (error) {
    console.error('Delete grade error:', error)
    res.status(500).json({
      error: 'Failed to delete grade',
      message: error.message
    })
  }
})

module.exports = router