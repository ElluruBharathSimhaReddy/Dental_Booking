import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Dentist {
  id: string;
  name: string;
  photo_url: string;
  qualification: string;
  years_of_experience: number;
  specialization: string;
  clinic_name: string;
  address: string;
  location: string;
  rating: number;
  consultation_fee: number;
  available_days: string[];
  available_time_start: string;
  available_time_end: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  dentist_id: string;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  age: number;
  gender: string;
  appointment_date: string;
  appointment_time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes: string;
  created_at: string;
  updated_at: string;
  dentists?: Dentist;
}
