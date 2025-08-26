/*
  # Create schedules table

  1. New Tables
    - `schedules`
      - `id` (uuid, primary key)
      - `title` (text, schedule title)
      - `description` (text, schedule description)
      - `date` (date, schedule date)
      - `start_time` (time, start time)
      - `end_time` (time, end time)
      - `location` (text, location)
      - `type` (text, schedule type)
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `schedules` table
    - Add policies for public viewing and staff management
*/

CREATE TABLE IF NOT EXISTS schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  location text NOT NULL,
  type text NOT NULL CHECK (type IN ('akademik', 'ekstrakurikuler', 'rapat', 'acara')),
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view schedules (public calendar)
CREATE POLICY "Anyone can view schedules"
  ON schedules
  FOR SELECT
  USING (true);

-- Policy: Staff can manage schedules
CREATE POLICY "Staff can manage schedules"
  ON schedules
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS schedules_date_idx ON schedules(date);
CREATE INDEX IF NOT EXISTS schedules_type_idx ON schedules(type);
CREATE INDEX IF NOT EXISTS schedules_created_at_idx ON schedules(created_at DESC);