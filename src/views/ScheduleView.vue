<template>
  <div>
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Jadwal & Kegiatan</h1>
        <p class="mt-2 text-gray-600">Kelola jadwal dan kegiatan sekolah</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="btn-primary flex items-center space-x-2"
      >
        <PlusIcon class="h-5 w-5" />
        <span>Tambah Jadwal</span>
      </button>
    </div>

    <!-- Calendar View Toggle -->
    <div class="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center space-x-4">
          <button
            @click="viewMode = 'calendar'"
            :class="viewMode === 'calendar' ? 'btn-primary' : 'bg-gray-200 text-gray-700 px-4 py-2 rounded-lg'"
          >
            Kalender
          </button>
          <button
            @click="viewMode = 'list'"
            :class="viewMode === 'list' ? 'btn-primary' : 'bg-gray-200 text-gray-700 px-4 py-2 rounded-lg'"
          >
            Daftar
          </button>
        </div>
        
        <div class="flex items-center space-x-4">
          <select
            v-model="filters.type"
            class="rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Jenis</option>
            <option value="akademik">Akademik</option>
            <option value="ekstrakurikuler">Ekstrakurikuler</option>
            <option value="rapat">Rapat</option>
            <option value="acara">Acara</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Calendar View -->
    <div v-if="viewMode === 'calendar'" class="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-4">
          <button
            @click="previousMonth"
            class="p-2 text-gray-400 hover:text-gray-600"
          >
            <ChevronLeftIcon class="h-5 w-5" />
          </button>
          <h2 class="text-xl font-semibold text-gray-900">
            {{ formatMonth(currentDate) }}
          </h2>
          <button
            @click="nextMonth"
            class="p-2 text-gray-400 hover:text-gray-600"
          >
            <ChevronRightIcon class="h-5 w-5" />
          </button>
        </div>
        <button
          @click="goToToday"
          class="btn-secondary text-sm"
        >
          Hari Ini
        </button>
      </div>
      
      <!-- Calendar Grid -->
      <div class="grid grid-cols-7 gap-1">
        <div
          v-for="day in ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']"
          :key="day"
          class="p-3 text-center text-sm font-medium text-gray-500 bg-gray-50"
        >
          {{ day }}
        </div>
        
        <div
          v-for="date in calendarDates"
          :key="date.date"
          class="min-h-[100px] p-2 border border-gray-200 bg-white"
          :class="{
            'bg-gray-50 text-gray-400': !date.isCurrentMonth,
            'bg-primary-50': date.isToday
          }"
        >
          <div class="text-sm font-medium mb-1" :class="{ 'text-primary-600': date.isToday }">
            {{ date.day }}
          </div>
          <div class="space-y-1">
            <div
              v-for="event in getEventsForDate(date.date)"
              :key="event.id"
              class="text-xs p-1 rounded truncate cursor-pointer"
              :class="getEventClass(event.type)"
              @click="editSchedule(event)"
            >
              {{ event.title }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- List View -->
    <div v-else class="space-y-4">
      <div
        v-for="schedule in filteredSchedules"
        :key="schedule.id"
        class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 card-hover"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center space-x-3 mb-2">
              <h3 class="text-lg font-semibold text-gray-900">{{ schedule.title }}</h3>
              <span
                :class="getTypeBadgeClass(schedule.type)"
                class="px-2 py-1 rounded-full text-xs font-medium"
              >
                {{ schedule.type }}
              </span>
            </div>
            <p class="text-gray-600 mb-3">{{ schedule.description }}</p>
            <div class="flex items-center space-x-4 text-sm text-gray-500">
              <div class="flex items-center space-x-1">
                <CalendarIcon class="h-4 w-4" />
                <span>{{ formatDate(schedule.date) }}</span>
              </div>
              <div class="flex items-center space-x-1">
                <ClockIcon class="h-4 w-4" />
                <span>{{ schedule.start_time }} - {{ schedule.end_time }}</span>
              </div>
              <div class="flex items-center space-x-1">
                <MapPinIcon class="h-4 w-4" />
                <span>{{ schedule.location }}</span>
              </div>
            </div>
          </div>
          <div class="flex items-center space-x-2 ml-4">
            <button
              @click="editSchedule(schedule)"
              class="text-gray-400 hover:text-primary-600 p-2"
              title="Edit"
            >
              <PencilIcon class="h-5 w-5" />
            </button>
            <button
              @click="deleteSchedule(schedule.id)"
              class="text-gray-400 hover:text-red-600 p-2"
              title="Hapus"
            >
              <TrashIcon class="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="filteredSchedules.length === 0" class="text-center py-12">
        <CalendarIcon class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">Tidak ada jadwal</h3>
        <p class="mt-1 text-sm text-gray-500">Mulai dengan membuat jadwal pertama Anda.</p>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div
      v-if="showCreateModal || showEditModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="closeModal"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form @submit.prevent="saveSchedule">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Judul</label>
                <input
                  v-model="form.title"
                  type="text"
                  required
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                ></textarea>
              </div>
              
              <div class="grid grid-cols-1 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
                  <input
                    v-model="form.date"
                    type="date"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Jam Mulai</label>
                  <input
                    v-model="form.start_time"
                    type="time"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Jam Selesai</label>
                  <input
                    v-model="form.end_time"
                    type="time"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Lokasi</label>
                  <input
                    v-model="form.location"
                    type="text"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Jenis</label>
                  <select
                    v-model="form.type"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="akademik">Akademik</option>
                    <option value="ekstrakurikuler">Ekstrakurikuler</option>
                    <option value="rapat">Rapat</option>
                    <option value="acara">Acara</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                class="w-full inline-flex justify-center btn-primary sm:ml-3 sm:w-auto"
              >
                {{ showEditModal ? 'Update' : 'Simpan' }}
              </button>
              <button
                type="button"
                @click="closeModal"
                class="mt-3 w-full inline-flex justify-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 sm:mt-0 sm:w-auto"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/auth'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MapPinIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const schedules = ref([])
const viewMode = ref('calendar')
const currentDate = ref(new Date())
const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingId = ref(null)

const filters = reactive({
  type: ''
})

const form = reactive({
  title: '',
  description: '',
  date: '',
  start_time: '',
  end_time: '',
  location: '',
  type: 'akademik'
})

// Computed properties
const filteredSchedules = computed(() => {
  return schedules.value.filter(schedule => {
    return !filters.type || schedule.type === filters.type
  })
})

const calendarDates = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const today = new Date()
  
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDate = new Date(firstDay)
  startDate.setDate(startDate.getDate() - firstDay.getDay())
  
  const dates = []
  const currentDateLoop = new Date(startDate)
  
  for (let i = 0; i < 42; i++) {
    dates.push({
      date: new Date(currentDateLoop).toISOString().split('T')[0],
      day: currentDateLoop.getDate(),
      isCurrentMonth: currentDateLoop.getMonth() === month,
      isToday: currentDateLoop.toDateString() === today.toDateString()
    })
    currentDateLoop.setDate(currentDateLoop.getDate() + 1)
  }
  
  return dates
})

