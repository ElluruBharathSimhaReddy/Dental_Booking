import { useState } from 'react';
import { Navigation } from './components/Navigation';
import { DentistList } from './components/DentistList';
import { BookAppointment } from './components/BookAppointment';
import { AdminPanel } from './components/AdminPanel';
import { ToastContainer } from './components/ui/Toast';
import { useToast } from './hooks/useToast';
import { Dentist } from './lib/supabase';

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'admin'>('home');
  const [selectedDentist, setSelectedDentist] = useState<Dentist | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  const handleBookAppointment = (dentist: Dentist) => {
    setSelectedDentist(dentist);
    setIsBookingModalOpen(true);
  };

  const handleBookingSuccess = (message: string) => {
    addToast(message, 'success');
  };

  const handleBookingError = (message: string) => {
    addToast(message, 'error');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation currentView={currentView} onNavigate={setCurrentView} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'home' ? (
          <DentistList onBookAppointment={handleBookAppointment} />
        ) : (
          <AdminPanel onSuccess={handleBookingSuccess} onError={handleBookingError} />
        )}
      </main>

      <BookAppointment
        dentist={selectedDentist}
        isOpen={isBookingModalOpen}
        onClose={() => {
          setIsBookingModalOpen(false);
          setSelectedDentist(null);
        }}
        onSuccess={handleBookingSuccess}
        onError={handleBookingError}
      />

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default App;
