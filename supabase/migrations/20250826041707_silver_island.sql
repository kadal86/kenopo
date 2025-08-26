/*
  # Create rooms table

  1. New Tables
    - `rooms`
      - `id` (uuid, primary key)
      - `room_code` (text, unique room identifier)
      - `room_name` (text, room name)
      - `room_type` (text, type of room)
      - `capacity` (integer, room capacity)
      - `floor` (text, floor location)
      - `building` (text, building name)
      - `facilities` (text, available facilities)
      - `status` (text, room status)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `rooms` table
    - Add policies for authenticated access
*/

CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code text UNIQUE NOT NULL,
  room_name text NOT NULL,
  room_type text NOT NULL CHECK (room_type IN ('kelas', 'laboratorium', 'perpustakaan', 'aula', 'kantor', 'lainnya')),
  capacity integer NOT NULL DEFAULT 0,
  floor text NOT NULL,
  building text NOT NULL,
  facilities text DEFAULT '',
  status text NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'maintenance', 'tidak_aktif')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view rooms
CREATE POLICY "Anyone can view rooms"
  ON rooms
  FOR SELECT
  USING (true);

-- Policy: Staff can manage rooms
CREATE POLICY "Staff can manage rooms"
  ON rooms
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS rooms_room_code_idx ON rooms(room_code);
CREATE INDEX IF NOT EXISTS rooms_room_type_idx ON rooms(room_type);
CREATE INDEX IF NOT EXISTS rooms_status_idx ON rooms(status);
CREATE INDEX IF NOT EXISTS rooms_building_floor_idx ON rooms(building, floor);