// Helper functions
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatMonth = (date: Date) => {
  return date.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric'
  })
}

const getTypeBadgeClass = (type: string) => {
  const classes = {
    akademik: 'bg-blue-100 text-blue-800',
    ekstrakurikuler: 'bg-green-100 text-green-800',
    rapat: 'bg-purple-100 text-purple-800',
    acara: 'bg-orange-100 text-orange-800'
  }
  return classes[type] || classes.akademik
}

const getEventClass = (type: string) => {
  const classes = {
    akademik: 'bg-blue-200 text-blue-800',
    ekstrakurikuler: 'bg-green-200 text-green-800',
    rapat: 'bg-purple-200 text-purple-800',
    acara: 'bg-orange-200 text-orange-800'
  }
  return classes[type] || classes.akademik
}

const getEventsForDate = (date: string) => {
  return schedules.value.filter(schedule => schedule.date === date)
}

// Calendar navigation
const previousMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}

const goToToday = () => {
  currentDate.value = new Date()
}

// CRUD Functions
const fetchSchedules = async () => {
  const { data, error } = await supabase
    .from('schedules')
    .select('*')
    .order('date', { ascending: true })

  if (!error && data) {
    schedules.value = data
  }
}

const saveSchedule = async () => {
  try {
    const scheduleData = {
      ...form,
      created_by: authStore.user?.id
    }

    if (showEditModal.value && editingId.value) {
      const { error } = await supabase
        .from('schedules')
        .update(scheduleData)
        .eq('id', editingId.value)
      
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('schedules')
        .insert([scheduleData])
      
      if (error) throw error
    }

    await fetchSchedules()
    closeModal()
  } catch (error) {
    console.error('Error saving schedule:', error)
    alert('Gagal menyimpan jadwal')
  }
}

const editSchedule = (schedule: any) => {
  Object.assign(form, schedule)
  editingId.value = schedule.id
  showEditModal.value = true
}

const deleteSchedule = async (id: string) => {
  if (confirm('Apakah Anda yakin ingin menghapus jadwal ini?')) {
    const { error } = await supabase
      .from('schedules')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchSchedules()
    } else {
      alert('Gagal menghapus jadwal')
    }
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  editingId.value = null
  Object.assign(form, {
    title: '',
    description: '',
    date: '',
    start_time: '',
    end_time: '',
    location: '',
    type: 'akademik'
  })
}

onMounted(() => {
  fetchSchedules()
})
</script>