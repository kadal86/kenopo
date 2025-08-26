<template>
  <div>
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Pengumuman</h1>
        <p class="mt-2 text-gray-600">Kelola pengumuman dan informasi penting</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="btn-primary flex items-center space-x-2"
      >
        <PlusIcon class="h-5 w-5" />
        <span>Tambah Pengumuman</span>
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
            placeholder="Cari pengumuman..."
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
          <select
            v-model="filters.category"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Kategori</option>
            <option value="umum">Umum</option>
            <option value="akademik">Akademik</option>
            <option value="ekstrakurikuler">Ekstrakurikuler</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Prioritas</label>
          <select
            v-model="filters.priority"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Prioritas</option>
            <option value="tinggi">Tinggi</option>
            <option value="sedang">Sedang</option>
            <option value="rendah">Rendah</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            v-model="filters.published"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Status</option>
            <option value="true">Dipublikasi</option>
            <option value="false">Draft</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Announcements List -->
    <div class="space-y-6">
      <div
        v-for="announcement in filteredAnnouncements"
        :key="announcement.id"
        class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden card-hover"
      >
        <div class="p-6">
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center space-x-3 mb-2">
                <h3 class="text-lg font-semibold text-gray-900">
                  {{ announcement.title }}
                </h3>
                <span
                  :class="getPriorityBadgeClass(announcement.priority)"
                  class="px-2 py-1 rounded-full text-xs font-medium"
                >
                  {{ announcement.priority }}
                </span>
                <span
                  :class="getCategoryBadgeClass(announcement.category)"
                  class="px-2 py-1 rounded-full text-xs font-medium"
                >
                  {{ announcement.category }}
                </span>
                <span
                  v-if="!announcement.published"
                  class="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                >
                  Draft
                </span>
              </div>
              <p class="text-gray-600 mb-3">{{ announcement.content }}</p>
              <div class="text-sm text-gray-500">
                Dibuat pada {{ formatDate(announcement.created_at) }}
              </div>
            </div>
            <div class="flex items-center space-x-2 ml-4">
              <button
                @click="editAnnouncement(announcement)"
                class="text-gray-400 hover:text-primary-600 p-2"
                title="Edit"
              >
                <PencilIcon class="h-5 w-5" />
              </button>
              <button
                @click="deleteAnnouncement(announcement.id)"
                class="text-gray-400 hover:text-red-600 p-2"
                title="Hapus"
              >
                <TrashIcon class="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="filteredAnnouncements.length === 0" class="text-center py-12">
        <SpeakerphoneIcon class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">Tidak ada pengumuman</h3>
        <p class="mt-1 text-sm text-gray-500">Mulai dengan membuat pengumuman pertama Anda.</p>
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
          <form @submit.prevent="saveAnnouncement">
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
                <label class="block text-sm font-medium text-gray-700 mb-2">Konten</label>
                <textarea
                  v-model="form.content"
                  rows="4"
                  required
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                ></textarea>
              </div>
              
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                  <select
                    v-model="form.category"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="umum">Umum</option>
                    <option value="akademik">Akademik</option>
                    <option value="ekstrakurikuler">Ekstrakurikuler</option>
                  </select>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Prioritas</label>
                  <select
                    v-model="form.priority"
                    required
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="rendah">Rendah</option>
                    <option value="sedang">Sedang</option>
                    <option value="tinggi">Tinggi</option>
                  </select>
                </div>
              </div>
              
              <div class="mb-4">
                <label class="flex items-center">
                  <input
                    v-model="form.published"
                    type="checkbox"
                    class="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span class="ml-2 text-sm text-gray-700">Publikasikan sekarang</span>
                </label>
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
  SpeakerphoneIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const announcements = ref([])
const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingId = ref(null)

const filters = reactive({
  search: '',
  category: '',
  priority: '',
  published: ''
})

const form = reactive({
  title: '',
  content: '',
  category: 'umum',
  priority: 'sedang',
  published: true
})

// Computed properties
const filteredAnnouncements = computed(() => {
  return announcements.value.filter(announcement => {
    const matchesSearch = announcement.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                         announcement.content.toLowerCase().includes(filters.search.toLowerCase())
    const matchesCategory = !filters.category || announcement.category === filters.category
    const matchesPriority = !filters.priority || announcement.priority === filters.priority
    const matchesPublished = !filters.published || announcement.published.toString() === filters.published

    return matchesSearch && matchesCategory && matchesPriority && matchesPublished
  })
})

// Helper functions
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getPriorityBadgeClass = (priority: string) => {
  const classes = {
    tinggi: 'bg-red-100 text-red-800',
    sedang: 'bg-yellow-100 text-yellow-800',
    rendah: 'bg-green-100 text-green-800'
  }
  return classes[priority] || classes.sedang
}

const getCategoryBadgeClass = (category: string) => {
  const classes = {
    umum: 'bg-blue-100 text-blue-800',
    akademik: 'bg-purple-100 text-purple-800',
    ekstrakurikuler: 'bg-indigo-100 text-indigo-800'
  }
  return classes[category] || classes.umum
}

// CRUD Functions
const fetchAnnouncements = async () => {
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })

  if (!error && data) {
    announcements.value = data
  }
}

const saveAnnouncement = async () => {
  try {
    const announcementData = {
      ...form,
      author_id: authStore.user?.id,
      updated_at: new Date().toISOString()
    }

    if (showEditModal.value && editingId.value) {
      const { error } = await supabase
        .from('announcements')
        .update(announcementData)
        .eq('id', editingId.value)
      
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('announcements')
        .insert([announcementData])
      
      if (error) throw error
    }

    await fetchAnnouncements()
    closeModal()
  } catch (error) {
    console.error('Error saving announcement:', error)
    alert('Gagal menyimpan pengumuman')
  }
}

const editAnnouncement = (announcement: any) => {
  Object.assign(form, announcement)
  editingId.value = announcement.id
  showEditModal.value = true
}

const deleteAnnouncement = async (id: string) => {
  if (confirm('Apakah Anda yakin ingin menghapus pengumuman ini?')) {
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchAnnouncements()
    } else {
      alert('Gagal menghapus pengumuman')
    }
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  editingId.value = null
  Object.assign(form, {
    title: '',
    content: '',
    category: 'umum',
    priority: 'sedang',
    published: true
  })
}

onMounted(() => {
  fetchAnnouncements()
})
</script>