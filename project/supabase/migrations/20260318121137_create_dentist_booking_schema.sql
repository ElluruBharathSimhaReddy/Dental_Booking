/*
  # Dentist Appointment Booking Platform Schema

  ## Overview
  Complete database schema for a dentist appointment booking system with dentists and appointments management.

  ## New Tables
  
  ### `dentists`
  Stores information about dentists including their qualifications, experience, and clinic details.
  - `id` (uuid, primary key) - Unique identifier for each dentist
  - `name` (text) - Full name of the dentist
  - `photo_url` (text) - Profile photo URL
  - `qualification` (text) - Educational qualifications (e.g., BDS, MDS)
  - `years_of_experience` (integer) - Years of professional experience
  - `specialization` (text) - Area of specialization (e.g., Orthodontics, Cosmetic Dentistry)
  - `clinic_name` (text) - Name of the dental clinic
  - `address` (text) - Full address of the clinic
  - `location` (text) - City/area for easier filtering
  - `rating` (numeric) - Average rating out of 5
  - `consultation_fee` (integer) - Consultation fee amount
  - `available_days` (text[]) - Array of available days
  - `available_time_start` (text) - Start time for appointments
  - `available_time_end` (text) - End time for appointments
  - `created_at` (timestamptz) - Record creation timestamp

  ### `appointments`
  Stores all appointment bookings made by patients.
  - `id` (uuid, primary key) - Unique identifier for each appointment
  - `dentist_id` (uuid, foreign key) - References dentists table
  - `patient_name` (text) - Name of the patient
  - `patient_email` (text) - Email of the patient
  - `patient_phone` (text) - Contact number
  - `age` (integer) - Patient's age
  - `gender` (text) - Patient's gender
  - `appointment_date` (date) - Date of appointment
  - `appointment_time` (text) - Time slot for appointment
  - `status` (text) - Status: pending, confirmed, cancelled, completed
  - `notes` (text) - Additional notes or concerns
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on both tables
  - Public read access for dentists (for browsing)
  - Anyone can create appointments
  - Only authenticated users can view all appointments (admin panel)
  - Appointments can be updated by authenticated users
*/

-- Create dentists table
CREATE TABLE IF NOT EXISTS dentists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  photo_url text NOT NULL,
  qualification text NOT NULL,
  years_of_experience integer NOT NULL DEFAULT 0,
  specialization text NOT NULL,
  clinic_name text NOT NULL,
  address text NOT NULL,
  location text NOT NULL,
  rating numeric(3,2) DEFAULT 4.5,
  consultation_fee integer DEFAULT 500,
  available_days text[] DEFAULT ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  available_time_start text DEFAULT '09:00',
  available_time_end text DEFAULT '18:00',
  created_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dentist_id uuid NOT NULL REFERENCES dentists(id) ON DELETE CASCADE,
  patient_name text NOT NULL,
  patient_email text NOT NULL,
  patient_phone text NOT NULL,
  age integer NOT NULL,
  gender text NOT NULL,
  appointment_date date NOT NULL,
  appointment_time text NOT NULL,
  status text DEFAULT 'pending',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE dentists ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for dentists table
CREATE POLICY "Anyone can view dentists"
  ON dentists FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert dentists"
  ON dentists FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update dentists"
  ON dentists FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for appointments table
CREATE POLICY "Anyone can create appointments"
  ON appointments FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete appointments"
  ON appointments FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_appointments_dentist_id ON appointments(dentist_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_dentists_location ON dentists(location);
CREATE INDEX IF NOT EXISTS idx_dentists_specialization ON dentists(specialization);