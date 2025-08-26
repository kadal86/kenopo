<template>
  <div>
    <!-- Page Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
      <p class="mt-2 text-gray-600">Selamat datang di Sistem Informasi Pusmendik</p>
    </div>

    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="Total Siswa"
        :value="dashboardStore.stats.totalStudents"
        subtitle="Siswa aktif"
        :icon="UsersIcon"
        color="primary"
        :trend="{ direction: 'up', value: 12, label: 'dari bulan lalu' }"
      />
      
      <StatCard
        title="Pengumuman"
        :value="dashboardStore.stats.totalAnnouncements"
        subtitle="Pengumuman aktif"
        :icon="SpeakerphoneIcon"
        color="secondary"
        :trend="{ direction: 'up', value: 5, label: 'minggu ini' }"
      />
      
      <StatCard
        title="Dokumen"
        :value="dashboardStore.stats.totalDocuments"
        subtitle="File tersedia"
        :icon="DocumentIcon"
        color="accent"
      />
      
      <StatCard
        title="Rata-rata Nilai"
        :value="dashboardStore.stats.averageGrade"
        subtitle="Semester ini"
        :icon="AcademicCapIcon"
        color="success"
        :trend="{ direction: 'up', value: 2.5, label: 'dari semester lalu' }"
      />
    </div>

    <!-- Charts and Recent Activities -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <!-- Grade Distribution Chart -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Distribusi Nilai</h3>
        <div class="h-64">
          <canvas ref="gradeChartRef"></canvas>
        </div>
      </div>

      <!-- Recent Activities -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Aktivitas Terbaru</h3>
        <div class="space-y-4">
          <div
            v-for="activity in dashboardStore.recentActivities"
            :key="activity.title"
            class="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <div class="w-2 h-2 bg-primary-600 rounded-full"></div>
            <div class="flex-1">
              <p class="text-sm font-medium text-gray-900">{{ activity.title }}</p>
              <p class="text-xs text-gray-500">
                {{ formatDate(activity.date) }} • {{ activity.category }}
              </p>
            </div>
          </div>
          
          <div v-if="dashboardStore.recentActivities.length === 0" class="text-center py-8">
            <p class="text-gray-500">Belum ada aktivitas terbaru</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="bg-white rounded-lg shadow-sm p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Aksi Cepat</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <router-link
          to="/announcements"
          class="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-all group"
        >
          <SpeakerphoneIcon class="h-8 w-8 text-gray-400 group-hover:text-primary-600 mb-2" />
          <span class="text-sm font-medium text-gray-700 group-hover:text-primary-700">
            Buat Pengumuman
          </span>
        </router-link>
        
        <router-link
          to="/schedule"
          class="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-secondary-300 hover:bg-secondary-50 transition-all group"
        >
          <CalendarIcon class="h-8 w-8 text-gray-400 group-hover:text-secondary-600 mb-2" />
          <span class="text-sm font-medium text-gray-700 group-hover:text-secondary-700">
            Tambah Jadwal
          </span>
        </router-link>
        
        <router-link
          to="/documents"
          class="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-accent-300 hover:bg-accent-50 transition-all group"
        >
          <DocumentIcon class="h-8 w-8 text-gray-400 group-hover:text-accent-600 mb-2" />
          <span class="text-sm font-medium text-gray-700 group-hover:text-accent-700">
            Upload Dokumen
          </span>
        </router-link>
        
        <router-link
          to="/grades"
          class="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all group"
        >
          <AcademicCapIcon class="h-8 w-8 text-gray-400 group-hover:text-green-600 mb-2" />
          <span class="text-sm font-medium text-gray-700 group-hover:text-green-700">
            Input Nilai
          </span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, nextTick } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import StatCard from '@/components/Charts/StatCard.vue'
import {
  UsersIcon,
  SpeakerphoneIcon,
  DocumentIcon,
  AcademicCapIcon,
  CalendarIcon
} from '@heroicons/vue/24/outline'
import Chart from 'chart.js/auto'

const dashboardStore = useDashboardStore()
const gradeChartRef = ref<HTMLCanvasElement>()

// Format date untuk tampilan
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

// Initialize grade distribution chart
const initGradeChart = async () => {
  await nextTick()
  if (!gradeChartRef.value || dashboardStore.gradeDistribution.length === 0) return

  new Chart(gradeChartRef.value, {
    type: 'doughnut',
    data: {
      labels: dashboardStore.gradeDistribution.map(item => item.label),
      datasets: [{
        data: dashboardStore.gradeDistribution.map(item => item.value),
        backgroundColor: [
          '#22c55e', // Green for A
          '#3b82f6', // Blue for B
          '#f59e0b', // Yellow for C
          '#f97316', // Orange for D
          '#ef4444'  // Red for E
        ],
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 20
          }
        }
      }
    }
  })
}

onMounted(async () => {
  await Promise.all([
    dashboardStore.fetchStats(),
    dashboardStore.fetchRecentActivities(),
    dashboardStore.fetchGradeDistribution()
  ])
  
  await initGradeChart()
})
</script>