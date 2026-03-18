import { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Stethoscope, Loader2 } from 'lucide-react';
import { supabase, Dentist } from '../lib/supabase';
import { DentistCard } from './DentistCard';
import { Input } from './ui/Input';
import { Select } from './ui/Select';

interface DentistListProps {
  onBookAppointment: (dentist: Dentist) => void;
}

export function DentistList({ onBookAppointment }: DentistListProps) {
  const [dentists, setDentists] = useState<Dentist[]>([]);
  const [filteredDentists, setFilteredDentists] = useState<Dentist[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [specializationFilter, setSpecializationFilter] = useState('all');

  useEffect(() => {
    fetchDentists();
  }, []);

  useEffect(() => {
    filterDentists();
  }, [searchQuery, locationFilter, specializationFilter, dentists]);

  const fetchDentists = async () => {
    try {
      const { data, error } = await supabase
        .from('dentists')
        .select('*')
        .order('rating', { ascending: false });

      if (error) throw error;
      setDentists(data || []);
      setFilteredDentists(data || []);
    } catch (error) {
      console.error('Error fetching dentists:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDentists = () => {
    let filtered = [...dentists];

    if (searchQuery) {
      filtered = filtered.filter(
        (dentist) =>
          dentist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dentist.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
          dentist.clinic_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (locationFilter !== 'all') {
      filtered = filtered.filter((dentist) => dentist.location === locationFilter);
    }

    if (specializationFilter !== 'all') {
      filtered = filtered.filter((dentist) => dentist.specialization === specializationFilter);
    }

    setFilteredDentists(filtered);
  };

  const locations = ['all', ...Array.from(new Set(dentists.map((d) => d.location)))];
  const specializations = ['all', ...Array.from(new Set(dentists.map((d) => d.specialization)))];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading dentists...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-12 px-4 mb-8 rounded-2xl shadow-lg">
        <h1 className="text-4xl font-bold mb-3 text-center">Find Your Perfect Dentist</h1>
        <p className="text-blue-100 text-center text-lg">Book appointments with top-rated dental professionals</p>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Search & Filter</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search by name, clinic, or specialization..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            options={locations.map((loc) => ({
              value: loc,
              label: loc === 'all' ? 'All Locations' : loc,
            }))}
          />

          <Select
            value={specializationFilter}
            onChange={(e) => setSpecializationFilter(e.target.value)}
            options={specializations.map((spec) => ({
              value: spec,
              label: spec === 'all' ? 'All Specializations' : spec,
            }))}
          />
        </div>

        <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Stethoscope className="w-4 h-4" />
            <span>{filteredDentists.length} dentists found</span>
          </div>
          {(searchQuery || locationFilter !== 'all' || specializationFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setLocationFilter('all');
                setSpecializationFilter('all');
              }}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {filteredDentists.length === 0 ? (
        <div className="text-center py-12">
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No dentists found</h3>
          <p className="text-gray-500">Try adjusting your filters or search criteria</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDentists.map((dentist) => (
            <DentistCard
              key={dentist.id}
              dentist={dentist}
              onBookAppointment={onBookAppointment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
