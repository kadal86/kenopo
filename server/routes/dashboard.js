const express = require('express')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')

const router = express.Router()

/**
 * @route GET /api/dashboard/stats
 * @desc Get dashboard statistics
 * @access Private
 */
router.get('/stats', authenticateUser, async (req, res) => {
  try {
    // Get total students
    const { count: studentsCount } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })

    // Get total announcements
    const { count: announcementsCount } = await supabase
      .from('announcements')
      .select('*', { count: 'exact', head: true })

    // Get total documents
    const { count: documentsCount } = await supabase
      .from('documents')
      .select('*', { count: 'exact', head: true })

    // Get average grade
    const { data: gradesData } = await supabase
      .from('grades')
      .select('final_grade')

    let averageGrade = 0
    if (gradesData && gradesData.length > 0) {
      const totalGrades = gradesData.reduce((sum, grade) => sum + grade.final_grade, 0)
      averageGrade = Math.round((totalGrades / gradesData.length) * 100) / 100
    }

    // Mock attendance rate (in real app, you'd have attendance table)
    const attendanceRate = 85.5

    res.json({
      data: {
        totalStudents: studentsCount || 0,
        totalAnnouncements: announcementsCount || 0,
        totalDocuments: documentsCount || 0,
        averageGrade,
        attendanceRate
      }
    })

  } catch (error) {
    console.error('Get dashboard stats error:', error)
    res.status(500).json({
      error: 'Failed to fetch dashboard statistics',
      message: error.message
    })
  }
})

/**
 * @route GET /api/dashboard/activities
 * @desc Get recent activities
 * @access Private
 */
router.get('/activities', authenticateUser, async (req, res) => {
  try {
    const { limit = 10 } = req.query

    // Get recent announcements
    const { data: announcements } = await supabase
      .from('announcements')
      .select(`
        id,
        title,
        category,
        created_at,
        profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    // Get recent schedules
    const { data: schedules } = await supabase
      .from('schedules')
      .select(`
        id,
        title,
        type,
        date,
        created_at,
        profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    // Get recent documents
    const { data: documents } = await supabase
      .from('documents')
      .select(`
        id,
        title,
        category,
        created_at,
        profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    // Combine and format activities
    const activities = []

    if (announcements) {
      activities.push(...announcements.map(item => ({
        id: item.id,
        type: 'announcement',
        title: item.title,
        category: item.category,
        date: item.created_at,
        author: item.profiles?.full_name || 'Unknown'
      })))
    }

    if (schedules) {
      activities.push(...schedules.map(item => ({
        id: item.id,
        type: 'schedule',
        title: item.title,
        category: item.type,
        date: item.created_at,
        event_date: item.date,
        author: item.profiles?.full_name || 'Unknown'
      })))
    }

    if (documents) {
      activities.push(...documents.map(item => ({
        id: item.id,
        type: 'document',
        title: item.title,
        category: item.category,
        date: item.created_at,
        author: item.profiles?.full_name || 'Unknown'
      })))
    }

    // Sort by date and limit
    activities.sort((a, b) => new Date(b.date) - new Date(a.date))
    const limitedActivities = activities.slice(0, parseInt(limit))

    res.json({
      data: limitedActivities
    })

  } catch (error) {
    console.error('Get recent activities error:', error)
    res.status(500).json({
      error: 'Failed to fetch recent activities',
      message: error.message
    })
  }
})

/**
 * @route GET /api/dashboard/grades-distribution
 * @desc Get grade distribution for charts
 * @access Private
 */
router.get('/grades-distribution', authenticateUser, async (req, res) => {
  try {
    const { subject, semester, year, class: studentClass } = req.query

    let query = supabase
      .from('grades')
      .select(`
        final_grade,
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

    // Calculate distribution
    const distribution = {
      'A (90-100)': 0,
      'B (80-89)': 0,
      'C (70-79)': 0,
      'D (60-69)': 0,
      'E (<60)': 0
    }

    filteredData.forEach(grade => {
      const score = grade.final_grade
      if (score >= 90) distribution['A (90-100)']++
      else if (score >= 80) distribution['B (80-89)']++
      else if (score >= 70) distribution['C (70-79)']++
      else if (score >= 60) distribution['D (60-69)']++
      else distribution['E (<60)']++
    })

    const chartData = Object.entries(distribution).map(([label, value]) => ({
      label,
      value
    }))

    res.json({
      data: chartData,
      total: filteredData.length
    })

  } catch (error) {
    console.error('Get grade distribution error:', error)
    res.status(500).json({
      error: 'Failed to fetch grade distribution',
      message: error.message
    })
  }
})

/**
 * @route GET /api/dashboard/monthly-stats
 * @desc Get monthly statistics for trends
 * @access Private
 */
router.get('/monthly-stats', authenticateUser, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear()
    const months = []

    // Get data for last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const monthStart = `${year}-${month.toString().padStart(2, '0')}-01`
      const monthEnd = `${year}-${month.toString().padStart(2, '0')}-31`

      // Count announcements for this month
      const { count: announcementsCount } = await supabase
        .from('announcements')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', monthStart)
        .lte('created_at', monthEnd)

      // Count schedules for this month
      const { count: schedulesCount } = await supabase
        .from('schedules')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', monthStart)
        .lte('created_at', monthEnd)

      months.push({
        month: date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
        announcements: announcementsCount || 0,
        schedules: schedulesCount || 0
      })
    }

    res.json({
      data: months
    })

  } catch (error) {
    console.error('Get monthly stats error:', error)
    res.status(500).json({
      error: 'Failed to fetch monthly statistics',
      message: error.message
    })
  }
})

module.exports = router