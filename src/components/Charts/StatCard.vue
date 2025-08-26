<template>
  <div class="bg-white overflow-hidden shadow-sm rounded-lg card-hover">
    <div class="p-6">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <div :class="iconBgColor" class="w-12 h-12 rounded-lg flex items-center justify-center">
            <component :is="icon" :class="iconColor" class="h-6 w-6" />
          </div>
        </div>
        <div class="ml-4 w-0 flex-1">
          <dl>
            <dt class="text-sm font-medium text-gray-500 truncate">
              {{ title }}
            </dt>
            <dd class="text-2xl font-bold text-gray-900">
              {{ formattedValue }}
            </dd>
            <dd v-if="subtitle" class="text-sm text-gray-600 mt-1">
              {{ subtitle }}
            </dd>
          </dl>
        </div>
      </div>
    </div>
    
    <!-- Trend indicator (optional) -->
    <div v-if="trend" class="bg-gray-50 px-6 py-3 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center text-sm">
          <component
            :is="trend.direction === 'up' ? ArrowUpIcon : ArrowDownIcon"
            :class="trend.direction === 'up' ? 'text-green-500' : 'text-red-500'"
            class="h-4 w-4 mr-1"
          />
          <span :class="trend.direction === 'up' ? 'text-green-600' : 'text-red-600'" class="font-medium">
            {{ trend.value }}%
          </span>
          <span class="text-gray-500 ml-1">{{ trend.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/vue/24/outline'

interface Props {
  title: string
  value: number | string
  subtitle?: string
  icon: any
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error'
  trend?: {
    direction: 'up' | 'down'
    value: number
    label: string
  }
}

const props = withDefaults(defineProps<Props>(), {
  color: 'primary'
})

const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString('id-ID')
  }
  return props.value
})

const iconBgColor = computed(() => {
  const colors = {
    primary: 'bg-primary-100',
    secondary: 'bg-secondary-100',
    accent: 'bg-accent-100',
    success: 'bg-green-100',
    warning: 'bg-yellow-100',
    error: 'bg-red-100'
  }
  return colors[props.color]
})

const iconColor = computed(() => {
  const colors = {
    primary: 'text-primary-600',
    secondary: 'text-secondary-600',
    accent: 'text-accent-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600'
  }
  return colors[props.color]
})
</script>