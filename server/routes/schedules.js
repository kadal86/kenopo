const express = require('express')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')
const { validateRequest, schemas } = require('../middleware/validation')

const router = express.Router()

/**
 * @route GET /api/schedules
 * @desc Get all schedules
 * @access Public
 */
router.get('/', async (req, res) => {
  try {
    const { 
      type, 
      date_from, 
      date_to,
      month,
      year,
      limit = 100,
      offset = 0
    } = req.query

    let query = supabase
      .from('schedules')
      .select(`
        *,
        profiles(full_name)
      `)
      .order('date', { ascending: true })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (type) query = query.eq('type', type)
    if (date_from) query = query.gte('date', date_from)
    if (date_to) query = query.lte('date', date_to)
    if (month && year) {
      const startDate = `${year}-${month.padStart(2, '0')}-01`
      const endDate = `${year}-${month.padStart(2, '0')}-31`
      query = query.gte('date', startDate).lte('date', endDate)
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
    console.error('Get schedules error:', error)
    res.status(500).json({
      error: 'Failed to fetch schedules',
      message: error.message
    })
  }
})

/**
 * @route POST /api/schedules
 * @desc Create new schedule
 * @access Private
 */
router.post('/', authenticateUser, validateRequest(schemas.schedule), async (req, res) => {
  try {
    const scheduleData = {
      ...req.body,
      created_by: req.user.id
    }

    const { data, error } = await supabase
      .from('schedules')
      .insert([scheduleData])
      .select('*')
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Schedule created successfully',
      data
    })

  } catch (error) {
    console.error('Create schedule error:', error)
    res.status(500).json({
      error: 'Failed to create schedule',
      message: error.message
    })
  }
})

/**
 * @route GET /api/schedules/:id
 * @desc Get schedule by ID
 * @access Public
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('schedules')
      .select(`
        *,
        profiles(full_name)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Schedule not found'
      })
    }

    res.json({ data })

  } catch (error) {
    console.error('Get schedule error:', error)
    res.status(500).json({
      error: 'Failed to fetch schedule',
      message: error.message
    })
  }
})

/**
 * @route PUT /api/schedules/:id
 * @desc Update schedule
 * @access Private
 */
router.put('/:id', authenticateUser, validateRequest(schemas.schedule), async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('schedules')
      .update(req.body)
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Schedule not found'
      })
    }

    res.json({
      message: 'Schedule updated successfully',
      data
    })

  } catch (error) {
    console.error('Update schedule error:', error)
    res.status(500).json({
      error: 'Failed to update schedule',
      message: error.message
    })
  }
})

/**
 * @route DELETE /api/schedules/:id
 * @desc Delete schedule
 * @access Private
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('schedules')
      .delete()
      .eq('id', id)

    if (error) throw error

    res.json({
      message: 'Schedule deleted successfully'
    })

  } catch (error) {
    console.error('Delete schedule error:', error)
    res.status(500).json({
      error: 'Failed to delete schedule',
      message: error.message
    })
  }
})

module.exports = router