/*
  # Insert sample data for development and testing

  1. Sample Data
    - Admin and staff users in profiles
    - Sample students
    - Sample announcements
    - Sample schedules
    - Sample grades

  Note: This is for development only. Remove in production.
*/

-- Insert sample profiles (admin and staff)
INSERT INTO profiles (id, email, full_name, role) VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@pusmendik.id', 'Administrator', 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'staff@pusmendik.id', 'Staff Guru', 'staff')
ON CONFLICT (id) DO NOTHING;

-- Insert sample students
INSERT INTO students (id, nis, name, class, gender, birth_date, address, phone, parent_phone) VALUES
  (gen_random_uuid(), '2024001', 'Ahmad Rizki Pratama', '10-A', 'L', '2008-05-15', 'Jl. Merdeka No. 123, Jakarta', '081234567890', '081987654321'),
  (gen_random_uuid(), '2024002', 'Siti Nurhaliza', '10-A', 'P', '2008-08-20', 'Jl. Sudirman No. 456, Jakarta', '081234567891', '081987654322'),
  (gen_random_uuid(), '2024003', 'Budi Santoso', '10-B', 'L', '2008-03-10', 'Jl. Thamrin No. 789, Jakarta', '081234567892', '081987654323'),
  (gen_random_uuid(), '2024004', 'Rina Sari', '10-B', 'P', '2008-11-25', 'Jl. Gatot Subroto No. 012, Jakarta', '081234567893', '081987654324'),
  (gen_random_uuid(), '2024005', 'Deni Kurniawan', '11-A', 'L', '2007-07-30', 'Jl. Kuningan No. 345, Jakarta', '081234567894', '081987654325'),
  (gen_random_uuid(), '2024006', 'Maya Putri', '11-A', 'P', '2007-12-05', 'Jl. Senayan No. 678, Jakarta', '081234567895', '081987654326'),
  (gen_random_uuid(), '2024007', 'Eko Prasetyo', '11-B', 'L', '2007-04-18', 'Jl. Cikini No. 901, Jakarta', '081234567896', '081987654327'),
  (gen_random_uuid(), '2024008', 'Fitri Handayani', '11-B', 'P', '2007-09-12', 'Jl. Menteng No. 234, Jakarta', '081234567897', '081987654328'),
  (gen_random_uuid(), '2024009', 'Reza Mahendra', '12-A', 'L', '2006-06-08', 'Jl. Kemang No. 567, Jakarta', '081234567898', '081987654329'),
  (gen_random_uuid(), '2024010', 'Dewi Lestari', '12-A', 'P', '2006-10-22', 'Jl. Pondok Indah No. 890, Jakarta', '081234567899', '081987654330')
ON CONFLICT (nis) DO NOTHING;

-- Insert sample announcements
INSERT INTO announcements (title, content, category, priority, published, author_id) VALUES
  ('Penerimaan Siswa Baru 2024/2025', 'Pendaftaran siswa baru untuk tahun ajaran 2024/2025 telah dibuka. Silakan kunjungi website resmi sekolah untuk informasi lebih lanjut.', 'akademik', 'tinggi', true, '00000000-0000-0000-0000-000000000001'),
  ('Libur Semester Genap', 'Libur semester genap akan dimulai tanggal 15 Juni 2024 dan masuk kembali tanggal 15 Juli 2024.', 'umum', 'sedang', true, '00000000-0000-0000-0000-000000000001'),
  ('Pelatihan Olimpiade Matematika', 'Akan diadakan pelatihan olimpiade matematika setiap hari Sabtu pukul 08.00-12.00 WIB di ruang kelas 12-A.', 'ekstrakurikuler', 'sedang', true, '00000000-0000-0000-0000-000000000002'),
  ('Pembaruan Jadwal Ujian', 'Jadwal ujian tengah semester telah direvisi. Silakan cek jadwal terbaru di papan pengumuman.', 'akademik', 'tinggi', true, '00000000-0000-0000-0000-000000000002'),
  ('Kegiatan Bakti Sosial', 'Sekolah mengadakan kegiatan bakti sosial pada hari Minggu, 25 Februari 2024 di Desa Sukamaju.', 'ekstrakurikuler', 'rendah', false, '00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Insert sample schedules
INSERT INTO schedules (title, description, date, start_time, end_time, location, type, created_by) VALUES
  ('Ujian Tengah Semester - Matematika', 'Ujian tengah semester mata pelajaran Matematika untuk kelas 10', '2024-03-15', '08:00', '10:00', 'Ruang 10-A', 'akademik', '00000000-0000-0000-0000-000000000001'),
  ('Ujian Tengah Semester - Bahasa Indonesia', 'Ujian tengah semester mata pelajaran Bahasa Indonesia untuk kelas 10', '2024-03-16', '08:00', '10:00', 'Ruang 10-B', 'akademik', '00000000-0000-0000-0000-000000000001'),
  ('Rapat Guru Bulanan', 'Rapat koordinasi guru bulanan membahas perkembangan siswa', '2024-03-20', '13:00', '15:00', 'Ruang Rapat', 'rapat', '00000000-0000-0000-0000-000000000002'),
  ('Pertunjukan Seni Budaya', 'Pertunjukan seni budaya dalam rangka memperingati Hari Kartini', '2024-04-21', '09:00', '12:00', 'Aula Sekolah', 'acara', '00000000-0000-0000-0000-000000000001'),
  ('Latihan Futsal', 'Latihan rutin ekstrakurikuler futsal', '2024-03-22', '15:30', '17:30', 'Lapangan Sekolah', 'ekstrakurikuler', '00000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;

-- Insert sample grades (get actual student IDs first)
DO $$
DECLARE
    student_record RECORD;
    subjects TEXT[] := ARRAY['Matematika', 'Bahasa Indonesia', 'Bahasa Inggris', 'Fisika', 'Kimia', 'Biologi'];
    subject_name TEXT;
    uts_score NUMERIC;
    uas_score NUMERIC;
    tugas_score NUMERIC;
    final_score NUMERIC;
BEGIN
    -- Loop through each student
    FOR student_record IN SELECT id, name FROM students LOOP
        -- Loop through each subject
        FOREACH subject_name IN ARRAY subjects LOOP
            -- Generate random scores
            uts_score := 70 + (random() * 30); -- Random between 70-100
            uas_score := 70 + (random() * 30); -- Random between 70-100
            tugas_score := 75 + (random() * 25); -- Random between 75-100
            
            -- Calculate final grade (UTS 30%, UAS 40%, Tugas 30%)
            final_score := (uts_score * 0.3) + (uas_score * 0.4) + (tugas_score * 0.3);
            
            -- Insert grade record
            INSERT INTO grades (student_id, subject, semester, year, uts, uas, tugas, final_grade, created_by)
            VALUES (
                student_record.id,
                subject_name,
                1, -- Semester 1
                2024, -- Year 2024
                ROUND(uts_score, 2),
                ROUND(uas_score, 2),
                ROUND(tugas_score, 2),
                ROUND(final_score, 2),
                '00000000-0000-0000-0000-000000000001'
            )
            ON CONFLICT (student_id, subject, semester, year) DO NOTHING;
        END LOOP;
    END LOOP;
END $$;