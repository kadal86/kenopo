<template>
  <div>
    <!-- Page Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Profil Lembaga</h1>
      <p class="mt-2 text-gray-600">Informasi lengkap tentang lembaga</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Main Profile Information -->
      <div class="lg:col-span-2 space-y-8">
        <!-- Basic Info -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex justify-between items-start mb-6">
            <h2 class="text-xl font-semibold text-gray-900">Informasi Dasar</h2>
            <button
              @click="editMode.basic = !editMode.basic"
              class="btn-secondary text-sm"
            >
              {{ editMode.basic ? 'Batal' : 'Edit' }}
            </button>
          </div>

          <form v-if="editMode.basic" @submit.prevent="updateBasicInfo" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Nama Lembaga</label>
                <input
                  v-model="basicInfo.name"
                  type="text"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Jenis Lembaga</label>
                <select
                  v-model="basicInfo.type"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                >
                  <option value="SMA">SMA</option>
                  <option value="SMK">SMK</option>
                  <option value="SMP">SMP</option>
                  <option value="SD">SD</option>
                </select>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
              <textarea
                v-model="basicInfo.description"
                rows="4"
                class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              ></textarea>
            </div>
            
            <div class="flex justify-end space-x-3">
              <button type="button" @click="editMode.basic = false" class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                Batal
              </button>
              <button type="submit" class="btn-primary">
                Simpan
              </button>
            </div>
          </form>

          <div v-else class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="text-sm font-medium text-gray-500">Nama Lembaga</h3>
                <p class="mt-1 text-lg font-semibold text-gray-900">{{ basicInfo.name }}</p>
              </div>
              <div>
                <h3 class="text-sm font-medium text-gray-500">Jenis Lembaga</h3>
                <p class="mt-1 text-lg font-semibold text-gray-900">{{ basicInfo.type }}</p>
              </div>
            </div>
            <div>
              <h3 class="text-sm font-medium text-gray-500">Deskripsi</h3>
              <p class="mt-1 text-gray-900">{{ basicInfo.description }}</p>
            </div>
          </div>
        </div>

        <!-- Contact Information -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex justify-between items-start mb-6">
            <h2 class="text-xl font-semibold text-gray-900">Informasi Kontak</h2>
            <button
              @click="editMode.contact = !editMode.contact"
              class="btn-secondary text-sm"
            >
              {{ editMode.contact ? 'Batal' : 'Edit' }}
            </button>
          </div>

          <form v-if="editMode.contact" @submit.prevent="updateContactInfo" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Alamat Lengkap</label>
              <textarea
                v-model="contactInfo.address"
                rows="3"
                class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              ></textarea>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Nomor Telepon</label>
                <input
                  v-model="contactInfo.phone"
                  type="tel"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  v-model="contactInfo.email"
                  type="email"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Website</label>
                <input
                  v-model="contactInfo.website"
                  type="url"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">NPSN</label>
                <input
                  v-model="contactInfo.npsn"
                  type="text"
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </div>
            
            <div class="flex justify-end space-x-3">
              <button type="button" @click="editMode.contact = false" class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                Batal
              </button>
              <button type="submit" class="btn-primary">
                Simpan
              </button>
            </div>
          </form>

          <div v-else class="space-y-4">
            <div>
              <h3 class="text-sm font-medium text-gray-500 flex items-center">
                <MapPinIcon class="h-4 w-4 mr-1" />
                Alamat
              </h3>
              <p class="mt-1 text-gray-900">{{ contactInfo.address }}</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="text-sm font-medium text-gray-500 flex items-center">
                  <PhoneIcon class="h-4 w-4 mr-1" />
                  Telepon
                </h3>
                <p class="mt-1 text-gray-900">{{ contactInfo.phone }}</p>
              </div>
              <div>
                <h3 class="text-sm font-medium text-gray-500 flex items-center">
                  <AtSymbolIcon class="h-4 w-4 mr-1" />
                  Email
                </h3>
                <p class="mt-1 text-gray-900">{{ contactInfo.email }}</p>
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="text-sm font-medium text-gray-500 flex items-center">
                  <GlobeAltIcon class="h-4 w-4 mr-1" />
                  Website
                </h3>
                <a :href="contactInfo.website" target="_blank" class="mt-1 text-primary-600 hover:text-primary-700">
                  {{ contactInfo.website }}
                </a>
              </div>
              <div>
                <h3 class="text-sm font-medium text-gray-500">NPSN</h3>
                <p class="mt-1 text-gray-900">{{ contactInfo.npsn }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Statistics Overview -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Statistik Lembaga</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div class="text-center">
              <div class="text-3xl font-bold text-primary-600">{{ stats.totalStudents }}</div>
              <div class="text-sm text-gray-500 mt-1">Total Siswa</div>
            </div>
            <div class="text-center">
              <div class="text-3xl font-bold text-secondary-600">{{ stats.totalTeachers }}</div>
              <div class="text-sm text-gray-500 mt-1">Total Guru</div>
            </div>
            <div class="text-center">
              <div class="text-3xl font-bold text-accent-600">{{ stats.totalClasses }}</div>
              <div class="text-sm text-gray-500 mt-1">Total Kelas</div>
            </div>
            <div class="text-center">
              <div class="text-3xl font-bold text-green-600">{{ stats.averageGrade }}</div>
              <div class="text-sm text-gray-500 mt-1">Rata-rata Nilai</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-8">
        <!-- User Profile -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Profil Pengguna</h2>
          <div class="text-center">
            <div class="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-white font-bold text-2xl">
                {{ authStore.profile?.full_name?.charAt(0) || 'U' }}
              </span>
            </div>
            <h3 class="text-lg font-semibold text-gray-900">
              {{ authStore.profile?.full_name || 'User' }}
            </h3>
            <p class="text-sm text-gray-500 capitalize">{{ authStore.profile?.role || 'Staff' }}</p>
            <p class="text-sm text-gray-400 mt-1">{{ authStore.user?.email }}</p>
          </div>
          
          <div class="mt-6 pt-6 border-t border-gray-200">
            <button
              @click="showChangePasswordModal = true"
              class="w-full btn-secondary text-sm"
            >
              Ubah Password
            </button>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Aksi Cepat</h2>
          <div class="space-y-3">
            <router-link
              to="/announcements"
              class="flex items-center p-3 rounded-lg border hover:bg-gray-50 transition-colors"
            >
              <SpeakerphoneIcon class="h-5 w-5 text-gray-400 mr-3" />
              <span class="text-sm font-medium text-gray-700">Kelola Pengumuman</span>
            </router-link>
            
            <router-link
              to="/schedule"
              class="flex items-center p-3 rounded-lg border hover:bg-gray-50 transition-colors"
            >
              <CalendarIcon class="h-5 w-5 text-gray-400 mr-3" />
              <span class="text-sm font-medium text-gray-700">Kelola Jadwal</span>
            </router-link>
            
            <router-link
              to="/documents"
              class="flex items-center p-3 rounded-lg border hover:bg-gray-50 transition-colors"
            >
              <DocumentIcon class="h-5 w-5 text-gray-400 mr-3" />
              <span class="text-sm font-medium text-gray-700">Kelola Dokumen</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Change Password Modal -->
    <div
      v-if="showChangePasswordModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="showChangePasswordModal = false"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form @submit.prevent="changePassword">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 class="text-lg font-medium text-gray-900 mb-4">Ubah Password</h3>
              
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Password Lama</label>
                  <input
                    v-model="passwordForm.currentPassword"
                    type="password"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Password Baru</label>
                  <input
                    v-model="passwordForm.newPassword"
                    type="password"
                    required
                    minlength="6"
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Konfirmasi Password Baru</label>
                  <input
                    v-model="passwordForm.confirmPassword"
                    type="password"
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
                Ubah Password
              </button>
              <button
                type="button"
                @click="showChangePasswordModal = false"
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
import { ref, reactive, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/config/supabase'
import {
  MapPinIcon,
  PhoneIcon,
  AtSymbolIcon,
  GlobeAltIcon,
  SpeakerphoneIcon,
  CalendarIcon,
  DocumentIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const showChangePasswordModal = ref(false)

const editMode = reactive({
  basic: false,
  contact: false
})

const basicInfo = reactive({
  name: 'SMA Negeri 1 Pusmendik',
  type: 'SMA',
  description: 'SMA Negeri 1 Pusmendik adalah sekolah menengah atas yang berfokus pada pengembangan karakter dan prestasi akademik siswa. Dengan fasilitas lengkap dan tenaga pendidik yang berkualitas, kami berkomitmen memberikan pendidikan terbaik.'
})

const contactInfo = reactive({
  address: 'Jl. Pendidikan No. 123, Pusmendik, Jakarta Selatan 12345',
  phone: '(021) 1234-5678',
  email: 'info@pusmendik.sch.id',
  website: 'https://www.pusmendik.sch.id',
  npsn: '20109876'
})

const stats = reactive({
  totalStudents: 450,
  totalTeachers: 35,
  totalClasses: 15,
  averageGrade: 82.5
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Functions
const updateBasicInfo = async () => {
  try {
    // In a real app, you would save to database
    console.log('Updating basic info:', basicInfo)
    editMode.basic = false
    alert('Informasi dasar berhasil diperbarui')
  } catch (error) {
    console.error('Error updating basic info:', error)
    alert('Gagal memperbarui informasi dasar')
  }
}

const updateContactInfo = async () => {
  try {
    // In a real app, you would save to database
    console.log('Updating contact info:', contactInfo)
    editMode.contact = false
    alert('Informasi kontak berhasil diperbarui')
  } catch (error) {
    console.error('Error updating contact info:', error)
    alert('Gagal memperbarui informasi kontak')
  }
}

const changePassword = async () => {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    alert('Password baru dan konfirmasi password tidak cocok')
    return
  }

  try {
    const { error } = await supabase.auth.updateUser({
      password: passwordForm.newPassword
    })

    if (error) throw error

    alert('Password berhasil diubah')
    showChangePasswordModal.value = false
    Object.assign(passwordForm, {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
  } catch (error: any) {
    console.error('Error changing password:', error)
    alert('Gagal mengubah password: ' + error.message)
  }
}

const fetchStats = async () => {
  try {
    // Fetch real statistics from database
    const { count: studentsCount } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
    
    if (studentsCount !== null) {
      stats.totalStudents = studentsCount
    }

    // Get average grade
    const { data: gradesData } = await supabase
      .from('grades')
      .select('final_grade')
    
    if (gradesData && gradesData.length > 0) {
      const avgGrade = gradesData.reduce((sum, grade) => sum + grade.final_grade, 0) / gradesData.length
      stats.averageGrade = Math.round(avgGrade * 10) / 10
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
  }
}

onMounted(() => {
  fetchStats()
})
</script>