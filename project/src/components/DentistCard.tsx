import { MapPin, Star, Briefcase, GraduationCap, DollarSign, Clock } from 'lucide-react';
import { Dentist } from '../lib/supabase';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

interface DentistCardProps {
  dentist: Dentist;
  onBookAppointment: (dentist: Dentist) => void;
}

export function DentistCard({ dentist, onBookAppointment }: DentistCardProps) {
  return (
    <Card hover className="animate-fade-in">
      <div className="flex flex-col h-full">
        <div className="relative h-48 bg-gradient-to-br from-blue-100 to-blue-50">
          <img
            src={dentist.photo_url}
            alt={dentist.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-gray-900">{dentist.rating}</span>
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col">
          <h3 className="text-xl font-bold text-gray-900 mb-1">{dentist.name}</h3>

          <div className="flex items-center gap-2 text-sm text-blue-600 mb-3">
            <GraduationCap className="w-4 h-4" />
            <span className="font-medium">{dentist.qualification}</span>
          </div>

          <div className="space-y-2 mb-4 flex-1">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Briefcase className="w-4 h-4 text-gray-400" />
              <span>{dentist.specialization}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>{dentist.years_of_experience} years experience</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="line-clamp-1">{dentist.clinic_name}, {dentist.location}</span>
            </div>

            <div className="flex items-center gap-2 text-sm font-semibold text-green-600">
              <DollarSign className="w-4 h-4" />
              <span>₹{dentist.consultation_fee} consultation</span>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100">
            <Button
              onClick={() => onBookAppointment(dentist)}
              variant="primary"
              className="w-full"
            >
              Book Appointment
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
