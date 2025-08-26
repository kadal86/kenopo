<template>
  <div>
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Nilai Siswa</h1>
        <p class="mt-2 text-gray-600">Kelola nilai dan rapor siswa</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="btn-primary flex items-center space-x-2"
      >
        <PlusIcon class="h-5 w-5" />
        <span>Input Nilai</span>
      </button>
    </div>

    <!-- Filter dan Search -->
    <div class="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pencarian Siswa</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Cari nama siswa..."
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
          <label class="block text-sm font-medium text-gray-700 mb-2">Semester</label>
          <select
            v-model="filters.semester"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Semester</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Tahun</label>
          <select
            v-model="filters.year"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Tahun</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Grades Table -->
    <div class="bg-white rounded-lg shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Siswa
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Mata Pelajaran
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                UTS
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                UAS
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tugas
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nilai Akhir
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Grade
              </th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="grade in filteredGrades"
              :key="`${grade.student_id}-${grade.subject}`"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4">
                <div>
                  <div class="text-sm font-medium text-gray-900">
                    {{ getStudentName(grade.student_id) }}
                  </div>
                  <div class="text-sm text-gray-500">
                    {{ getStudentClass(grade.student_id) }}
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-900">
                {{ grade.subject }}
              </td>
              <td class="px-6 py-4 text-center">
                <span class="text-sm font-medium" :class="getScoreColor(grade.uts)">
                  {{ grade.uts }}
                </span>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="text-sm font-medium" :class="getScoreColor(grade.uas)">
                  {{ grade.uas }}
                </span>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="text-sm font-medium" :class="getScoreColor(grade.tugas)">
                  {{ grade.tugas }}
                </span>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="text-sm font-bold text-lg" :class="getScoreColor(grade.final_grade)">
                  {{ grade.final_grade }}
                </span>
              </td>
              <td class="px-6 py-4 text-center">
                <span
                  :class="getGradeBadgeClass(grade.final_grade)"
                  class="px-2 py-1 rounded-full text-xs font-bold"
                >
                  {{ getGradeLetter(grade.final_grade) }}
                </span>
              </td>
              <td class="px-6 py-4 text-center">
                <div class="flex items-center justify-center space-x-2">
                  <button
                    @click="editGrade(grade)"
                    class="text-gray-400 hover:text-primary-600 p-1"
                    title="Edit"
                  >
                    <PencilIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="deleteGrade(grade.id)"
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
      <div v-if="filteredGrades.length === 0" class="text-center py-12">
        <AcademicCapIcon class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">Tidak ada data nilai</h3>
        <p class="mt-1 text-sm text-gray-500">Mulai dengan menginput nilai siswa.</p>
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
          <form @submit.prevent="saveGrade">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 class="text-lg font-medium text-gray-900 mb-4">
                {{ showEditModal ? 'Edit Nilai' : 'Input Nilai Baru' }}
              </h3>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Siswa</label>
                <select
                  v-model="form.student_id"
                  required
                  :disabled="showEditModal"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                >
                  <option value="">Pilih Siswa</option>
                  <option
                    v-for="student in students"
                    :key="student.id"
                    :value="student.id"
                  >
                    {{ student.name }} - {{ student.class }}
                  </option>
                </select>
              </div>
              
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Mata Pelajaran</label>
                  <select
                    v-model="form.subject"
                    required
                    :disabled="showEditModal"
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Pilih Mapel</option>
                    <option value="Matematika">Matematika</option>
                    <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                    <option value="Bahasa Inggris">Bahasa Inggris</option>
                    <option value="Fisika">Fisika</option>
                    <option value="Kimia">Kimia</option>
                    <option value="Biologi">Biologi</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Semester</label>
                  <select
                    v-model="form.semester"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                  </select>
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Tahun</label>
                  <select
                    v-model="form.year"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                  </select>
                </div>
              </div>
              
              <div class="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nilai UTS (0-100)</label>
                  <input
                    v-model.number="form.uts"
                    type="number"
                    min="0"
                    max="100"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    @input="calculateFinalGrade"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nilai UAS (0-100)</label>
                  <input
                    v-model.number="form.uas"
                    type="number"
                    min="0"
                    max="100"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    @input="calculateFinalGrade"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nilai Tugas (0-100)</label>
                  <input
                    v-model.number="form.tugas"
                    type="number"
                    min="0"
                    max="100"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    @input="calculateFinalGrade"
                  />
                </div>
              </div>
              
              <div class="mb-4 p-4 bg-gray-50 rounded-lg">
                <div class="flex justify-between items-center">
                  <span class="text-sm font-medium text-gray-700">Nilai Akhir:</span>
                  <div class="text-right">
                    <span class="text-2xl font-bold" :class="getScoreColor(form.final_grade)">
                      {{ form.final_grade }}
                    </span>
                    <div class="mt-1">
                      <span
                        :class="getGradeBadgeClass(form.final_grade)"
                        class="px-2 py-1 rounded-full text-xs font-bold"
                      >
                        {{ getGradeLetter(form.final_grade) }}
                      </span>
                    </div>
                  </div>
                </div>
                <p class="text-xs text-gray-500 mt-2">
                  Formula: (UTS × 30%) + (UAS × 40%) + (Tugas × 30%)
                </p>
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
  AcademicCapIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const grades = ref([])
