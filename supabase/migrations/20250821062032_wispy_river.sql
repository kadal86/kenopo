/*
  # Create announcements table

  1. New Tables
    - `announcements`
      - `id` (uuid, primary key)
      - `title` (text, announcement title)
      - `content` (text, announcement content)
      - `category` (text, category type)
      - `priority` (text, priority level)
      - `published` (boolean, publication status)
      - `author_id` (uuid, references profiles)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `announcements` table
    - Add policies for public viewing and staff management
*/

CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL CHECK (category IN ('umum', 'akademik', 'ekstrakurikuler')),
  priority text NOT NULL DEFAULT 'sedang' CHECK (priority IN ('rendah', 'sedang', 'tinggi')),
  published boolean DEFAULT false,
  author_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can view published announcements
CREATE POLICY "Anyone can view published announcements"
  ON announcements
  FOR SELECT
  USING (published = true);

-- Policy: Authenticated users can view all announcements
CREATE POLICY "Authenticated users can view all announcements"
  ON announcements
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Staff can manage announcements
CREATE POLICY "Staff can manage announcements"
  ON announcements
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS announcements_published_idx ON announcements(published);
CREATE INDEX IF NOT EXISTS announcements_category_idx ON announcements(category);
CREATE INDEX IF NOT EXISTS announcements_priority_idx ON announcements(priority);
CREATE INDEX IF NOT EXISTS announcements_created_at_idx ON announcements(created_at DESC);