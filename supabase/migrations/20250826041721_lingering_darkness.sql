/*
  # Insert sample rooms data

  Sample data for rooms and exam supervisors for development and testing
*/

-- Insert sample rooms
INSERT INTO rooms (room_code, room_name, room_type, capacity, floor, building, facilities, status) VALUES
  ('R001', 'Ruang Kelas 10-A', 'kelas', 35, 'Lantai 1', 'Gedung Utama', 'Proyektor, AC, Papan Tulis', 'aktif'),
  ('R002', 'Ruang Kelas 10-B', 'kelas', 35, 'Lantai 1', 'Gedung Utama', 'Proyektor, AC, Papan Tulis', 'aktif'),
  ('R003', 'Ruang Kelas 11-A', 'kelas', 35, 'Lantai 2', 'Gedung Utama', 'Proyektor, AC, Papan Tulis', 'aktif'),
  ('R004', 'Ruang Kelas 11-B', 'kelas', 35, 'Lantai 2', 'Gedung Utama', 'Proyektor, AC, Papan Tulis', 'aktif'),
  ('R005', 'Ruang Kelas 12-A', 'kelas', 35, 'Lantai 3', 'Gedung Utama', 'Proyektor, AC, Papan Tulis', 'aktif'),
  ('R006', 'Ruang Kelas 12-B', 'kelas', 35, 'Lantai 3', 'Gedung Utama', 'Proyektor, AC, Papan Tulis', 'aktif'),
  ('LAB001', 'Laboratorium Fisika', 'laboratorium', 30, 'Lantai 2', 'Gedung Sains', 'Alat Praktikum Fisika, AC', 'aktif'),
  ('LAB002', 'Laboratorium Kimia', 'laboratorium', 30, 'Lantai 2', 'Gedung Sains', 'Alat Praktikum Kimia, AC', 'aktif'),
  ('LAB003', 'Laboratorium Biologi', 'laboratorium', 30, 'Lantai 3', 'Gedung Sains', 'Alat Praktikum Biologi, AC', 'aktif'),
  ('LAB004', 'Laboratorium Komputer', 'laboratorium', 40, 'Lantai 1', 'Gedung TI', '40 Unit PC, AC, Proyektor', 'aktif'),
  ('LIB001', 'Perpustakaan Utama', 'perpustakaan', 100, 'Lantai 1', 'Gedung Perpustakaan', 'AC, WiFi, Meja Baca', 'aktif'),
  ('AULA001', 'Aula Serbaguna', 'aula', 500, 'Lantai 1', 'Gedung Aula', 'Sound System, Proyektor, AC', 'aktif'),
  ('OFF001', 'Ruang Guru', 'kantor', 20, 'Lantai 1', 'Gedung Utama', 'AC, WiFi, Meja Kerja', 'aktif'),
  ('OFF002', 'Ruang Kepala Sekolah', 'kantor', 10, 'Lantai 2', 'Gedung Utama', 'AC, WiFi, Ruang Tamu', 'aktif'),
  ('OFF003', 'Ruang Tata Usaha', 'kantor', 15, 'Lantai 1', 'Gedung Utama', 'AC, WiFi, Komputer', 'aktif')
ON CONFLICT (room_code) DO NOTHING;

-- Insert sample exam supervisors (get actual room and profile IDs)
DO $$
DECLARE
    room_record RECORD;
    profile_record RECORD;
    exam_subjects TEXT[] := ARRAY['Matematika', 'Bahasa Indonesia', 'Bahasa Inggris', 'Fisika', 'Kimia', 'Biologi'];
    classes TEXT[] := ARRAY['10-A', '10-B', '11-A', '11-B', '12-A', '12-B'];
    subject_name TEXT;
    class_name TEXT;
    exam_date DATE;
BEGIN
    -- Get sample dates for next week
    exam_date := CURRENT_DATE + INTERVAL '7 days';
    
    -- Loop through subjects and classes to create exam schedule
    FOREACH subject_name IN ARRAY exam_subjects LOOP
        FOREACH class_name IN ARRAY classes LOOP
            -- Get a random room (classroom type)
            SELECT id INTO room_record FROM rooms WHERE room_type = 'kelas' ORDER BY random() LIMIT 1;
            
            -- Get a random supervisor (staff or admin)
            SELECT id INTO profile_record FROM profiles WHERE role IN ('admin', 'staff') ORDER BY random() LIMIT 1;
            
            -- Insert exam supervisor record
            INSERT INTO exam_supervisors (
                exam_name, 
                exam_date, 
                exam_time_start, 
                exam_time_end, 
                room_id, 
                supervisor_id, 
                subject, 
                class, 
                notes,
                created_by
            )
            VALUES (
                'Ujian Tengah Semester - ' || subject_name,
                exam_date,
                '08:00',
                '10:00',
                room_record.id,
                profile_record.id,
                subject_name,
                class_name,
                'Ujian tengah semester untuk mata pelajaran ' || subject_name || ' kelas ' || class_name,
                profile_record.id
            )
            ON CONFLICT (exam_date, exam_time_start, room_id) DO NOTHING;
            
            -- Move to next day for next exam
            exam_date := exam_date + INTERVAL '1 day';
        END LOOP;
    END LOOP;
END $$;