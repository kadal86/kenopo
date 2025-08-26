<template>
  <div>
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Jadwal Pengawas Ujian</h1>
        <p class="mt-2 text-gray-600">Kelola jadwal pengawas ruang ujian</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="btn-primary flex items-center space-x-2"
      >
        <PlusIcon class="h-5 w-5" />
        <span>Tambah Jadwal Pengawas</span>
      </button>
    </div>

    <!-- Filter dan Search -->
    <div class="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Tanggal Ujian</label>
          <input
            v-model="filters.exam_date"
            type="date"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Ruangan</label>
          <select
            v-model="filters.room_id"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Ruangan</option>
            <option v-for="room in rooms" :key="room.id" :value="room.id">
              {{ room.room_name }} ({{ room.room_code }})
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pengawas</label>
          <select
            v-model="filters.supervisor_id"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Pengawas</option>
            <option v-for="supervisor in supervisors" :key="supervisor.id" :value="supervisor.id">
              {{ supervisor.full_name }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Mata Pelajaran</label>
          <select
            v-model="filters.subject"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Mapel</option>
            <option value="Matematika">Matematika</option>
            <option value="Bahasa Indonesia">Bahasa Indonesia</option>
            <option value="Bahasa Inggris">Bahasa Inggris</option>
            <option value="Fisika">Fisika</option>
            <option value="Kimia">Kimia</option>
            <option value="Biologi">Biologi</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
          <select
            v-model="filters.class"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Kelas</option>
            <option value="10-A">10-A</option>
            <option value="10-B">10-B</option>
            <option value="11-A">11-A</option>
            <option value="11-B">11-B</option>
            <option value="12-A">12-A</option>
            <option value="12-B">12-B</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Exam Supervisors Table -->
    <div class="bg-white rounded-lg shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ujian
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tanggal & Waktu
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ruangan
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Pengawas
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Kelas
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="examSupervisor in filteredExamSupervisors"
              :key="examSupervisor.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4">
                <div>
                  <div class="text-sm font-medium text-gray-900">
                    {{ examSupervisor.exam_name }}
                  </div>
                  <div class="text-sm text-gray-500">
                    {{ examSupervisor.subject }}
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-900">
                  {{ formatDate(examSupervisor.exam_date) }}
                </div>
                <div class="text-sm text-gray-500">
                  {{ examSupervisor.exam_time_start }} - {{ examSupervisor.exam_time_end }}
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900">
                  {{ getRoomName(examSupervisor.room_id) }}
                </div>
                <div class="text-sm text-gray-500">
                  {{ getRoomCode(examSupervisor.room_id) }}
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900">
                  {{ getSupervisorName(examSupervisor.supervisor_id) }}
                </div>
              </td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                  {{ examSupervisor.class }}
                </span>
              </td>
              <td class="px-6 py-4 text-center">
                <div class="flex items-center justify-center space-x-2">
                  <button
                    @click="editExamSupervisor(examSupervisor)"
                    class="text-gray-400 hover:text-primary-600 p-1"
                    title="Edit"
                  >
                    <PencilIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="deleteExamSupervisor(examSupervisor.id)"
                    class="text-gray-400 hover:text-red-600 p-1"
                    title="Hapus"
                  >
                    <TrashIcon class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty state -->
      <div v-if="filteredExamSupervisors.length === 0" class="text-center py-12">
        <ClipboardDocumentCheckIcon class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">Tidak ada jadwal pengawas</h3>
        <p class="mt-1 text-sm text-gray-500">Mulai dengan menambahkan jadwal pengawas ujian.</p>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div
      v-if="showCreateModal || showEditModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="closeModal"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form @submit.prevent="saveExamSupervisor">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 class="text-lg font-medium text-gray-900 mb-4">
                {{ showEditModal ? 'Edit Jadwal Pengawas' : 'Tambah Jadwal Pengawas' }}
              </h3>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Nama Ujian</label>
                <input
                  v-model="form.exam_name"
                  type="text"
                  required
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Mata Pelajaran</label>
                  <select
                    v-model="form.subject"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Pilih Mata Pelajaran</option>
                    <option value="Matematika">Matematika</option>
                    <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                    <option value="Bahasa Inggris">Bahasa Inggris</option>
                    <option value="Fisika">Fisika</option>
                    <option value="Kimia">Kimia</option>
                    <option value="Biologi">Biologi</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
                  <select
                    v-model="form.class"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Pilih Kelas</option>
                    <option value="10-A">10-A</option>
                    <option value="10-B">10-B</option>
                    <option value="11-A">11-A</option>
                    <option value="11-B">11-B</option>
                    <option value="12-A">12-A</option>
                    <option value="12-B">12-B</option>
                  </select>
                </div>
              </div>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Tanggal Ujian</label>
                <input
                  v-model="form.exam_date"
                  type="date"
                  required
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Jam Mulai</label>
                  <input
                    v-model="form.exam_time_start"
                    type="time"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Jam Selesai</label>
                  <input
                    v-model="form.exam_time_end"
                    type="time"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Ruangan</label>
                  <select
                    v-model="form.room_id"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Pilih Ruangan</option>
                    <option v-for="room in rooms" :key="room.id" :value="room.id">
                      {{ room.room_name }} ({{ room.room_code }})
                    </option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Pengawas</label>
                  <select
                    v-model="form.supervisor_id"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Pilih Pengawas</option>
                    <option v-for="supervisor in supervisors" :key="supervisor.id" :value="supervisor.id">
                      {{ supervisor.full_name }}
                    </option>
                  </select>
                </div>
              </div>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Catatan</label>
                <textarea
                  v-model="form.notes"
                  rows="3"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                ></textarea>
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
  ClipboardDocumentCheckIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const examSupervisors = ref([])
const rooms = ref([])
const supervisors = ref([])
const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingId = ref(null)

const filters = reactive({
  exam_date: '',
  room_id: '',
  supervisor_id: '',
  subject: '',
  class: ''
})

const form = reactive({
  exam_name: '',
  exam_date: '',
  exam_time_start: '',
  exam_time_end: '',
  room_id: '',
  supervisor_id: '',
  subject: '',
  class: '',
  notes: ''
})

// Computed properties
const filteredExamSupervisors = computed(() => {
  return examSupervisors.value.filter(examSupervisor => {
    const matchesDate = !filters.exam_date || examSupervisor.exam_date === filters.exam_date
    const matchesRoom = !filters.room_id || examSupervisor.room_id === filters.room_id
    const matchesSupervisor = !filters.supervisor_id || examSupervisor.supervisor_id === filters.supervisor_id
    const matchesSubject = !filters.subject || examSupervisor.subject === filters.subject
    const matchesClass = !filters.class || examSupervisor.class === filters.class

    return matchesDate && matchesRoom && matchesSupervisor && matchesSubject && matchesClass
  })
})

// Helper functions
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const getRoomName = (roomId: string) => {
  const room = rooms.value.find(r => r.id === roomId)
  return room?.room_name || 'Unknown'
}

const getRoomCode = (roomId: string) => {
  const room = rooms.value.find(r => r.id === roomId)
  return room?.room_code || 'Unknown'
}

const getSupervisorName = (supervisorId: string) => {
  const supervisor = supervisors.value.find(s => s.id === supervisorId)
  return supervisor?.full_name || 'Unknown'
}

// CRUD Functions
const fetchExamSupervisors = async () => {
  const { data, error } = await supabase
    .from('exam_supervisors')
    .select('*')
    .order('exam_date', { ascending: true })
    .order('exam_time_start', { ascending: true })

  if (!error && data) {
    examSupervisors.value = data
  }
}

const fetchRooms = async () => {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('status', 'aktif')
    .order('room_name', { ascending: true })

  if (!error && data) {
    rooms.value = data
  }
}

const fetchSupervisors = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['admin', 'staff'])
    .order('full_name', { ascending: true })

  if (!error && data) {
    supervisors.value = data
  }
}

