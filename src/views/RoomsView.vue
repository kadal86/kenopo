<template>
  <div>
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Manajemen Ruangan</h1>
        <p class="mt-2 text-gray-600">Kelola data ruangan dan fasilitas sekolah</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="btn-primary flex items-center space-x-2"
      >
        <PlusIcon class="h-5 w-5" />
        <span>Tambah Ruangan</span>
      </button>
    </div>

    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow-sm p-6">
        <div class="flex items-center">
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <BuildingOfficeIcon class="h-6 w-6 text-blue-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Total Ruangan</p>
            <p class="text-2xl font-bold text-gray-900">{{ rooms.length }}</p>
          </div>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow-sm p-6">
        <div class="flex items-center">
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <CheckCircleIcon class="h-6 w-6 text-green-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Ruangan Aktif</p>
            <p class="text-2xl font-bold text-gray-900">{{ activeRooms }}</p>
          </div>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow-sm p-6">
        <div class="flex items-center">
          <div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
            <WrenchScrewdriverIcon class="h-6 w-6 text-yellow-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Maintenance</p>
            <p class="text-2xl font-bold text-gray-900">{{ maintenanceRooms }}</p>
          </div>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow-sm p-6">
        <div class="flex items-center">
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <UsersIcon class="h-6 w-6 text-purple-600" />
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Total Kapasitas</p>
            <p class="text-2xl font-bold text-gray-900">{{ totalCapacity }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter dan Search -->
    <div class="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pencarian</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Cari ruangan..."
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Jenis Ruangan</label>
          <select
            v-model="filters.room_type"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Jenis</option>
            <option value="kelas">Kelas</option>
            <option value="laboratorium">Laboratorium</option>
            <option value="perpustakaan">Perpustakaan</option>
            <option value="aula">Aula</option>
            <option value="kantor">Kantor</option>
            <option value="lainnya">Lainnya</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Gedung</label>
          <select
            v-model="filters.building"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Gedung</option>
            <option v-for="building in uniqueBuildings" :key="building" :value="building">
              {{ building }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Lantai</label>
          <select
            v-model="filters.floor"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Lantai</option>
            <option v-for="floor in uniqueFloors" :key="floor" :value="floor">
              {{ floor }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            v-model="filters.status"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="maintenance">Maintenance</option>
            <option value="tidak_aktif">Tidak Aktif</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Rooms Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="room in filteredRooms"
        :key="room.id"
        class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden card-hover"
      >
        <div class="p-6">
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center space-x-3">
              <div :class="getRoomTypeIconBg(room.room_type)" class="w-12 h-12 rounded-lg flex items-center justify-center">
                <component :is="getRoomTypeIcon(room.room_type)" :class="getRoomTypeIconColor(room.room_type)" class="h-6 w-6" />
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-900">{{ room.room_name }}</h3>
                <p class="text-sm text-gray-500">{{ room.room_code }}</p>
              </div>
            </div>
            <span
              :class="getStatusBadgeClass(room.status)"
              class="px-2 py-1 rounded-full text-xs font-medium"
            >
              {{ getStatusText(room.status) }}
            </span>
          </div>
          
          <div class="space-y-2 mb-4">
            <div class="flex items-center text-sm text-gray-600">
              <BuildingOfficeIcon class="h-4 w-4 mr-2" />
              <span>{{ room.building }} - {{ room.floor }}</span>
            </div>
            <div class="flex items-center text-sm text-gray-600">
              <UsersIcon class="h-4 w-4 mr-2" />
              <span>Kapasitas: {{ room.capacity }} orang</span>
            </div>
            <div class="flex items-center text-sm text-gray-600">
              <TagIcon class="h-4 w-4 mr-2" />
              <span class="capitalize">{{ room.room_type }}</span>
            </div>
          </div>
          
          <div v-if="room.facilities" class="mb-4">
            <p class="text-sm text-gray-500 mb-1">Fasilitas:</p>
            <p class="text-sm text-gray-700">{{ room.facilities }}</p>
          </div>
          
          <div class="flex items-center justify-between pt-4 border-t border-gray-200">
            <div class="text-xs text-gray-500">
              Dibuat {{ formatDate(room.created_at) }}
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="editRoom(room)"
                class="text-gray-400 hover:text-primary-600 p-1"
                title="Edit"
              >
                <PencilIcon class="h-4 w-4" />
              </button>
              <button
                @click="deleteRoom(room.id)"
                class="text-gray-400 hover:text-red-600 p-1"
                title="Hapus"
              >
                <TrashIcon class="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="filteredRooms.length === 0" class="text-center py-12">
      <BuildingOfficeIcon class="mx-auto h-12 w-12 text-gray-400" />
      <h3 class="mt-2 text-sm font-medium text-gray-900">Tidak ada ruangan</h3>
      <p class="mt-1 text-sm text-gray-500">Mulai dengan menambahkan ruangan pertama.</p>
    </div>

    <!-- Create/Edit Modal -->
    <div
      v-if="showCreateModal || showEditModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="closeModal"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form @submit.prevent="saveRoom">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 class="text-lg font-medium text-gray-900 mb-4">
                {{ showEditModal ? 'Edit Ruangan' : 'Tambah Ruangan Baru' }}
              </h3>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Kode Ruangan</label>
                  <input
                    v-model="form.room_code"
                    type="text"
                    required
                    :disabled="showEditModal"
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nama Ruangan</label>
                  <input
                    v-model="form.room_name"
                    type="text"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Jenis Ruangan</label>
                  <select
                    v-model="form.room_type"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Pilih Jenis</option>
                    <option value="kelas">Kelas</option>
                    <option value="laboratorium">Laboratorium</option>
                    <option value="perpustakaan">Perpustakaan</option>
                    <option value="aula">Aula</option>
                    <option value="kantor">Kantor</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Kapasitas</label>
                  <input
                    v-model.number="form.capacity"
                    type="number"
                    min="0"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    v-model="form.status"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="tidak_aktif">Tidak Aktif</option>
                  </select>
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Gedung</label>
                  <input
                    v-model="form.building"
                    type="text"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Lantai</label>
                  <input
                    v-model="form.floor"
                    type="text"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Fasilitas</label>
                <textarea
                  v-model="form.facilities"
                  rows="3"
                  placeholder="Contoh: Proyektor, AC, Papan Tulis, WiFi"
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
  BuildingOfficeIcon,
  UsersIcon,
  TagIcon,
  CheckCircleIcon,
  WrenchScrewdriverIcon,
  BeakerIcon,
  BookOpenIcon,
  SpeakerWaveIcon,
  BriefcaseIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const rooms = ref([])
const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingId = ref(null)

const filters = reactive({
  search: '',
  room_type: '',
  building: '',
  floor: '',
  status: ''
})

const form = reactive({
  room_code: '',
  room_name: '',
  room_type: '',
  capacity: 0,
  floor: '',
  building: '',
  facilities: '',
  status: 'aktif'
})

// Computed properties
const filteredRooms = computed(() => {
  return rooms.value.filter(room => {
    const matchesSearch = room.room_name.toLowerCase().includes(filters.search.toLowerCase()) ||
                         room.room_code.toLowerCase().includes(filters.search.toLowerCase())
    const matchesType = !filters.room_type || room.room_type === filters.room_type
    const matchesBuilding = !filters.building || room.building === filters.building
    const matchesFloor = !filters.floor || room.floor === filters.floor
    const matchesStatus = !filters.status || room.status === filters.status

    return matchesSearch && matchesType && matchesBuilding && matchesFloor && matchesStatus
  })
})

const uniqueBuildings = computed(() => {
  return [...new Set(rooms.value.map(room => room.building))].sort()
})

const uniqueFloors = computed(() => {
  return [...new Set(rooms.value.map(room => room.floor))].sort()
})

const activeRooms = computed(() => {
  return rooms.value.filter(room => room.status === 'aktif').length
})

const maintenanceRooms = computed(() => {
  return rooms.value.filter(room => room.status === 'maintenance').length
})

const totalCapacity = computed(() => {
  return rooms.value.reduce((total, room) => total + room.capacity, 0)
})

// Helper functions
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const getRoomTypeIcon = (type: string) => {
  const icons = {
    kelas: BuildingOfficeIcon,
    laboratorium: BeakerIcon,
    perpustakaan: BookOpenIcon,
    aula: SpeakerWaveIcon,
    kantor: BriefcaseIcon,
    lainnya: BuildingOfficeIcon
  }
  return icons[type] || BuildingOfficeIcon
}

const getRoomTypeIconBg = (type: string) => {
  const colors = {
    kelas: 'bg-blue-100',
    laboratorium: 'bg-green-100',
    perpustakaan: 'bg-purple-100',
    aula: 'bg-orange-100',
    kantor: 'bg-gray-100',
    lainnya: 'bg-indigo-100'
  }
  return colors[type] || 'bg-gray-100'
}

const getRoomTypeIconColor = (type: string) => {
  const colors = {
    kelas: 'text-blue-600',
    laboratorium: 'text-green-600',
    perpustakaan: 'text-purple-600',
    aula: 'text-orange-600',
    kantor: 'text-gray-600',
    lainnya: 'text-indigo-600'
  }
  return colors[type] || 'text-gray-600'
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    aktif: 'bg-green-100 text-green-800',
    maintenance: 'bg-yellow-100 text-yellow-800',
    tidak_aktif: 'bg-red-100 text-red-800'
  }
  return classes[status] || classes.aktif
}

const getStatusText = (status: string) => {
  const texts = {
    aktif: 'Aktif',
    maintenance: 'Maintenance',
    tidak_aktif: 'Tidak Aktif'
  }
  return texts[status] || status
}

// CRUD Functions
const fetchRooms = async () => {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .order('building', { ascending: true })
    .order('floor', { ascending: true })
    .order('room_code', { ascending: true })

  if (!error && data) {
    rooms.value = data
  }
}

const saveRoom = async () => {
  try {
    if (showEditModal.value && editingId.value) {
      const { error } = await supabase
        .from('rooms')
        .update(form)
        .eq('id', editingId.value)
      
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('rooms')
        .insert([form])
      
      if (error) throw error
    }

    await fetchRooms()
    closeModal()
  } catch (error) {
    console.error('Error saving room:', error)
    alert('Gagal menyimpan data ruangan')
  }
}

const editRoom = (room: any) => {
  Object.assign(form, room)
  editingId.value = room.id
  showEditModal.value = true
}

const deleteRoom = async (id: string) => {
  if (confirm('Apakah Anda yakin ingin menghapus ruangan ini?')) {
    const { error } = await supabase
      .from('rooms')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchRooms()
    } else {
      alert('Gagal menghapus ruangan')
    }
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  editingId.value = null
  Object.assign(form, {
    room_code: '',
    room_name: '',
    room_type: '',
    capacity: 0,
    floor: '',
    building: '',
    facilities: '',
    status: 'aktif'
  })
}

onMounted(() => {
  fetchRooms()
})
</script>