<template>
  <div class="h-full bg-white shadow-lg">
    <!-- Logo dan Header -->
    <div class="p-6 border-b border-gray-200">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
          <span class="text-white font-bold text-lg">P</span>
        </div>
        <div>
          <h1 class="text-xl font-bold text-gray-900">Pusmendik</h1>
          <p class="text-sm text-gray-500">Sistem Informasi</p>
        </div>
      </div>
    </div>

    <!-- Navigation Menu -->
    <nav class="mt-6">
      <div class="px-3">
        <div class="space-y-1">
          <router-link
            v-for="item in navigation"
            :key="item.name"
            :to="item.to"
            class="group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors"
            :class="[
              $route.name === item.name
                ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-600'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            ]"
          >
            <component
              :is="item.icon"
              class="mr-3 h-5 w-5 flex-shrink-0"
              :class="[
                $route.name === item.name
                  ? 'text-primary-600'
                  : 'text-gray-400 group-hover:text-gray-500'
              ]"
            />
            {{ item.title }}
          </router-link>
        </div>
      </div>
    </nav>

    <!-- User Profile Section -->
    <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
          <span class="text-white font-medium text-sm">
            {{ authStore.profile?.full_name?.charAt(0) || 'U' }}
          </span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-900 truncate">
            {{ authStore.profile?.full_name || 'User' }}
          </p>
          <p class="text-xs text-gray-500 truncate">
            {{ authStore.profile?.role || 'Staff' }}
          </p>
        </div>
        <button
          @click="logout"
          class="text-gray-400 hover:text-gray-500 p-1 rounded"
          title="Logout"
        >
          <ArrowRightOnRectangleIcon class="h-5 w-5" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import {
  HomeIcon,
  SpeakerphoneIcon,
  CalendarIcon,
  DocumentIcon,
  AcademicCapIcon,
  UsersIcon,
  BuildingOfficeIcon,
  ClipboardDocumentCheckIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()
const router = useRouter()

const navigation = [
  { name: 'Dashboard', title: 'Dashboard', to: '/dashboard', icon: HomeIcon },
  { name: 'Announcements', title: 'Pengumuman', to: '/announcements', icon: SpeakerphoneIcon },
  { name: 'Schedule', title: 'Jadwal', to: '/schedule', icon: CalendarIcon },
  { name: 'ExamSupervisors', title: 'Pengawas Ujian', to: '/exam-supervisors', icon: ClipboardDocumentCheckIcon },
  { name: 'Documents', title: 'Dokumen', to: '/documents', icon: DocumentIcon },
  { name: 'Grades', title: 'Nilai', to: '/grades', icon: AcademicCapIcon },
  { name: 'Students', title: 'Data Siswa', to: '/students', icon: UsersIcon },
  { name: 'Rooms', title: 'Ruangan', to: '/rooms', icon: BuildingOfficeIcon },
  { name: 'Profile', title: 'Profil', to: '/profile', icon: UserCircleIcon },
]

const logout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>