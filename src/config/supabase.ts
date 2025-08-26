import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project-url.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Database Tables Schema (untuk referensi)
export interface Profile {
  id: string
  email: string
  full_name: string
  role: 'admin' | 'staff'
  avatar_url?: string
  created_at: string
}

export interface Announcement {
  id: string
  title: string
  content: string
  category: 'umum' | 'akademik' | 'ekstrakurikuler'
  priority: 'rendah' | 'sedang' | 'tinggi'
  published: boolean
  author_id: string
  created_at: string
  updated_at: string
}

export interface Schedule {
  id: string
  title: string
  description: string
  date: string
  start_time: string
  end_time: string
  location: string
  type: 'akademik' | 'ekstrakurikuler' | 'rapat' | 'acara'
  created_by: string
  created_at: string
}

export interface Document {
  id: string
  title: string
  description: string
  file_name: string
  file_path: string
  file_size: number
  file_type: string
  category: 'kurikulum' | 'administrasi' | 'laporan' | 'lainnya'
  uploaded_by: string
  created_at: string
}

export interface Student {
  id: string
  nis: string
  name: string
  class: string
  gender: 'L' | 'P'
  birth_date: string
  address: string
  phone: string
  parent_phone: string
  created_at: string
}

export interface Grade {
  id: string
  student_id: string
  subject: string
  semester: number
  year: number
  uts: number
  uas: number
  tugas: number
  final_grade: number
  created_by: string
  created_at: string
}