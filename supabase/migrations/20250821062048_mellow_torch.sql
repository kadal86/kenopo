/*
  # Create grades table

  1. New Tables
    - `grades`
      - `id` (uuid, primary key)
      - `student_id` (uuid, references students)
      - `subject` (text, subject name)
      - `semester` (integer, semester number)
      - `year` (integer, academic year)
      - `uts` (numeric, UTS score)
      - `uas` (numeric, UAS score)
      - `tugas` (numeric, assignment score)
      - `final_grade` (numeric, calculated final grade)
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `grades` table
    - Add policies for authenticated access
*/

CREATE TABLE IF NOT EXISTS grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject text NOT NULL,
  semester integer NOT NULL CHECK (semester IN (1, 2)),
  year integer NOT NULL CHECK (year >= 2020 AND year <= 2030),
  uts numeric(5,2) NOT NULL CHECK (uts >= 0 AND uts <= 100),
  uas numeric(5,2) NOT NULL CHECK (uas >= 0 AND uas <= 100),
  tugas numeric(5,2) NOT NULL CHECK (tugas >= 0 AND tugas <= 100),
  final_grade numeric(5,2) NOT NULL CHECK (final_grade >= 0 AND final_grade <= 100),
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  
  -- Unique constraint to prevent duplicate grades for same student/subject/semester/year
  UNIQUE(student_id, subject, semester, year)
);

-- Enable RLS
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all grades
CREATE POLICY "Authenticated users can view grades"
  ON grades
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Staff can manage grades
CREATE POLICY "Staff can manage grades"
  ON grades
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS grades_student_id_idx ON grades(student_id);
CREATE INDEX IF NOT EXISTS grades_subject_idx ON grades(subject);
CREATE INDEX IF NOT EXISTS grades_semester_year_idx ON grades(semester, year);
CREATE INDEX IF NOT EXISTS grades_final_grade_idx ON grades(final_grade);