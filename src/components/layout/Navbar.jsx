import React, { useState, useEffect } from 'react';
import {
  Phone,
  Calendar,
  Menu,
  X,
  Ambulance,
  Mail,
  MapPin,
  ChevronRight,
  Sun,
  Moon,
  UserRound
} from 'lucide-react';
import { HOSPITAL_INFO } from '../../data/hospitalData';
import { useTheme } from '../../context/ThemeContext';
import { useRouter } from '../../context/RouterContext';
import { usePatientSession, useDoctorSession } from '../../hooks/usePortal';

export const Navbar = ({ currentPage, onNavigate, onOpenAppointment }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { navigate } = useRouter();
  const { active: activePatient } = usePatientSession();
  const { doctor } = useDoctorSession();
  const account = doctor
    ? { label: 'Doctor Portal', to: '/doctor/dashboard' }
    : activePatient
      ? { label: 'My Account', to: '/patient/dashboard' }
      : { label: 'Login', to: '/login' };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', page: 'home' },
    { name: 'About Us', page: 'about' },
    { name: 'Services', page: 'services' },
    { name: 'Find a Doctor', page: 'specialities' },
    { name: 'Contact Us', page: 'contact' },
  ];

  const handleLinkClick = (page) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Emergency Strip (Deep Warm Charcoal #1C1917 with Warm Linen Typography) */}
      <div className="bg-[#1C1917] text-[#EDEBE6] text-xs py-1.5 sm:py-2 px-3 sm:px-4 border-b border-[#2E2A27]">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
          
          {/* Mobile view (< sm): ONLY 24/7 Emergency phone link, centered and tappable */}
          <div className="sm:hidden w-full flex items-center justify-center">
            <a
              href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
              className="inline-flex items-center gap-1.5 text-white font-semibold text-xs hover:text-[#D4805A] transition-colors py-0.5 min-h-[32px]"
            >
              <Ambulance className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
              <span>24/7 Emergency: {HOSPITAL_INFO.emergencyPhone}</span>
            </a>
          </div>

          {/* Location & 24/7 Emergency (Desktop & Tablet >= sm) */}
          <div className="hidden sm:flex items-center flex-wrap gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-stone-300">
              <MapPin className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
              <span>Prathipadu (near Kakinada), Andhra Pradesh</span>
            </span>

            <span className="text-stone-600">|</span>

            <span className="flex items-center gap-1.5 text-stone-200 font-medium">
              <Ambulance className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
              <span>24/7 Emergency:</span>
              <a href={`tel:${HOSPITAL_INFO.emergencyPhone}`} className="text-white font-semibold hover:text-[#D4805A] transition-colors ml-0.5">
                {HOSPITAL_INFO.emergencyPhone}
              </a>
            </span>
          </div>

          {/* OPD Hours & Quick Email */}
          <div className="hidden sm:flex items-center gap-4 text-[11px]">
            <span className="hidden md:inline text-stone-300">
              OPD: 09:30 AM – 02:00 PM & 05:00 PM – 08:30 PM
            </span>
            <a
              href={`mailto:${HOSPITAL_INFO.email}`}
              className="hidden lg:flex items-center gap-1 text-stone-300 hover:text-white transition-colors"
            >
              <Mail className="w-3 h-3 text-[#B8643C] shrink-0" />
              <span>{HOSPITAL_INFO.email}</span>
            </a>
          </div>

        </div>
      </div>

      {/* Main Navigation Bar - Dynamic Frosted Glass Blur on Scroll */}
      <nav
        className={`transition-all duration-300 border-b ${
          isScrolled
            ? 'bg-[#FAF7F2]/80 backdrop-blur-md border-[#E7E3DC]/90 shadow-soft-sm'
            : 'bg-[#FAF7F2] border-[#E7E3DC] shadow-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 sm:h-20">
            
            {/* Hospital Logo & Brand Name */}
            <button
              onClick={() => handleLinkClick('home')}
              className="flex items-center gap-2 sm:gap-3 group text-left shrink-0 cursor-pointer"
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center p-0.5 shrink-0 bg-transparent">
                <img
                  src="/images/hospital/logo.png"
                  alt="Sri Raghurama Multi Speciality Hospital Logo"
                  className="w-full h-full object-contain shrink-0"
                />
              </div>
              <div className="flex flex-col min-w-0 shrink-0">
                <span className="font-serif font-semibold text-[15px] sm:text-[20px] text-[#1C1917] dark:text-[#EDEBE6] tracking-tight leading-tight group-hover:text-[#B8643C] transition-colors">
                  Sri Raghurama
                </span>
                <span className="font-sans text-[10px] sm:text-[12px] text-[#6B6A72] dark:text-[#9BA3AF] uppercase tracking-wider font-medium leading-tight mt-0.5">
                  MULTI SPECIALITY HOSPITAL
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links (Gap brand to first link: 32px / 40px at 1280px+; Links gap: 24px / 32px at 1280px+) */}
            <div className="hidden lg:flex items-center gap-6 xl:gap-8 ml-8 xl:ml-10">
              {navLinks.map((link) => {
                const isActive = currentPage === link.page || (link.page === 'services' && currentPage === 'service-detail');
                return (
                  <button
                    key={link.name}
                    onClick={() => handleLinkClick(link.page)}
                    className={`text-sm tracking-wide font-medium transition-colors py-1 relative cursor-pointer ${
                      isActive
                        ? 'text-[#1C1917] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#B8643C]'
                        : 'text-[#2A2A2E] hover:text-[#B8643C]'
                    }`}
                  >
                    {link.name}
                  </button>
                );
              })}
            </div>

            {/* Action Buttons: Theme Toggle, Phone & Book Appointment (Phone hidden between 1024px-1279px if tight) */}
            <div className="hidden lg:flex items-center gap-3 ml-auto">
              <button
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="w-10 h-10 rounded-lg flex items-center justify-center border border-[#E7E3DC] bg-white text-[#1C1917] hover:text-[#B8643C] transition-all shadow-soft-sm hover:scale-105 active:scale-95 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300" />
                ) : (
                  <Moon className="w-4 h-4 text-stone-700 transition-transform duration-300" />
                )}
              </button>

              <a
                href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
                className="hidden 2xl:inline-flex items-center gap-2 bg-white hover:bg-[#FAF7F2] text-[#1C1917] px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border border-[#E7E3DC] shadow-soft-sm transition-all"
              >
                <Phone className="w-3.5 h-3.5 text-[#B8643C]" />
                <span>{HOSPITAL_INFO.emergencyPhone}</span>
              </a>

              <button
                onClick={() => navigate(account.to)}
                className="inline-flex items-center gap-2 bg-white text-[#1C1917] border border-[#E7E3DC] hover:border-[#B8643C] hover:text-[#B8643C] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg shadow-soft-sm transition-all cursor-pointer"
              >
                <UserRound className="w-4 h-4" />
                <span>{account.label}</span>
              </button>

              <button
                onClick={onOpenAppointment}
                className="inline-flex items-center gap-2 bg-[#B8643C] hover:bg-[#9A4F2C] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg shadow-soft transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </button>
            </div>

            {/* Mobile Actions: Theme Toggle (visible >=640px), Book OPD, and Hamburger Menu */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 lg:hidden ml-auto">
              <button
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] active:scale-95 cursor-pointer shadow-soft-sm shrink-0"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-stone-700" />
                )}
              </button>

              <button
                onClick={onOpenAppointment}
                className="min-h-[44px] bg-[#B8643C] hover:bg-[#9A4F2C] text-white font-semibold px-2.5 sm:px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-soft active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book OPD</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 text-[#2A2A2E] dark:text-[#EDEBE6] hover:bg-white dark:hover:bg-[#1E1C1A] rounded-lg focus:outline-none border border-[#E7E3DC] dark:border-[#2E2A27] active:scale-95 cursor-pointer shrink-0"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-[#1C1917] dark:text-[#EDEBE6]" /> : <Menu className="w-5 h-5 text-[#2A2A2E] dark:text-[#EDEBE6]" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile / Tablet Dropdown Menu (< 1024px) */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF7F2] dark:bg-[#1E1C1A] border-b border-[#E7E3DC] dark:border-[#2E2A27] px-4 pt-3 pb-6 space-y-3 shadow-soft-lg">
            <div className="space-y-1 pb-2">
              {navLinks.map((link) => {
                const isActive = currentPage === link.page || (link.page === 'services' && currentPage === 'service-detail');
                return (
                  <button
                    key={link.name}
                    onClick={() => handleLinkClick(link.page)}
                    className={`w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white bg-[#1C1917] dark:bg-[#B8643C]'
                        : 'text-[#2A2A2E] dark:text-[#EDEBE6] hover:bg-white dark:hover:bg-[#24221F] hover:text-[#B8643C]'
                    }`}
                  >
                    <span>{link.name}</span>
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27] space-y-2">
              <button
                onClick={() => { setMobileMenuOpen(false); navigate(account.to); }}
                className="min-h-[44px] w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#B8643C] text-[#B8643C] dark:text-[#D9885F] text-sm font-semibold cursor-pointer"
              >
                <UserRound className="w-4 h-4" />
                <span>{account.label}</span>
              </button>

              <button
                onClick={toggleTheme}
                className="min-h-[44px] w-full flex items-center justify-between px-4 py-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-700" />}
                  <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
                </span>
                <span className="text-[11px] text-[#B8643C] dark:text-[#D9885F] font-bold uppercase tracking-wider">
                  {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                </span>
              </button>

              <a
                href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
                className="min-h-[44px] w-full flex items-center justify-center gap-2 bg-[#1C1917] dark:bg-[#2E2A27] text-white font-medium py-2.5 rounded-lg text-xs"
              >
                <Phone className="w-4 h-4 text-[#B8643C]" />
                <span>Emergency: {HOSPITAL_INFO.emergencyPhone}</span>
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
