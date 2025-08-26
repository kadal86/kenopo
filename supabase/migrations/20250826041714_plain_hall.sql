/*
  # Create exam supervisors table

  1. New Tables
    - `exam_supervisors`
      - `id` (uuid, primary key)
      - `exam_name` (text, exam name)
      - `exam_date` (date, exam date)
      - `exam_time_start` (time, start time)
      - `exam_time_end` (time, end time)
      - `room_id` (uuid, references rooms)
      - `supervisor_id` (uuid, references profiles)
      - `subject` (text, exam subject)
      - `class` (text, class taking exam)
      - `notes` (text, additional notes)
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `exam_supervisors` table
    - Add policies for authenticated access
*/

CREATE TABLE IF NOT EXISTS exam_supervisors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_name text NOT NULL,
  exam_date date NOT NULL,
  exam_time_start time NOT NULL,
  exam_time_end time NOT NULL,
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  supervisor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject text NOT NULL,
  class text NOT NULL,
  notes text DEFAULT '',
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  
  -- Unique constraint to prevent double booking
  UNIQUE(exam_date, exam_time_start, room_id),
  UNIQUE(exam_date, exam_time_start, supervisor_id)
);

-- Enable RLS
ALTER TABLE exam_supervisors ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view exam supervisors
CREATE POLICY "Authenticated users can view exam supervisors"
  ON exam_supervisors
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Staff can manage exam supervisors
CREATE POLICY "Staff can manage exam supervisors"
  ON exam_supervisors
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS exam_supervisors_exam_date_idx ON exam_supervisors(exam_date);
CREATE INDEX IF NOT EXISTS exam_supervisors_room_id_idx ON exam_supervisors(room_id);
CREATE INDEX IF NOT EXISTS exam_supervisors_supervisor_id_idx ON exam_supervisors(supervisor_id);
CREATE INDEX IF NOT EXISTS exam_supervisors_class_idx ON exam_supervisors(class);