const students = ref([])
const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingId = ref(null)

const filters = reactive({
  search: '',
  class: '',
  subject: '',
  semester: '',
  year: ''
})

const form = reactive({
  student_id: '',
  subject: '',
  semester: 1,
  year: 2024,
  uts: 0,
  uas: 0,
  tugas: 0,
  final_grade: 0
})

// Computed properties
const filteredGrades = computed(() => {
  return grades.value.filter(grade => {
    const student = students.value.find(s => s.id === grade.student_id)
    const matchesSearch = !filters.search || 
                         (student?.name.toLowerCase().includes(filters.search.toLowerCase()))
    const matchesClass = !filters.class || (student?.class === filters.class)
    const matchesSubject = !filters.subject || grade.subject === filters.subject
    const matchesSemester = !filters.semester || grade.semester.toString() === filters.semester
    const matchesYear = !filters.year || grade.year.toString() === filters.year

    return matchesSearch && matchesClass && matchesSubject && matchesSemester && matchesYear
  })
})

// Helper functions
const getStudentName = (studentId: string) => {
  const student = students.value.find(s => s.id === studentId)
  return student?.name || 'Unknown'
}

const getStudentClass = (studentId: string) => {
  const student = students.value.find(s => s.id === studentId)
  return student?.class || 'Unknown'
}

const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-blue-600'
  if (score >= 70) return 'text-yellow-600'
  if (score >= 60) return 'text-orange-600'
  return 'text-red-600'
}

const getGradeLetter = (score: number) => {
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 70) return 'C'
  if (score >= 60) return 'D'
  return 'E'
}

const getGradeBadgeClass = (score: number) => {
  if (score >= 90) return 'bg-green-100 text-green-800'
  if (score >= 80) return 'bg-blue-100 text-blue-800'
  if (score >= 70) return 'bg-yellow-100 text-yellow-800'
  if (score >= 60) return 'bg-orange-100 text-orange-800'
  return 'bg-red-100 text-red-800'
}

const calculateFinalGrade = () => {
  // Formula: UTS 30%, UAS 40%, Tugas 30%
  const finalGrade = (form.uts * 0.3) + (form.uas * 0.4) + (form.tugas * 0.3)
  form.final_grade = Math.round(finalGrade * 100) / 100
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

const fetchGrades = async () => {
  const { data, error } = await supabase
    .from('grades')
    .select('*')
    .order('created_at', { ascending: false })

  if (!error && data) {
    grades.value = data
  }
}

const saveGrade = async () => {
  try {
    const gradeData = {
      ...form,
      created_by: authStore.user?.id
    }

    if (showEditModal.value && editingId.value) {
      const { error } = await supabase
        .from('grades')
        .update(gradeData)
        .eq('id', editingId.value)
      
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('grades')
        .insert([gradeData])
      
      if (error) throw error
    }

    await fetchGrades()
    closeModal()
  } catch (error) {
    console.error('Error saving grade:', error)
    alert('Gagal menyimpan nilai')
  }
}

const editGrade = (grade: any) => {
  Object.assign(form, grade)
  editingId.value = grade.id
  showEditModal.value = true
}

const deleteGrade = async (id: string) => {
  if (confirm('Apakah Anda yakin ingin menghapus nilai ini?')) {
    const { error } = await supabase
      .from('grades')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchGrades()
    } else {
      alert('Gagal menghapus nilai')
    }
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  editingId.value = null
  Object.assign(form, {
    student_id: '',
    subject: '',
    semester: 1,
    year: 2024,
    uts: 0,
    uas: 0,
    tugas: 0,
    final_grade: 0
  })
}

onMounted(() => {
  fetchStudents()
  fetchGrades()
})
</script>