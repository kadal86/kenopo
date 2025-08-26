const express = require('express')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')
const { validateRequest, schemas } = require('../middleware/validation')

const router = express.Router()

/**
 * @route GET /api/announcements
 * @desc Get all announcements
 * @access Public
 */
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      priority, 
      published, 
      search,
      limit = 50,
      offset = 0
    } = req.query

    let query = supabase
      .from('announcements')
      .select(`
        *,
        profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (category) query = query.eq('category', category)
    if (priority) query = query.eq('priority', priority)
    if (published !== undefined) query = query.eq('published', published === 'true')
    if (search) {
      query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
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
    console.error('Get announcements error:', error)
    res.status(500).json({
      error: 'Failed to fetch announcements',
      message: error.message
    })
  }
})

/**
 * @route POST /api/announcements
 * @desc Create new announcement
 * @access Private
 */
router.post('/', authenticateUser, validateRequest(schemas.announcement), async (req, res) => {
  try {
    const announcementData = {
      ...req.body,
      author_id: req.user.id,
      updated_at: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('announcements')
      .insert([announcementData])
      .select('*')
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Announcement created successfully',
      data
    })

  } catch (error) {
    console.error('Create announcement error:', error)
    res.status(500).json({
      error: 'Failed to create announcement',
      message: error.message
    })
  }
})

/**
 * @route GET /api/announcements/:id
 * @desc Get announcement by ID
 * @access Public
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('announcements')
      .select(`
        *,
        profiles(full_name)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Announcement not found'
      })
    }

    res.json({ data })

  } catch (error) {
    console.error('Get announcement error:', error)
    res.status(500).json({
      error: 'Failed to fetch announcement',
      message: error.message
    })
  }
})

/**
 * @route PUT /api/announcements/:id
 * @desc Update announcement
 * @access Private
 */
router.put('/:id', authenticateUser, validateRequest(schemas.announcement), async (req, res) => {
  try {
    const { id } = req.params
    const updateData = {
      ...req.body,
      updated_at: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('announcements')
      .update(updateData)
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Announcement not found'
      })
    }

    res.json({
      message: 'Announcement updated successfully',
      data
    })

  } catch (error) {
    console.error('Update announcement error:', error)
    res.status(500).json({
      error: 'Failed to update announcement',
      message: error.message
    })
  }
})

/**
 * @route DELETE /api/announcements/:id
 * @desc Delete announcement
 * @access Private
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)

    if (error) throw error

    res.json({
      message: 'Announcement deleted successfully'
    })

  } catch (error) {
    console.error('Delete announcement error:', error)
    res.status(500).json({
      error: 'Failed to delete announcement',
      message: error.message
    })
  }
})

module.exports = router