/*
  # Create documents table

  1. New Tables
    - `documents`
      - `id` (uuid, primary key)
      - `title` (text, document title)
      - `description` (text, document description)
      - `file_name` (text, original file name)
      - `file_path` (text, storage path)
      - `file_size` (bigint, file size in bytes)
      - `file_type` (text, mime type)
      - `category` (text, document category)
      - `uploaded_by` (uuid, references profiles)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `documents` table
    - Add policies for authenticated access
*/

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint NOT NULL DEFAULT 0,
  file_type text NOT NULL,
  category text NOT NULL CHECK (category IN ('kurikulum', 'administrasi', 'laporan', 'lainnya')),
  uploaded_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all documents
CREATE POLICY "Authenticated users can view documents"
  ON documents
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Staff can manage documents
CREATE POLICY "Staff can manage documents"
  ON documents
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS documents_category_idx ON documents(category);
CREATE INDEX IF NOT EXISTS documents_file_type_idx ON documents(file_type);
CREATE INDEX IF NOT EXISTS documents_created_at_idx ON documents(created_at DESC);