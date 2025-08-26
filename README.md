# Aplikasi Full Stack Pusmendik

Aplikasi web pengolahan data dan informasi Pusmendik yang terintegrasi menggunakan Vue.js, Express.js, dan Supabase.

## 🚀 Fitur Utama

### Frontend (Vue.js + TailwindCSS)
- **Dashboard Interaktif**: Statistik dan visualisasi data dengan Chart.js
- **Manajemen Pengumuman**: CRUD pengumuman dengan kategori dan prioritas
- **Jadwal & Kegiatan**: Kalender interaktif dengan CRUD jadwal
- **Dokumen & Arsip**: Upload/download dokumen via Supabase Storage
- **Nilai Siswa**: Input dan manajemen nilai dengan perhitungan otomatis
- **Profil Lembaga**: Informasi lengkap lembaga
- **Autentikasi**: Login sistem dengan role-based access

### Backend (Node.js + Express)
- **RESTful API**: Endpoint lengkap untuk semua fitur
- **Authentication**: JWT-based authentication via Supabase
- **File Upload**: Multer integration untuk upload dokumen
- **Validation**: Request validation dengan Joi
- **Security**: Rate limiting, CORS, Helmet protection
- **Database**: PostgreSQL via Supabase dengan RLS

### Database (Supabase)
- **Structured Schema**: Database terstruktur dengan relasi
- **Row Level Security**: Keamanan tingkat baris
- **File Storage**: Penyimpanan file terintegrasi
- **Real-time**: Update data real-time

## 📁 Struktur Proyek

```
pusmendik-fullstack/
├── src/                          # Frontend Vue.js
│   ├── components/              # Vue components
│   │   ├── Layout/             # Layout components
│   │   └── Charts/             # Chart components
│   ├── views/                   # Vue pages
│   ├── stores/                  # Pinia stores
│   ├── router/                  # Vue router
│   └── config/                  # Configuration
├── server/                       # Backend Express.js
│   ├── routes/                  # API routes
│   ├── middleware/              # Express middleware
│   ├── config/                  # Server configuration
│   └── package.json             # Backend dependencies
├── supabase/                     # Database migrations
│   └── migrations/              # SQL migration files
└── package.json                  # Frontend dependencies
```

## 🛠️ Installation & Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd pusmendik-fullstack
```

### 2. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 3. Setup Supabase

1. **Create Supabase Project**: https://supabase.com
2. **Get Database URL & Keys**: Project Settings > API
3. **Run Database Migrations**:
   - Go to SQL Editor in Supabase Dashboard
   - Run each migration file in `supabase/migrations/` in order:
     - `create_profiles_table.sql`
     - `create_students_table.sql`
     - `create_announcements_table.sql`
     - `create_schedules_table.sql`
     - `create_documents_table.sql`
     - `create_grades_table.sql`
     - `create_storage_bucket.sql`
     - `insert_sample_data.sql` (optional, for demo data)

### 4. Environment Configuration

**Frontend (.env)**:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

**Backend (server/.env)**:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
PORT=3001
NODE_ENV=development
JWT_SECRET=your-jwt-secret
```

### 5. Create Test Users in Supabase Auth

Via Supabase Dashboard > Authentication > Users, create:
- **Admin**: admin@pusmendik.id / admin123
- **Staff**: staff@pusmendik.id / staff123

## 🚀 Running the Application

### Development Mode (Both Frontend & Backend)
```bash
npm run dev
```

### Individual Services
```bash
# Frontend only (http://localhost:5173)
npm run dev:frontend

# Backend only (http://localhost:3001)
npm run dev:backend
```

### Production Build
```bash
npm run build
```

## 📊 API Documentation

### Base URL: `http://localhost:3001/api`

### Authentication Endpoints
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout  
- `GET /auth/profile` - Get user profile

### Data Endpoints
- **Announcements**: `/announcements` (GET, POST, PUT, DELETE)
- **Schedules**: `/schedules` (GET, POST, PUT, DELETE)
- **Documents**: `/documents` (GET, POST, PUT, DELETE)
- **Grades**: `/grades` (GET, POST, PUT, DELETE)
- **Students**: `/students` (GET, POST, PUT, DELETE)
- **Dashboard**: `/dashboard/stats`, `/dashboard/activities`

### API Features
- **Filtering**: Query parameters untuk filter data
- **Pagination**: Limit/offset pagination
- **Search**: Text search capabilities
- **File Upload**: Multipart form data support
- **Validation**: Request body validation
- **Error Handling**: Structured error responses

## 🔐 Security Features

- **Authentication**: Supabase Auth integration
- **Authorization**: Role-based access (admin/staff)
- **Row Level Security**: Database-level security
- **Rate Limiting**: API request limiting
- **CORS**: Cross-origin resource sharing
- **File Validation**: Upload file type/size validation
- **Input Validation**: Request validation middleware

## 📱 UI Features

- **Responsive Design**: Mobile-first approach
- **Dark/Light Mode**: Theme switching (optional)
- **Interactive Charts**: Chart.js integration
- **Modal Dialogs**: CRUD operations
- **Toast Notifications**: User feedback
- **Loading States**: Better UX
- **Error Handling**: User-friendly error messages

## 🎯 Demo Credentials

**Admin Account**:
- Email: admin@pusmendik.id
- Password: admin123

**Staff Account**:
- Email: staff@pusmendik.id  
- Password: staff123

## 📚 Teknologi yang Digunakan

### Frontend
- **Vue.js 3** - Progressive framework
- **TypeScript** - Type safety
- **Pinia** - State management
- **Vue Router** - Routing
- **TailwindCSS** - Styling
- **Headless UI** - Components
- **Chart.js** - Data visualization
- **Heroicons** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **Supabase** - BaaS platform
- **Multer** - File uploads
- **Joi** - Validation
- **Helmet** - Security
- **Morgan** - Logging
- **CORS** - Cross-origin

### Database
- **PostgreSQL** - Database
- **Supabase Storage** - File storage
- **Row Level Security** - Access control

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📧 Support

Untuk pertanyaan atau dukungan, silakan hubungi:
- Email: support@pusmendik.id
- Website: https://pusmendik.sch.id

---

**© 2024 Pusmendik Team. All rights reserved.**