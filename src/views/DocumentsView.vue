<template>
  <div>
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Dokumen & Arsip</h1>
        <p class="mt-2 text-gray-600">Kelola dokumen dan file penting</p>
      </div>
      <button
        @click="showUploadModal = true"
        class="btn-primary flex items-center space-x-2"
      >
        <CloudArrowUpIcon class="h-5 w-5" />
        <span>Upload Dokumen</span>
      </button>
    </div>

    <!-- Filter dan Search -->
    <div class="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pencarian</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Cari dokumen..."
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
            <option value="kurikulum">Kurikulum</option>
            <option value="administrasi">Administrasi</option>
            <option value="laporan">Laporan</option>
            <option value="lainnya">Lainnya</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Jenis File</label>
          <select
            v-model="filters.fileType"
            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Semua Jenis</option>
            <option value="application/pdf">PDF</option>
            <option value="application/vnd.ms-excel">Excel</option>
            <option value="application/msword">Word</option>
            <option value="image">Gambar</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Documents List -->
    <div class="bg-white rounded-lg shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dokumen
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Kategori
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ukuran
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tanggal Upload
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="document in filteredDocuments"
              :key="document.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4">
                <div class="flex items-center space-x-3">
                  <div class="flex-shrink-0">
                    <component
                      :is="getFileIcon(document.file_type)"
                      class="h-8 w-8"
                      :class="getFileIconColor(document.file_type)"
                    />
                  </div>
                  <div>
                    <div class="text-sm font-medium text-gray-900">
                      {{ document.title }}
                    </div>
                    <div class="text-sm text-gray-500">
                      {{ document.file_name }}
                    </div>
                    <div v-if="document.description" class="text-sm text-gray-400 mt-1">
                      {{ document.description }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <span
                  :class="getCategoryBadgeClass(document.category)"
                  class="px-2 py-1 rounded-full text-xs font-medium"
                >
                  {{ document.category }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                {{ formatFileSize(document.file_size) }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                {{ formatDate(document.created_at) }}
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center space-x-2">
                  <button
                    @click="downloadDocument(document)"
                    class="text-gray-400 hover:text-primary-600 p-1"
                    title="Download"
                  >
                    <ArrowDownTrayIcon class="h-5 w-5" />
                  </button>
                  <button
                    @click="editDocument(document)"
                    class="text-gray-400 hover:text-primary-600 p-1"
                    title="Edit"
                  >
                    <PencilIcon class="h-5 w-5" />
                  </button>
                  <button
                    @click="deleteDocument(document.id)"
                    class="text-gray-400 hover:text-red-600 p-1"
                    title="Hapus"
                  >
                    <TrashIcon class="h-5 w-5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty state -->
      <div v-if="filteredDocuments.length === 0" class="text-center py-12">
        <DocumentIcon class="mx-auto h-12 w-12 text-gray-400" />
        <h3 class="mt-2 text-sm font-medium text-gray-900">Tidak ada dokumen</h3>
        <p class="mt-1 text-sm text-gray-500">Mulai dengan mengupload dokumen pertama Anda.</p>
      </div>
    </div>

    <!-- Upload Modal -->
    <div
      v-if="showUploadModal || showEditModal"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="closeModal"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form @submit.prevent="saveDocument">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Judul Dokumen</label>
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
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                <select
                  v-model="form.category"
                  required
                  class="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                >
                  <option value="kurikulum">Kurikulum</option>
                  <option value="administrasi">Administrasi</option>
                  <option value="laporan">Laporan</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
              
              <div v-if="!showEditModal" class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">File</label>
                <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                  <div class="space-y-1 text-center">
                    <CloudArrowUpIcon class="mx-auto h-12 w-12 text-gray-400" />
                    <div class="flex text-sm text-gray-600">
                      <label class="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none">
                        <span>Upload file</span>
                        <input
                          ref="fileInput"
                          type="file"
                          class="sr-only"
                          @change="handleFileSelect"
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                        />
                      </label>
                      <p class="pl-1">atau drag and drop</p>
                    </div>
                    <p class="text-xs text-gray-500">
                      PDF, DOC, XLS, JPG hingga 10MB
                    </p>
                  </div>
                </div>
                <div v-if="selectedFile" class="mt-2 text-sm text-gray-600">
                  File dipilih: {{ selectedFile.name }}
                </div>
              </div>
            </div>
            
            <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                :disabled="uploading"
                class="w-full inline-flex justify-center btn-primary sm:ml-3 sm:w-auto disabled:opacity-50"
              >
                {{ uploading ? 'Uploading...' : (showEditModal ? 'Update' : 'Upload') }}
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
  CloudArrowUpIcon,
  DocumentIcon,
  PencilIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  DocumentTextIcon,
  PhotoIcon,
  TableCellsIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const documents = ref([])
const showUploadModal = ref(false)
const showEditModal = ref(false)
const editingId = ref(null)
const selectedFile = ref<File | null>(null)
const uploading = ref(false)
const fileInput = ref<HTMLInputElement>()

const filters = reactive({
  search: '',
  category: '',
  fileType: ''
})

const form = reactive({
  title: '',
  description: '',
  category: 'kurikulum'
})

// Computed properties
const filteredDocuments = computed(() => {
  return documents.value.filter(document => {
    const matchesSearch = document.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                         document.file_name.toLowerCase().includes(filters.search.toLowerCase())
    const matchesCategory = !filters.category || document.category === filters.category
    const matchesFileType = !filters.fileType || document.file_type.includes(filters.fileType)

    return matchesSearch && matchesCategory && matchesFileType
  })
})

// Helper functions
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getFileIcon = (fileType: string) => {
  if (fileType.includes('pdf')) return DocumentTextIcon
  if (fileType.includes('image')) return PhotoIcon
  if (fileType.includes('sheet') || fileType.includes('excel')) return TableCellsIcon
  return DocumentIcon
}

const getFileIconColor = (fileType: string) => {
  if (fileType.includes('pdf')) return 'text-red-500'
  if (fileType.includes('image')) return 'text-green-500'
  if (fileType.includes('sheet') || fileType.includes('excel')) return 'text-green-600'
  return 'text-blue-500'
}

const getCategoryBadgeClass = (category: string) => {
  const classes = {
    kurikulum: 'bg-blue-100 text-blue-800',
    administrasi: 'bg-purple-100 text-purple-800',
    laporan: 'bg-green-100 text-green-800',
    lainnya: 'bg-gray-100 text-gray-800'
  }
  return classes[category] || classes.lainnya
}

// File handling
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    selectedFile.value = target.files[0]
  }
}

// CRUD Functions
const fetchDocuments = async () => {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false })

  if (!error && data) {
    documents.value = data
  }
}

