const express = require('express')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')
const { validateRequest, schemas } = require('../middleware/validation')

const router = express.Router()

/**
 * @route GET /api/rooms
 * @desc Get all rooms
 * @access Public
 */
router.get('/', async (req, res) => {
  try {
    const { 
      room_type,
      building,
      floor,
      status,
      search,
      limit = 100,
      offset = 0
    } = req.query

    let query = supabase
      .from('rooms')
      .select('*')
      .order('building', { ascending: true })
      .order('floor', { ascending: true })
      .order('room_code', { ascending: true })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (room_type) query = query.eq('room_type', room_type)
    if (building) query = query.eq('building', building)
    if (floor) query = query.eq('floor', floor)
    if (status) query = query.eq('status', status)
    if (search) {
      query = query.or(`room_code.ilike.%${search}%,room_name.ilike.%${search}%`)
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
    console.error('Get rooms error:', error)
    res.status(500).json({
      error: 'Failed to fetch rooms',
      message: error.message
    })
  }
})

/**
 * @route POST /api/rooms
 * @desc Create new room
 * @access Private
 */
router.post('/', authenticateUser, validateRequest(schemas.room), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .insert([req.body])
      .select('*')
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Room created successfully',
      data
    })

  } catch (error) {
    console.error('Create room error:', error)
    res.status(500).json({
      error: 'Failed to create room',
      message: error.message
    })
  }
})

/**
 * @route GET /api/rooms/:id
 * @desc Get room by ID
 * @access Public
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Room not found'
      })
    }

    res.json({ data })

  } catch (error) {
    console.error('Get room error:', error)
    res.status(500).json({
      error: 'Failed to fetch room',
      message: error.message
    })
  }
})

/**
 * @route GET /api/rooms/available/:date/:time
 * @desc Get available rooms for specific date and time
 * @access Public
 */
router.get('/available/:date/:time', async (req, res) => {
  try {
    const { date, time } = req.params

    // Get all rooms
    const { data: allRooms, error: roomsError } = await supabase
      .from('rooms')
      .select('*')
      .eq('status', 'aktif')

    if (roomsError) throw roomsError

    // Get booked rooms for the specific date and time
    const { data: bookedRooms, error: bookedError } = await supabase
      .from('exam_supervisors')
      .select('room_id')
      .eq('exam_date', date)
      .lte('exam_time_start', time)
      .gte('exam_time_end', time)

    if (bookedError) throw bookedError

    const bookedRoomIds = bookedRooms.map(booking => booking.room_id)
    const availableRooms = allRooms.filter(room => !bookedRoomIds.includes(room.id))

    res.json({
      data: availableRooms,
      total_rooms: allRooms.length,
      available_rooms: availableRooms.length,
      booked_rooms: bookedRoomIds.length
    })

  } catch (error) {
    console.error('Get available rooms error:', error)
    res.status(500).json({
      error: 'Failed to fetch available rooms',
      message: error.message
    })
  }
})

/**
 * @route PUT /api/rooms/:id
 * @desc Update room
 * @access Private
 */
router.put('/:id', authenticateUser, validateRequest(schemas.room), async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('rooms')
      .update(req.body)
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Room not found'
      })
    }

    res.json({
      message: 'Room updated successfully',
      data
    })

  } catch (error) {
    console.error('Update room error:', error)
    res.status(500).json({
      error: 'Failed to update room',
      message: error.message
    })
  }
})

/**
 * @route DELETE /api/rooms/:id
 * @desc Delete room
 * @access Private
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('rooms')
      .delete()
      .eq('id', id)

    if (error) throw error

    res.json({
      message: 'Room deleted successfully'
    })

  } catch (error) {
    console.error('Delete room error:', error)
    res.status(500).json({
      error: 'Failed to delete room',
      message: error.message
    })
  }
})

/**
 * @route GET /api/rooms/statistics/summary
 * @desc Get room statistics
 * @access Public
 */
router.get('/statistics/summary', async (req, res) => {
  try {
    // Total rooms by type
    const { data: roomsByType, error: typeError } = await supabase
      .from('rooms')
      .select('room_type')

    if (typeError) throw typeError

    // Total rooms by status
    const { data: roomsByStatus, error: statusError } = await supabase
      .from('rooms')
      .select('status')

    if (statusError) throw statusError

    // Calculate statistics
    const typeStats = {}
    const statusStats = {}

    roomsByType.forEach(room => {
      typeStats[room.room_type] = (typeStats[room.room_type] || 0) + 1
    })

    roomsByStatus.forEach(room => {
      statusStats[room.status] = (statusStats[room.status] || 0) + 1
    })

    res.json({
      total_rooms: roomsByType.length,
      by_type: typeStats,
      by_status: statusStats
    })

  } catch (error) {
    console.error('Get room statistics error:', error)
    res.status(500).json({
      error: 'Failed to fetch room statistics',
      message: error.message
    })
  }
})

module.exports = router