const saveExamSupervisor = async () => {
  try {
    const examSupervisorData = {
      ...form,
      created_by: authStore.user?.id
    }

    if (showEditModal.value && editingId.value) {
      const { error } = await supabase
        .from('exam_supervisors')
        .update(examSupervisorData)
        .eq('id', editingId.value)
      
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('exam_supervisors')
        .insert([examSupervisorData])
      
      if (error) throw error
    }

    await fetchExamSupervisors()
    closeModal()
  } catch (error) {
    console.error('Error saving exam supervisor:', error)
    alert('Gagal menyimpan jadwal pengawas')
  }
}

const editExamSupervisor = (examSupervisor: any) => {
  Object.assign(form, examSupervisor)
  editingId.value = examSupervisor.id
  showEditModal.value = true
}

const deleteExamSupervisor = async (id: string) => {
  if (confirm('Apakah Anda yakin ingin menghapus jadwal pengawas ini?')) {
    const { error } = await supabase
      .from('exam_supervisors')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchExamSupervisors()
    } else {
      alert('Gagal menghapus jadwal pengawas')
    }
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  editingId.value = null
  Object.assign(form, {
    exam_name: '',
    exam_date: '',
    exam_time_start: '',
    exam_time_end: '',
    room_id: '',
    supervisor_id: '',
    subject: '',
    class: '',
    notes: ''
  })
}

onMounted(() => {
  fetchExamSupervisors()
  fetchRooms()
  fetchSupervisors()
})
</script>