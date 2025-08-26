import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/config/supabase'

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref({
    totalStudents: 0,
    totalAnnouncements: 0,
    totalDocuments: 0,
    averageGrade: 0,
    attendanceRate: 0
  })
  
  const recentActivities = ref([])
  const gradeDistribution = ref([])
  const attendanceData = ref([])
  const loading = ref(false)

  // Fetch dashboard statistics
  const fetchStats = async () => {
    loading.value = true
    try {
      // Total Students
      const { count: studentsCount } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
      
      // Total Announcements
      const { count: announcementsCount } = await supabase
        .from('announcements')
        .select('*', { count: 'exact', head: true })
      
      // Total Documents
      const { count: documentsCount } = await supabase
        .from('documents')
        .select('*', { count: 'exact', head: true })
      
      // Average Grade
      const { data: gradesData } = await supabase
        .from('grades')
        .select('final_grade')
      
      const avgGrade = gradesData?.length 
        ? gradesData.reduce((sum, grade) => sum + grade.final_grade, 0) / gradesData.length
        : 0

      stats.value = {
        totalStudents: studentsCount || 0,
        totalAnnouncements: announcementsCount || 0,
        totalDocuments: documentsCount || 0,
        averageGrade: Math.round(avgGrade * 100) / 100,
        attendanceRate: 85.5 // Mock data - bisa diintegrasikan dengan sistem absensi
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      loading.value = false
    }
  }

  // Fetch recent activities
  const fetchRecentActivities = async () => {
    try {
      // Recent announcements
      const { data: announcements } = await supabase
        .from('announcements')
        .select('title, created_at, category')
        .order('created_at', { ascending: false })
        .limit(5)
      
      recentActivities.value = announcements?.map(item => ({
        type: 'pengumuman',
        title: item.title,
        date: item.created_at,
        category: item.category
      })) || []
    } catch (error) {
      console.error('Error fetching recent activities:', error)
    }
  }

  // Fetch grade distribution for charts
  const fetchGradeDistribution = async () => {
    try {
      const { data } = await supabase
        .from('grades')
        .select('final_grade')
      
      if (data) {
        const distribution = {
          'A (90-100)': 0,
          'B (80-89)': 0,
          'C (70-79)': 0,
          'D (60-69)': 0,
          'E (<60)': 0
        }
        
        data.forEach(grade => {
          const score = grade.final_grade
          if (score >= 90) distribution['A (90-100)']++
          else if (score >= 80) distribution['B (80-89)']++
          else if (score >= 70) distribution['C (70-79)']++
          else if (score >= 60) distribution['D (60-69)']++
          else distribution['E (<60)']++
        })
        
        gradeDistribution.value = Object.entries(distribution).map(([label, value]) => ({
          label,
          value
        }))
      }
    } catch (error) {
      console.error('Error fetching grade distribution:', error)
    }
  }

  return {
    stats,
    recentActivities,
    gradeDistribution,
    attendanceData,
    loading,
    fetchStats,
    fetchRecentActivities,
    fetchGradeDistribution
  }
})