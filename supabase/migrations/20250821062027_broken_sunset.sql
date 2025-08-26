/*
  # Create students table

  1. New Tables
    - `students`
      - `id` (uuid, primary key)
      - `nis` (text, unique, student ID number)
      - `name` (text, student full name)
      - `class` (text, student class)
      - `gender` (text, L or P)
      - `birth_date` (date)
      - `address` (text)
      - `phone` (text, student phone)
      - `parent_phone` (text, parent phone)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `students` table
    - Add policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nis text UNIQUE NOT NULL,
  name text NOT NULL,
  class text NOT NULL,
  gender text NOT NULL CHECK (gender IN ('L', 'P')),
  birth_date date NOT NULL,
  address text NOT NULL,
  phone text,
  parent_phone text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all students
CREATE POLICY "Authenticated users can view students"
  ON students
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Only admins and staff can manage students
CREATE POLICY "Staff can manage students"
  ON students
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Index for better performance
CREATE INDEX IF NOT EXISTS students_nis_idx ON students(nis);
CREATE INDEX IF NOT EXISTS students_class_idx ON students(class);
CREATE INDEX IF NOT EXISTS students_name_idx ON students(name);