const saveDocument = async () => {
  if (!showEditModal.value && !selectedFile.value) {
    alert('Pilih file untuk diupload')
    return
  }

  uploading.value = true
  
  try {
    let filePath = null
    let fileData = null

    // Upload file to Supabase Storage (only for new documents)
    if (!showEditModal.value && selectedFile.value) {
      const fileExt = selectedFile.value.name.split('.').pop()
      const fileName = `${Date.now()}.${fileExt}`
      filePath = `documents/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, selectedFile.value)

      if (uploadError) throw uploadError

      fileData = {
        file_name: selectedFile.value.name,
        file_path: filePath,
        file_size: selectedFile.value.size,
        file_type: selectedFile.value.type
      }
    }

    const documentData = {
      ...form,
      ...fileData,
      uploaded_by: authStore.user?.id
    }

    if (showEditModal.value && editingId.value) {
      const { error } = await supabase
        .from('documents')
        .update(documentData)
        .eq('id', editingId.value)
      
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('documents')
        .insert([documentData])
      
      if (error) throw error
    }

    await fetchDocuments()
    closeModal()
  } catch (error) {
    console.error('Error saving document:', error)
    alert('Gagal menyimpan dokumen')
  } finally {
    uploading.value = false
  }
}

const editDocument = (document: any) => {
  Object.assign(form, {
    title: document.title,
    description: document.description,
    category: document.category
  })
  editingId.value = document.id
  showEditModal.value = true
}

const deleteDocument = async (id: string) => {
  if (confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) {
    try {
      // Get document info first
      const { data: document } = await supabase
        .from('documents')
        .select('file_path')
        .eq('id', id)
        .single()

      // Delete file from storage
      if (document?.file_path) {
        await supabase.storage
          .from('documents')
          .remove([document.file_path])
      }

      // Delete document record
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', id)

      if (!error) {
        await fetchDocuments()
      } else {
        alert('Gagal menghapus dokumen')
      }
    } catch (error) {
      console.error('Error deleting document:', error)
      alert('Gagal menghapus dokumen')
    }
  }
}

const downloadDocument = async (document: any) => {
  try {
    const { data, error } = await supabase.storage
      .from('documents')
      .download(document.file_path)

    if (error) throw error

    const url = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = url
    a.download = document.file_name
    a.click()
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Error downloading document:', error)
    alert('Gagal mendownload dokumen')
  }
}

const closeModal = () => {
  showUploadModal.value = false
  showEditModal.value = false
  editingId.value = null
  selectedFile.value = null
  if (fileInput.value) fileInput.value.value = ''
  Object.assign(form, {
    title: '',
    description: '',
    category: 'kurikulum'
  })
}

onMounted(() => {
  fetchDocuments()
})
</script>