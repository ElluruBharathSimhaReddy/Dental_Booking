import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Mail, Phone, FileText } from 'lucide-react';
import { supabase, Dentist } from '../lib/supabase';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';

interface BookAppointmentProps {
  dentist: Dentist | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function BookAppointment({
  dentist,
  isOpen,
  onClose,
  onSuccess,
  onError,
}: BookAppointmentProps) {
  const [formData, setFormData] = useState({
    patient_name: '',
    patient_email: '',
    patient_phone: '',
    age: '',
    gender: '',
    appointment_date: '',
    appointment_time: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);

  useEffect(() => {
    if (dentist && formData.appointment_date) {
      generateTimeSlots();
      fetchBookedSlots();
    }
  }, [dentist, formData.appointment_date]);

  const generateTimeSlots = () => {
    if (!dentist) return;

    const slots: string[] = [];
    const startHour = parseInt(dentist.available_time_start.split(':')[0]);
    const endHour = parseInt(dentist.available_time_end.split(':')[0]);

    for (let hour = startHour; hour < endHour; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }

    setAvailableSlots(slots);
  };

  const fetchBookedSlots = async () => {
    if (!dentist || !formData.appointment_date) return;

    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('appointment_time')
        .eq('dentist_id', dentist.id)
        .eq('appointment_date', formData.appointment_date)
        .in('status', ['pending', 'confirmed']);

      if (error) throw error;

      setBookedSlots(data?.map((apt) => apt.appointment_time) || []);
    } catch (error) {
      console.error('Error fetching booked slots:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!dentist) return;

    if (!formData.patient_name || !formData.patient_email || !formData.patient_phone ||
        !formData.age || !formData.gender || !formData.appointment_date ||
        !formData.appointment_time) {
      onError('Please fill in all required fields');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.patient_email)) {
      onError('Please enter a valid email address');
      return;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.patient_phone)) {
      onError('Please enter a valid 10-digit phone number');
      return;
    }

    const selectedDate = new Date(formData.appointment_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      onError('Please select a future date');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from('appointments').insert([
        {
          dentist_id: dentist.id,
          patient_name: formData.patient_name,
          patient_email: formData.patient_email,
          patient_phone: formData.patient_phone,
          age: parseInt(formData.age),
          gender: formData.gender,
          appointment_date: formData.appointment_date,
          appointment_time: formData.appointment_time,
          notes: formData.notes,
          status: 'pending',
        },
      ]);

      if (error) throw error;

      onSuccess(`Appointment booked successfully with ${dentist.name}!`);
      setFormData({
        patient_name: '',
        patient_email: '',
        patient_phone: '',
        age: '',
        gender: '',
        appointment_date: '',
        appointment_time: '',
        notes: '',
      });
      onClose();
    } catch (error) {
      console.error('Error booking appointment:', error);
      onError('Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!dentist) return null;

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Book Appointment" size="lg">
      <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-2">{dentist.name}</h3>
        <p className="text-sm text-gray-600">{dentist.specialization}</p>
        <p className="text-sm text-gray-600">{dentist.clinic_name}</p>
        <p className="text-sm font-semibold text-green-600 mt-2">
          Consultation Fee: ₹{dentist.consultation_fee}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            value={formData.patient_name}
            onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="john@example.com"
            value={formData.patient_email}
            onChange={(e) => setFormData({ ...formData, patient_email: e.target.value })}
            required
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="9876543210"
            value={formData.patient_phone}
            onChange={(e) => setFormData({ ...formData, patient_phone: e.target.value })}
            required
            maxLength={10}
          />

          <Input
            label="Age"
            type="number"
            placeholder="25"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            required
            min="1"
            max="120"
          />

          <Select
            label="Gender"
            value={formData.gender}
            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            options={[
              { value: '', label: 'Select Gender' },
              { value: 'Male', label: 'Male' },
              { value: 'Female', label: 'Female' },
              { value: 'Other', label: 'Other' },
            ]}
            required
          />

          <Input
            label="Appointment Date"
            type="date"
            value={formData.appointment_date}
            onChange={(e) => {
              setFormData({ ...formData, appointment_date: e.target.value, appointment_time: '' });
            }}
            required
            min={minDate}
          />
        </div>

        {formData.appointment_date && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Time Slot
            </label>
            <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-gray-50 rounded-lg">
              {availableSlots.map((slot) => {
                const isBooked = bookedSlots.includes(slot);
                const isSelected = formData.appointment_time === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => !isBooked && setFormData({ ...formData, appointment_time: slot })}
                    disabled={isBooked}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-md'
                        : isBooked
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-300'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {bookedSlots.length > 0 && `${bookedSlots.length} slots already booked`}
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Additional Notes (Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Any specific concerns or requirements..."
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={loading} className="flex-1">
            Confirm Booking
          </Button>
        </div>
      </form>
    </Modal>
  );
}
