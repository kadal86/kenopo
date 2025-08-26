<template>
  <div>
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Data Siswa</h1>
        <p class="mt-2 text-gray-600">Kelola data siswa dan informasi akademik</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="btn-primary flex items-center space-x-2"
      >
        <PlusIcon class="h-5 w-5" />
        <span>Tambah Siswa</span>
      </button>
    </div>

    <!-- Filter dan Search -->
    <div class="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pencarian</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Cari nama atau NIS..."
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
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
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin</label>
          <select
            v-model="filters.gender"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </div>
        <div class="flex items-end">
          <button
            @click="exportStudents"
            class="btn-secondary flex items-center space-x-2"
          >
            <ArrowDownTrayIcon class="h-5 w-5" />
            <span>Export Data</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Students Table -->
    <div class="bg-white rounded-lg shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Siswa
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Kelas
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Jenis Kelamin
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tanggal Lahir
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Kontak
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="student in filteredStudents"
              :key="student.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4">
                <div class="flex items-center">
                  <div class="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center mr-4">
                    <span class="text-white font-medium text-sm">
                      {{ student.name.charAt(0) }}
                    </span>
                  </div>
                  <div>
                    <div class="text-sm font-medium text-gray-900">
                      {{ student.name }}
                    </div>
                    <div class="text-sm text-gray-500">
                      NIS: {{ student.nis }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                  {{ student.class }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-900">
                <span :class="student.gender === 'L' ? 'text-blue-600' : 'text-pink-600'">
                  {{ student.gender === 'L' ? 'Laki-laki' : 'Perempuan' }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                {{ formatDate(student.birth_date) }}
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-900">{{ student.phone || '-' }}</div>
                <div class="text-sm text-gray-500">Ortu: {{ student.parent_phone }}</div>
              </td>
              <td class="px-6 py-4 text-center">
                <div class="flex items-center justify-center space-x-2">
                  <button
                    @click="viewStudentGrades(student)"
                    class="text-gray-400 hover:text-green-600 p-1"
                    title="Lihat Nilai"
                  >
                    <AcademicCapIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="editStudent(student)"
                    class="text-gray-400 hover:text-primary-600 p-1"
                    title="Edit"
                  >
                    <PencilIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="deleteStudent(student.id)"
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
      <div v-if="filteredStudents.length === 0" class="text-center py-12">
        <UsersIcon class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">Tidak ada data siswa</h3>
        <p class="mt-1 text-sm text-gray-500">Mulai dengan menambahkan siswa pertama.</p>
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
          <form @submit.prevent="saveStudent">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 class="text-lg font-medium text-gray-900 mb-4">
                {{ showEditModal ? 'Edit Data Siswa' : 'Tambah Siswa Baru' }}
              </h3>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">NIS</label>
                  <input
                    v-model="form.nis"
                    type="text"
                    required
                    :disabled="showEditModal"
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap</label>
                  <input
                    v-model="form.name"
                    type="text"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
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
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin</label>
                  <select
                    v-model="form.gender"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Pilih</option>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Tanggal Lahir</label>
                  <input
                    v-model="form.birth_date"
                    type="date"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Alamat</label>
                <textarea
                  v-model="form.address"
                  rows="3"
                  required
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                ></textarea>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">No. HP Siswa</label>
                  <input
                    v-model="form.phone"
                    type="tel"
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">No. HP Orang Tua</label>
                  <input
                    v-model="form.parent_phone"
                    type="tel"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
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

    <!-- Student Grades Modal -->
    <div
      v-if="showGradesModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="showGradesModal = false"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-lg font-medium text-gray-900">
                Nilai Siswa: {{ selectedStudent?.name }}
              </h3>
              <button
                @click="showGradesModal = false"
                class="text-gray-400 hover:text-gray-500"
              >
                <XMarkIcon class="h-6 w-6" />
              </button>
            </div>
            
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mata Pelajaran</th>
                    <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">UTS</th>
                    <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">UAS</th>
                    <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Tugas</th>
                    <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Nilai Akhir</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="grade in studentGrades" :key="grade.id">
                    <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ grade.subject }}</td>
                    <td class="px-6 py-4 text-center text-sm text-gray-900">{{ grade.uts }}</td>
                    <td class="px-6 py-4 text-center text-sm text-gray-900">{{ grade.uas }}</td>
                    <td class="px-6 py-4 text-center text-sm text-gray-900">{{ grade.tugas }}</td>
                    <td class="px-6 py-4 text-center">
                      <span class="text-sm font-bold" :class="getScoreColor(grade.final_grade)">
                        {{ grade.final_grade }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              
              <div v-if="studentGrades.length === 0" class="text-center py-8">
                <p class="text-gray-500">Belum ada data nilai untuk siswa ini</p>
              </div>
            </div>
          </div>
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
  UsersIcon,
  AcademicCapIcon,
  ArrowDownTrayIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const students = ref([])
const studentGrades = ref([])
const selectedStudent = ref(null)
const showCreateModal = ref(false)
const showEditModal = ref(false)
const showGradesModal = ref(false)
const editingId = ref(null)

const filters = reactive({
  search: '',
  class: '',
  gender: ''
})

const form = reactive({
  nis: '',
  name: '',
  class: '',
  gender: '',
  birth_date: '',
  address: '',
  phone: '',
  parent_phone: ''
})

// Computed properties
const filteredStudents = computed(() => {
  return students.value.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(filters.search.toLowerCase()) ||
                         student.nis.toLowerCase().includes(filters.search.toLowerCase())
    const matchesClass = !filters.class || student.class === filters.class
    const matchesGender = !filters.gender || student.gender === filters.gender

    return matchesSearch && matchesClass && matchesGender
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

const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-blue-600'
  if (score >= 70) return 'text-yellow-600'
  if (score >= 60) return 'text-orange-600'
  return 'text-red-600'
}

// CRUD Functions
const fetchStudents = async () => {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('name', { ascending: true })

  if (!error && data) {
    students.value = data
  }
}

const saveStudent = async () => {
  try {
    if (showEditModal.value && editingId.value) {
      const { error } = await supabase
        .from('students')
        .update(form)
        .eq('id', editingId.value)
      
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('students')
        .insert([form])
      
      if (error) throw error
    }

    await fetchStudents()
    closeModal()
  } catch (error) {
    console.error('Error saving student:', error)
    alert('Gagal menyimpan data siswa')
  }
}

const editStudent = (student: any) => {
  Object.assign(form, student)
  editingId.value = student.id
  showEditModal.value = true
}

const deleteStudent = async (id: string) => {
  if (confirm('Apakah Anda yakin ingin menghapus data siswa ini?')) {
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchStudents()
    } else {
      alert('Gagal menghapus data siswa')
    }
  }
}

const viewStudentGrades = async (student: any) => {
  selectedStudent.value = student
  
  const { data, error } = await supabase
    .from('grades')
    .select('*')
    .eq('student_id', student.id)
    .order('subject', { ascending: true })

  if (!error && data) {
    studentGrades.value = data
  }
  
  showGradesModal.value = true
}

const exportStudents = () => {
  // Simple CSV export
  const headers = ['NIS', 'Nama', 'Kelas', 'Jenis Kelamin', 'Tanggal Lahir', 'Alamat', 'HP Siswa', 'HP Orang Tua']
  const csvContent = [
    headers.join(','),
    ...filteredStudents.value.map(student => [
      student.nis,
      `"${student.name}"`,
      student.class,
      student.gender === 'L' ? 'Laki-laki' : 'Perempuan',
      student.birth_date,
      `"${student.address}"`,
      student.phone || '',
      student.parent_phone
    ].join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `data-siswa-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  editingId.value = null
  Object.assign(form, {
    nis: '',
    name: '',
    class: '',
    gender: '',
    birth_date: '',
    address: '',
    phone: '',
    parent_phone: ''
  })
}

onMounted(() => {
  fetchStudents()
})
</script>