<template>
  <div class="h-screen flex overflow-hidden bg-gray-100">
    <!-- Sidebar -->
    <div class="hidden lg:flex lg:flex-shrink-0">
      <div class="w-64 flex flex-col">
        <Sidebar />
      </div>
    </div>

    <!-- Mobile menu overlay -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 flex lg:hidden"
    >
      <div class="fixed inset-0 bg-gray-600 bg-opacity-75" @click="sidebarOpen = false"></div>
      <div class="relative flex-1 flex flex-col max-w-xs w-full bg-white">
        <div class="absolute top-0 right-0 -mr-12 pt-2">
          <button
            class="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
            @click="sidebarOpen = false"
          >
            <XMarkIcon class="h-6 w-6 text-white" />
          </button>
        </div>
        <Sidebar />
      </div>
    </div>

    <!-- Main content -->
    <div class="flex flex-col w-0 flex-1 overflow-hidden">
      <!-- Top bar -->
      <div class="lg:hidden">
        <div class="flex items-center justify-between bg-primary-600 px-4 py-2">
          <button
            @click="sidebarOpen = true"
            class="text-white hover:text-primary-200 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <Bars3Icon class="h-6 w-6" />
          </button>
          <h1 class="text-lg font-semibold text-white">Pusmendik</h1>
          <div class="w-6"></div>
        </div>
      </div>

      <!-- Page content -->
      <main class="flex-1 relative overflow-y-auto focus:outline-none">
        <div class="py-6">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <router-view />
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Sidebar from './Sidebar.vue'
import { Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'

const sidebarOpen = ref(false)
</script>