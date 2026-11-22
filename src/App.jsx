import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImageProvider } from './context/ImageContext';
import { HospitalDataProvider } from './context/HospitalDataContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import StaffLoginPage from './pages/StaffLoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import ReceptionDashboardPage from './pages/ReceptionDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { useRouter, matchPath } from './context/RouterContext';
import { usePatientSession, useDoctorSession } from './hooks/usePortal';
import { ToastProvider } from './components/portal/ui';
import { listDoctors } from './data/portal/doctors';
import { getSpeciality } from './data/portal/specialities';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import SpecialitiesPage from './pages/portal/SpecialitiesPage';
import BookAppointmentPage from './pages/portal/BookAppointmentPage';
import PaymentPage from './pages/portal/PaymentPage';
import PaymentResultPage from './pages/portal/PaymentResultPage';
import PatientLoginPage from './pages/portal/PatientLoginPage';
import PatientRegisterPage from './pages/portal/PatientRegisterPage';
import DoctorLoginPage from './pages/portal/DoctorLoginPage';
import NotFoundPage from './pages/portal/NotFoundPage';
import PatientPortal from './pages/patient/PatientPortal';
import DoctorPortal from './pages/doctor/DoctorPortal';
import WhatsAppFloatingButton from './components/common/WhatsAppFloatingButton';
import LenisScroll from './components/common/LenisScroll';
import PageSkeleton from './components/common/SkeletonLoader';

// Legacy page keys used by existing public pages (onNavigate('about') etc.) -> URL paths.
const PAGE_PATHS = {
  home: '/',
  about: '/about',
  services: '/services',
  contact: '/contact',
  specialities: '/specialities',
  login: '/login',
};

const pageKeyFor = (path) => {
  if (path.startsWith('/services')) return 'services';
  if (path.startsWith('/specialities') || path.startsWith('/book') || path.startsWith('/pay')) return 'specialities';
  return Object.keys(PAGE_PATHS).find((k) => PAGE_PATHS[k] === path) || '';
};

export function App() {
  const { path, navigate } = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const { active: activePatient } = usePatientSession();
  const { doctor } = useDoctorSession();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (path === '/doctor/login' && doctor) navigate('/doctor/dashboard', { replace: true });
  }, [path, doctor, navigate]);

  const handleNavigate = (page) => navigate(PAGE_PATHS[page] || '/');

  const handleSelectSpeciality = (slug) => navigate(`/services/${slug}`);

  // Every "Book / Consult" entry point leads into the online booking flow.
  const openBooking = (dept = '', doctorName = '') => {
    const doctorMatch = doctorName && listDoctors({ onlineOnly: true }).find((d) => d.name === doctorName);
    if (doctorMatch) navigate(`/book/${doctorMatch.id}`);
    else if (getSpeciality(dept)) navigate(`/specialities/${dept}`);
    else navigate('/specialities');
  };

  if (isLoading) {
    return <PageSkeleton />;
  }

  // Separate Dedicated Admin Login Screen
  if (path === '/admin/login') {
    return <AuthProvider><ToastProvider><AdminLoginPage /></ToastProvider></AuthProvider>;
  }

  // Hospital staff / Receptionist sign-in
  if (['/staff/login', '/reception/login'].includes(path)) {
    return <AuthProvider><ToastProvider><StaffLoginPage /></ToastProvider></AuthProvider>;
  }
  if (path === '/reception' || path.startsWith('/reception/')) {
    return (
      <HospitalDataProvider>
        <AuthProvider>
          <ToastProvider>
            <ProtectedRoute requiredRole="receptionist" onNavigate={navigate}>
              <ReceptionDashboardPage onNavigate={navigate} />
            </ProtectedRoute>
          </ToastProvider>
        </AuthProvider>
      </HospitalDataProvider>
    );
  }
  if (path === '/admin' || path.startsWith('/admin/')) {
    return (
      <HospitalDataProvider>
        <AuthProvider>
          <ProtectedRoute requiredRole="admin" onNavigate={navigate}>
            <AdminDashboardPage onNavigate={navigate} />
          </ProtectedRoute>
        </AuthProvider>
      </HospitalDataProvider>
    );
  }

  // Authenticated portals use their own app shell.
  const isPatientArea = path.startsWith('/patient/') && !['/patient/login', '/patient/register'].includes(path);
  if (isPatientArea && activePatient) return <ToastProvider><PatientPortal /></ToastProvider>;
  const isDoctorArea = path.startsWith('/doctor/') && path !== '/doctor/login';
  if (isDoctorArea && doctor) return <ToastProvider><DoctorPortal /></ToastProvider>;
  if (path === '/doctor/login' && doctor) return null;

  let page;
  let params;
  if (path === '/') page = <HomePage onNavigate={handleNavigate} onSelectSpeciality={handleSelectSpeciality} onOpenAppointment={openBooking} />;
  else if (path === '/about') page = <AboutPage onNavigate={handleNavigate} onOpenAppointment={openBooking} />;
  else if (path === '/services') page = <ServicesPage onSelectSpeciality={handleSelectSpeciality} onOpenAppointment={openBooking} />;
  else if ((params = matchPath('/services/:slug', path))) {
    page = <ServiceDetailPage slug={params.slug} onBack={() => navigate('/services')} onOpenAppointment={openBooking} />;
  } else if (path === '/contact') page = <ContactPage onOpenAppointment={openBooking} />;
  else if (path === '/specialities') page = <SpecialitiesPage />;
  else if ((params = matchPath('/specialities/:id', path))) page = <SpecialitiesPage specialityId={params.id} />;
  else if ((params = matchPath('/book/:doctorId', path))) page = <BookAppointmentPage doctorId={params.doctorId} />;
  else if ((params = matchPath('/pay/:id', path))) page = <PaymentPage appointmentId={params.id} />;
  else if ((params = matchPath('/payment/:id', path))) page = <PaymentResultPage transactionId={params.id} />;
  else if (path === '/login') page = <LoginPage />;
  else if (path === '/patient/login' || isPatientArea || path === '/patient') page = <PatientLoginPage />;
  else if (path === '/patient/register') page = <PatientRegisterPage />;
  else if (path === '/doctor/login' || isDoctorArea || path === '/doctor') page = <DoctorLoginPage />;
  else page = <NotFoundPage />;

  return (
    <HospitalDataProvider>
      <ImageProvider>
        <ToastProvider>
          <LenisScroll />
          <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#2A2A2E] selection:bg-[#B8643C] selection:text-white transition-colors duration-300">
            <Navbar currentPage={pageKeyFor(path)} onNavigate={handleNavigate} onOpenAppointment={() => openBooking()} />

            <main className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={path}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  {page}
                </motion.div>
              </AnimatePresence>
            </main>

            <Footer onNavigate={handleNavigate} onOpenAppointment={() => openBooking()} />
            {!/^\/(book|pay|payment)\//.test(path) && <WhatsAppFloatingButton />}
          </div>
        </ToastProvider>
      </ImageProvider>
    </HospitalDataProvider>
  );
}

export default App;
