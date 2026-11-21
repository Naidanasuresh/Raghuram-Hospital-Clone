import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImageProvider } from './context/ImageContext';
import { HospitalDataProvider } from './context/HospitalDataContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ReceptionDashboardPage from './pages/ReceptionDashboardPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppointmentModal from './components/common/AppointmentModal';
import WhatsAppFloatingButton from './components/common/WhatsAppFloatingButton';
import ImageManagerDrawer from './components/admin/ImageManagerDrawer';
import LenisScroll from './components/common/LenisScroll';
import PageSkeleton from './components/common/SkeletonLoader';

export function App() {
  const [currentPage, setCurrentPage] = useState('home'); // 'home', 'about', 'services', 'service-detail', 'contact'
  const [currentPath, setCurrentPath] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname;
    }
    return '/';
  });
  const [selectedSpeciality, setSelectedSpeciality] = useState('obgyn');
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [appointmentDept, setAppointmentDept] = useState('');
  const [appointmentDoc, setAppointmentDoc] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleInternalNavigate = (targetPath) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentPath(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    // Low internet / initial render skeleton loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSpeciality = (slug) => {
    setSelectedSpeciality(slug);
    setCurrentPage('service-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAppointment = (dept = '', doc = '') => {
    setAppointmentDept(dept);
    setAppointmentDoc(doc);
    setIsAppointmentOpen(true);
  };

  if (isLoading) {
    return <PageSkeleton />;
  }

  // 1. Internal Portal Routes (/admin, /reception, /login)
  if (currentPath.startsWith('/admin') && currentPath !== '/admin/login') {
    return (
      <HospitalDataProvider>
        <AuthProvider>
          <ProtectedRoute requiredRole="admin" onNavigate={handleInternalNavigate}>
            <AdminDashboardPage onNavigate={handleInternalNavigate} />
          </ProtectedRoute>
        </AuthProvider>
      </HospitalDataProvider>
    );
  }

  if (currentPath.startsWith('/reception')) {
    return (
      <HospitalDataProvider>
        <AuthProvider>
          <ProtectedRoute requiredRole="receptionist" onNavigate={handleInternalNavigate}>
            <ReceptionDashboardPage onNavigate={handleInternalNavigate} />
          </ProtectedRoute>
        </AuthProvider>
      </HospitalDataProvider>
    );
  }

  if (currentPath === '/login' || currentPath === '/admin/login') {
    return (
      <HospitalDataProvider>
        <AuthProvider>
          <LoginPage onNavigate={handleInternalNavigate} />
        </AuthProvider>
      </HospitalDataProvider>
    );
  }

  // 2. Public Hospital Website (100% Unchanged UI, Design, Content & Layout)
  return (
    <HospitalDataProvider>
      <AuthProvider>
        <ImageProvider>
          <LenisScroll />
          <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#2A2A2E] selection:bg-[#B8643C] selection:text-white transition-colors duration-300">
            
            {/* Navigation Bar */}
            <Navbar
              currentPage={currentPage}
              onNavigate={handleNavigate}
              onOpenAppointment={() => handleOpenAppointment()}
            />

            {/* Main Content Area - Multi-Page Views with Soft Transition */}
            <main className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  {currentPage === 'home' && (
                    <HomePage
                      onNavigate={handleNavigate}
                      onSelectSpeciality={handleSelectSpeciality}
                      onOpenAppointment={handleOpenAppointment}
                    />
                  )}

                  {currentPage === 'about' && (
                    <AboutPage
                      onNavigate={handleNavigate}
                      onOpenAppointment={handleOpenAppointment}
                    />
                  )}

                  {currentPage === 'services' && (
                    <ServicesPage
                      onSelectSpeciality={handleSelectSpeciality}
                      onOpenAppointment={handleOpenAppointment}
                    />
                  )}

                  {currentPage === 'service-detail' && (
                    <ServiceDetailPage
                      slug={selectedSpeciality}
                      onBack={() => handleNavigate('services')}
                      onOpenAppointment={handleOpenAppointment}
                    />
                  )}

                  {currentPage === 'contact' && (
                    <ContactPage
                      onOpenAppointment={handleOpenAppointment}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>

            {/* Footer */}
            <Footer
              onNavigate={handleNavigate}
              onOpenAppointment={() => handleOpenAppointment()}
            />

            {/* Interactive Appointment Modal */}
            <AppointmentModal
              isOpen={isAppointmentOpen}
              onClose={() => setIsAppointmentOpen(false)}
              initialDept={appointmentDept}
              initialDoctor={appointmentDoc}
            />

            {/* Floating WhatsApp Widget */}
            <WhatsAppFloatingButton />

            {/* Admin Image Manager Drawer */}
            <ImageManagerDrawer />

          </div>
        </ImageProvider>
      </AuthProvider>
    </HospitalDataProvider>
  );
}

export default App;
