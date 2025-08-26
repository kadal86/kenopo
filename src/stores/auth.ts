import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/config/supabase'
import type { User } from '@supabase/supabase-js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const profile = ref<any>(null)
  const loading = ref(false)

  // Login function
  const login = async (email: string, password: string) => {
    loading.value = true
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      
      user.value = data.user
      await fetchProfile()
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      loading.value = false
    }
  }

  // Logout function
  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (!error) {
      user.value = null
      profile.value = null
    }
    return !error
  }

  // Fetch user profile
  const fetchProfile = async () => {
    if (!user.value) return
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.value.id)
      .single()
    
    if (!error) {
      profile.value = data
    }
  }

  // Initialize auth state
  const initialize = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    user.value = currentUser
    if (currentUser) {
      await fetchProfile()
    }
  }

  // Check if user is authenticated
  const isAuthenticated = () => {
    return user.value !== null
  }

  // Check if user has admin role
  const isAdmin = () => {
    return profile.value?.role === 'admin'
  }

  return {
    user,
    profile,
    loading,
    login,
    logout,
    fetchProfile,
    initialize,
    isAuthenticated,
    isAdmin
  }
})