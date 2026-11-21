import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Calendar,
  Phone,
  Ambulance,
  ShieldCheck,
  Award,
  Users,
  Clock,
  ArrowRight,
  CheckCircle2,
  Activity,
  HeartPulse,
  Baby,
  Stethoscope,
  MapPin,
  Star,
  Quote,
  ExternalLink,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  HelpCircle
} from 'lucide-react';
import {
  HOSPITAL_INFO,
  CLINICAL_SPECIALTIES,
  FACILITIES,
  PATIENT_REVIEWS,
  GOOGLE_REVIEWS_SUMMARY
} from '../data/hospitalData';
import AnimatedCounter from '../components/common/AnimatedCounter';
import { Reveal, RevealImage } from '../components/common/Reveal';

export const HomePage = ({ onNavigate, onSelectSpeciality, onOpenAppointment }) => {
  const heroRef = useRef(null);
  const reviewsReelRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroParallaxY = useTransform(scrollYProgress, [0, 1], [0, -20]);

  // Calm, graceful Hero load animation (smooth and deliberate)
  const heroContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.14,
        delayChildren: 0.1,
      },
    },
  };

  const heroItemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const scrollReviews = (direction) => {
    if (reviewsReelRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      reviewsReelRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-[#FAF7F2] text-[#2A2A2E]">
      
      {/* 1. HERO SECTION (Proportionate, High-Definition Doctor Banner with Deep Contrast) */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#FAF7F2] border-b border-[#E7E3DC] min-h-[500px] sm:min-h-[540px] lg:min-h-[580px] flex items-center"
      >
        {/* Right-Aligned Proportionate Doctor & Hospital Image (Extended further left with shade reduced to the outermost edge) */}
        <div className="absolute inset-y-0 right-0 w-full lg:w-[60%] xl:w-[56%] pointer-events-none overflow-hidden z-0">
          <img
            src="/images/hospital/hero-doctor-family.jpg"
            alt="Sri Raghurama Multi Speciality Hospital Prathipadu - Best Delivery & Pregnancy Hospital Near Me"
            className="w-full h-full object-cover object-[25%_top] md:object-[right_top] filter contrast-[1.01] brightness-[1.0]"
            style={{
              maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 3%, rgba(0,0,0,0.6) 8%, black 15%)',
              WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 3%, rgba(0,0,0,0.6) 8%, black 15%)'
            }}
          />
          {/* Mobile-only background gradient overlay: soft left-to-right fade so text is readable while face is clear on the right */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/95 via-[#FAF7F2]/75 to-transparent dark:from-[#141312]/95 dark:via-[#141312]/75 dark:to-transparent md:hidden pointer-events-none" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-10 sm:py-16 lg:py-20 w-full">
          <motion.div
            className="max-w-xl lg:max-w-2xl space-y-5 sm:space-y-6"
            variants={heroContainerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Location Badge */}
            <motion.div variants={heroItemVariants}>
              <div className="inline-flex items-center gap-2 bg-white/95 dark:bg-[#1E1C1A]/95 backdrop-blur-sm border border-[#E7E3DC] dark:border-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6] px-3 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium shadow-soft-sm tracking-wide max-w-full">
                <MapPin className="w-3.5 h-3.5 text-[#B8643C] dark:text-[#D9885F] shrink-0" />
                <span className="truncate">Prathipadu (near Kakinada), Andhra Pradesh</span>
              </div>
            </motion.div>

            {/* Main Headline (Cormorant Garamond) */}
            <motion.div variants={heroItemVariants} className="space-y-1">
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1C1917] leading-[1.15]">
                Your Health...
                <span className="block italic text-[#B8643C] font-normal mt-0.5">
                  Our Priority
                </span>
              </h1>
            </motion.div>

            {/* Subtitle / Narrative */}
            <motion.p
              variants={heroItemVariants}
              className="text-[#525059] text-sm sm:text-base leading-relaxed max-w-xl font-normal"
            >
              Committed to providing quality healthcare with experienced medical specialists, modern surgical technology, and personalized care for your family in Prathipadu (near Kakinada).
            </motion.p>

            {/* Action Buttons: Stacked & Full Width on Mobile (< sm), Side-by-side on sm+ */}
            <motion.div variants={heroItemVariants} className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => onOpenAppointment()}
                className="btn-premium-accent w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-[44px] text-sm font-semibold tracking-wide cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-white/90" />
                <span>Consult Today</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('services')}
                className="btn-premium-outline bg-white/90 dark:bg-[#1E1C1A]/90 dark:text-[#EDEBE6] dark:border-[#2E2A27] backdrop-blur-sm w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold tracking-wide cursor-pointer"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="w-4 h-4 text-[#B8643C] dark:text-[#D9885F]" />
              </button>
            </motion.div>

            {/* Trust Indicators Strip: 2 columns on mobile, 4 columns on sm+ */}
            <motion.div
              variants={heroItemVariants}
              className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 border-t border-[#E7E3DC] w-full max-w-xl"
            >
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center text-[#B8643C] shadow-soft-sm shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base sm:text-lg font-bold text-[#1C1917] leading-none">
                    <AnimatedCounter from={0} to={15} suffix="+" />
                  </p>
                  <p className="text-[11px] text-[#6B6A72] font-medium tracking-wide mt-1 truncate">Years of Care</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center text-[#B8643C] shadow-soft-sm shrink-0">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base sm:text-lg font-bold text-[#1C1917] leading-none truncate">
                    Senior
                  </p>
                  <p className="text-[11px] text-[#6B6A72] font-medium tracking-wide mt-1 truncate">Doctors</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center text-[#B8643C] shadow-soft-sm shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base sm:text-lg font-bold text-[#1C1917] leading-none truncate">
                    Advanced
                  </p>
                  <p className="text-[11px] text-[#6B6A72] font-medium tracking-wide mt-1 truncate">Technology</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center text-[#B8643C] shadow-soft-sm shrink-0">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base sm:text-lg font-bold text-[#1C1917] leading-none truncate">
                    Trusted
                  </p>
                  <p className="text-[11px] text-[#6B6A72] font-medium tracking-wide mt-1 truncate">by Families</p>
                </div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* 2. "WHY CHOOSE SRI RAGHURAMA MULTI Speciality HOSPITAL" SECTION */}
      <section className="py-10 sm:py-12 lg:py-16 bg-[#FAF7F2] border-b border-[#E7E3DC] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Column: Real Hospital Building Photo in Refined Frame with RevealImage */}
            <div className="lg:col-span-5">
              <Reveal>
                <div className="relative rounded-lg overflow-hidden shadow-soft-lg border border-[#E7E3DC] bg-white group">
                  <RevealImage
                    src="/images/hospital/sri-raghurama-building-original.jpg"
                    alt="Sri Raghurama Multi Speciality Hospital Building - Prathipadu (near Kakinada)"
                    className="w-full h-[440px] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  
                  {/* Building Tag Overlay */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/60 to-transparent p-6 text-white pointer-events-none">
                    <div className="inline-flex items-center gap-1.5 bg-[#B8643C] text-white text-[11px] font-semibold px-3 py-1 rounded-md mb-2">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Prathipadu Campus (near Kakinada)</span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold tracking-tight">
                      Sri Raghurama Multi Speciality Hospital
                    </h3>
                    <p className="text-xs text-slate-200 mt-1 font-light tracking-wide">
                      Mother • Child • Family Care
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right Column: Why Choose & 2 Founder Doctor Profiles */}
            <div className="lg:col-span-7 space-y-5">
              
              <Reveal>
                <div>
                  <span className="font-serif italic text-[#B8643C] text-lg block">
                    Why Choose
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C1917] tracking-tight uppercase mt-1">
                    Sri Raghurama Multi Speciality Hospital
                  </h2>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="text-[#6B6A72] text-sm sm:text-base leading-relaxed">
                  Welcome to Sri Raghurama Multi Speciality Hospital in Prathipadu (near Kakinada), committed to delivering quality healthcare with experienced senior specialists, advanced medical technology, and personalized treatment. As a trusted multi-speciality hospital, we provide expert care in Obstetrics & Gynaecology, Pediatrics, Neonatal ICU, Orthopaedics, Neurology, Urology, Laparoscopic Surgery, Cardiology, General Medicine, and ENT (Ear, Nose & Throat).
                </p>
              </Reveal>

              {/* 2 Main Doctors Faculty Side-by-Side Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                
                {/* Doctor 1: Dr. B. Sarada Devi */}
                <Reveal delay={0.15}>
                  <div className="card-premium p-5 sm:p-6 flex flex-col items-center text-center group cursor-pointer h-full justify-between">
                    <div className="flex flex-col items-center">
                      <div className="w-28 h-32 rounded-lg overflow-hidden mb-3.5 border border-[#E7E3DC] shadow-soft-sm bg-stone-100">
                        <img
                          src="/images/doctors/dr-sarada-portrait.jpg"
                          alt="Dr. B. Sarada Devi"
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      
                      <h4 className="font-serif text-xl font-bold text-[#1C1917] group-hover:text-[#B8643C] transition-colors">
                        Dr. B. Sarada Devi
                      </h4>
                      
                      <p className="text-xs font-medium text-[#6B6A72] mt-0.5">
                        MS (OBG), FMAS, DMAS
                      </p>

                      <p className="text-[11px] font-semibold text-[#B8643C] uppercase tracking-wider mt-1.5 leading-snug">
                        Obstetrician, Gynaecologist, Infertility Specialist, Lap Surgeon
                      </p>
                    </div>

                    <button
                      onClick={() => onSelectSpeciality('obgyn')}
                      className="mt-4 text-xs font-semibold text-[#1C1917] hover:text-[#B8643C] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8643C]" />
                    </button>
                  </div>
                </Reveal>

                {/* Doctor 2: Dr. I.A. Raghuram */}
                <Reveal delay={0.25}>
                  <div className="card-premium p-5 sm:p-6 flex flex-col items-center text-center group cursor-pointer h-full justify-between">
                    <div className="flex flex-col items-center">
                      <div className="w-28 h-32 rounded-lg overflow-hidden mb-3.5 border border-[#E7E3DC] shadow-soft-sm bg-stone-100">
                        <img
                          src="/images/doctors/dr-raghuram-portrait.jpg"
                          alt="Dr. I.A. Raghuram"
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      
                      <h4 className="font-serif text-xl font-bold text-[#1C1917] group-hover:text-[#B8643C] transition-colors">
                        Dr. I.A. Raghuram
                      </h4>
                      
                      <p className="text-xs font-medium text-[#6B6A72] mt-0.5">
                        MD (Paediatrics), Fellowship in Neonatology, PGPM (USA)
                      </p>

                      <p className="text-[11px] font-semibold text-[#B8643C] uppercase tracking-wider mt-1.5 leading-snug">
                        Paediatrician & Neonatologist (Level-II NICU)
                      </p>
                    </div>

                    <button
                      onClick={() => onSelectSpeciality('pediatrics')}
                      className="mt-4 text-xs font-semibold text-[#1C1917] hover:text-[#B8643C] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8643C]" />
                    </button>
                  </div>
                </Reveal>

              </div>

              {/* Action Link */}
              <Reveal delay={0.3}>
                <div className="pt-2 flex items-center gap-4">
                  <button
                    onClick={() => onNavigate('about')}
                    className="text-sm font-semibold text-[#B8643C] hover:text-[#9A4F2C] flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <span>Learn more about our hospital & story</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </Reveal>

            </div>

          </div>

        </div>
      </section>

      {/* 3. CLINICAL SPECIALTIES PREVIEW (Airy Grid, 1px Borders, Staggered Reveal) */}
      <section className="py-10 sm:py-12 lg:py-16 bg-white border-b border-[#E7E3DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-5">
            <Reveal>
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                  Clinical Excellence
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">
                  Specialist Departments
                </h2>
                <p className="text-[#6B6A72] text-sm sm:text-base mt-2 max-w-xl">
                  Providing specialized healthcare across 10 disciplines, delivered by reputable medical consultants in Prathipadu (near Kakinada).
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <button
                onClick={() => onNavigate('services')}
                className="btn-premium-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer self-start md:self-auto"
              >
                <span>View All Services & Doctors</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Reveal>
          </div>

          {/* Specialties Grid (Staggered Delay 0.12s) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {CLINICAL_SPECIALTIES.slice(0, 6).map((spec, idx) => (
              <Reveal key={spec.id} delay={idx * 0.12}>
                <div
                  onClick={() => onSelectSpeciality(spec.slug)}
                  className="card-premium p-6 sm:p-7 flex flex-col justify-between cursor-pointer group hover:-translate-y-1.5 transition-all duration-300 h-full"
                >
                  <div>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-20 rounded-lg overflow-hidden border border-[#E7E3DC] shrink-0 bg-stone-100">
                        <img
                          src={spec.portrait}
                          alt={spec.doctorName}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-[#B8643C] uppercase tracking-wider">
                          {spec.category}
                        </span>
                        <h3 className="font-serif text-xl font-bold text-[#1C1917] group-hover:text-[#B8643C] transition-colors leading-snug">
                          {spec.title}
                        </h3>
                        <p className="text-xs text-[#6B6A72] font-medium mt-0.5">
                          {spec.doctorName}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[#6B6A72] line-clamp-2 leading-relaxed">
                      {spec.shortDesc}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E7E3DC] flex items-center justify-between text-xs font-semibold text-[#1C1917] group-hover:text-[#B8643C]">
                    <span>Explore Department</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

        </div>
      </section>

      {/* 4. ADVANCED HEALTHCARE FACILITIES SECTION (With Reveal & RevealImage) */}
      <section id="facilities" className="py-10 sm:py-12 lg:py-16 bg-[#FAF7F2] border-b border-[#E7E3DC] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                Medical Infrastructure
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">
                Advanced Healthcare Facilities
              </h2>
              <p className="text-[#6B6A72] text-sm sm:text-base mt-2 leading-relaxed">
                Equipped with sterile surgical environments, advanced diagnostics, and dedicated critical care infrastructure right here in Prathipadu (near Kakinada).
              </p>
            </div>
          </Reveal>

          {/* 9 Facilities Grid (Staggered Delay 0.12s) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {FACILITIES.map((fac, idx) => (
              <Reveal key={fac.id} delay={idx * 0.12}>
                <div className="card-premium flex flex-col justify-between overflow-hidden group hover:-translate-y-1.5 transition-all duration-300 h-full">
                  {/* Image Container with Fallback & Badge (Consistent 16:9 Aspect Ratio) */}
                  <div className="aspect-[16/9] w-full overflow-hidden bg-stone-100 dark:bg-stone-900 relative">
                    <RevealImage
                      src={fac.image}
                      alt={fac.alt || fac.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      onError={(e) => {
                        e.currentTarget.src = "/images/facilities/modular-ot.jpg";
                      }}
                    />
                    {fac.badge && (
                      <div className="absolute top-3 left-3 bg-[#1C1917]/85 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-md border border-white/10 tracking-wide shadow-sm z-10">
                        {fac.badge}
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3.5">
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1C1917] group-hover:text-[#B8643C] transition-colors leading-snug">
                        {fac.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#6B6A72] leading-relaxed mt-1.5">
                        {fac.desc}
                      </p>
                    </div>

                    {/* Highlights Tags */}
                    <div className="pt-2.5 flex flex-wrap gap-1.5 border-t border-[#E7E3DC]">
                      {fac.highlights.map((tag, tagIdx) => (
                        <span
                          key={tagIdx}
                          className="text-[10px] bg-[#FAF7F2] border border-[#E7E3DC] text-[#6B6A72] px-2.5 py-1 rounded-md font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

        </div>
      </section>

      {/* 5. TOP-RANKING SEO MATERNITY & DELIVERY SECTION (Prathipadu Delivery & Pregnancy Hospitals) */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#E7E3DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-3xl mx-auto mb-10">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                Prathipadu's #1 Maternity & Delivery Centre
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">
                Best Pregnancy & Delivery Hospital in Prathipadu
              </h2>
              <p className="text-[#6B6A72] text-sm sm:text-base mt-2.5 leading-relaxed">
                If you are searching for trusted delivery hospitals near me, pregnancy hospitals in Prathipadu, or 24/7 normal delivery care near Kakinada, Sri Raghurama Multi Speciality Hospital offers unmatched clinical excellence under senior consultant Dr. B. Sarada Devi (MS OBG).
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <Reveal delay={0.1}>
              <div className="card-premium p-6 rounded-xl border border-[#E7E3DC] bg-[#FAF7F2] space-y-3 h-full">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center text-[#B8643C]">
                  <Baby className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">
                  Painless Normal Delivery
                </h3>
                <p className="text-xs text-[#6B6A72] leading-relaxed">
                  Specialized epidural analgesia and dedicated labor suites ensuring safe, painless normal child deliveries with 24/7 obstetrician and nursing monitoring in Prathipadu.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="card-premium p-6 rounded-xl border border-[#E7E3DC] bg-[#FAF7F2] space-y-3 h-full">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center text-[#B8643C]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">
                  High-Risk Pregnancy Care
                </h3>
                <p className="text-xs text-[#6B6A72] leading-relaxed">
                  Advanced 4D fetal ultrasound scanning, pre-eclampsia control, gestational diabetes management, and emergency cesarean section capabilities ready round the clock.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="card-premium p-6 rounded-xl border border-[#E7E3DC] bg-[#FAF7F2] space-y-3 h-full">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center text-[#B8643C]">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">
                  Level-II Neonatal ICU (NICU)
                </h3>
                <p className="text-xs text-[#6B6A72] leading-relaxed">
                  Led by chief pediatrician Dr. I.A. Raghuram (Boston USA trained), featuring radiant baby warmers, phototherapy for newborn jaundice, and preterm infant intensive care.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Quick FAQ / SEO Answer Accordion Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <Reveal delay={0.35}>
              <div className="p-5 rounded-lg border border-[#E7E3DC] bg-white space-y-1.5">
                <h4 className="text-xs sm:text-sm font-bold text-[#1C1917] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#B8643C] shrink-0" />
                  <span>Which is the best delivery hospital in Prathipadu?</span>
                </h4>
                <p className="text-xs text-[#6B6A72] leading-relaxed pl-6">
                  Sri Raghurama Multi Speciality Hospital is widely recognized as the premier delivery hospital in Prathipadu, providing high success rates in painless normal deliveries, emergency maternity admission, and Level-II NICU support under Dr. B. Sarada Devi and Dr. I.A. Raghuram.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.4}>
              <div className="p-5 rounded-lg border border-[#E7E3DC] bg-white space-y-1.5">
                <h4 className="text-xs sm:text-sm font-bold text-[#1C1917] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#B8643C] shrink-0" />
                  <span>Are emergency delivery and pregnancy services available 24/7?</span>
                </h4>
                <p className="text-xs text-[#6B6A72] leading-relaxed pl-6">
                  Yes, Sri Raghurama Multi Speciality Hospital provides 24 hours / 7 days continuous emergency maternity triage, casualty doctors, on-call obstetricians, anesthesiologists, and pediatric care for families across Prathipadu and Kakinada district.
                </p>
              </div>
            </Reveal>
          </div>

        </div>
      </section>

      {/* 6. PATIENT REVIEWS & GOOGLE RATING HORIZONTAL REEL */}
      <section id="reviews" className="py-10 sm:py-12 lg:py-16 bg-[#FAF7F2] border-b border-[#E7E3DC] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                Patient Testimonials
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">
                Trusted by Families Across Prathipadu
              </h2>
              <p className="text-[#6B6A72] text-sm sm:text-base mt-2 leading-relaxed">
                Authentic feedback and positive experiences from patients receiving maternal, pediatric, surgical, and emergency care at Sri Raghurama Multi Speciality Hospital.
              </p>
            </div>
          </Reveal>

          {/* Genuine Google Rating Callout Card with Navigation Arrows */}
          <Reveal delay={0.1}>
            <div className="bg-white border border-[#E7E3DC] rounded-lg p-5 sm:p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-5 shadow-soft-sm">
              <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                {/* Google G Multi-Color Emblem */}
                <div className="w-12 h-12 rounded-lg bg-white border border-[#E7E3DC] flex items-center justify-center shadow-soft-sm shrink-0">
                  <svg className="w-6 h-6" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                  </svg>
                </div>

                <div>
                  <div className="flex items-center justify-center sm:justify-start gap-3">
                    <span className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] leading-none">
                      {GOOGLE_REVIEWS_SUMMARY.rating}
                    </span>
                    <div className="flex items-center gap-1 text-[#B8643C]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 sm:w-5 sm:h-5 fill-[#B8643C]" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B6A72] font-medium mt-1">
                    Overall rating based on <strong className="text-[#1C1917]">{GOOGLE_REVIEWS_SUMMARY.reviewCount} verified Google Reviews</strong>
                  </p>
                </div>
              </div>

              {/* View All Reviews Button & Reel Arrow Controls */}
              <div className="flex items-center gap-3">
                <a
                  href={GOOGLE_REVIEWS_SUMMARY.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-premium-outline inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold tracking-wide hover:border-[#B8643C] shrink-0"
                >
                  <span>View on Google</span>
                  <ExternalLink className="w-4 h-4 text-[#B8643C]" />
                </a>

                <div className="flex items-center gap-1.5 border-l border-[#E7E3DC] pl-3">
                  <button
                    onClick={() => scrollReviews('left')}
                    aria-label="Previous Testimonial"
                    className="w-9 h-9 rounded-lg border border-[#E7E3DC] bg-white text-[#1C1917] hover:border-[#B8643C] hover:text-[#B8643C] flex items-center justify-center transition-colors shadow-soft-sm cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scrollReviews('right')}
                    aria-label="Next Testimonial"
                    className="w-9 h-9 rounded-lg border border-[#E7E3DC] bg-white text-[#1C1917] hover:border-[#B8643C] hover:text-[#B8643C] flex items-center justify-center transition-colors shadow-soft-sm cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Genuine Reviews Horizontal Scrolling Reel (Small Cards) */}
          <Reveal delay={0.15}>
            <div
              ref={reviewsReelRef}
              className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 pt-1 px-1 snap-x snap-mandatory scroll-smooth"
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: '#B8643C #FAF7F2'
              }}
            >
              {PATIENT_REVIEWS.map((rev) => (
                <div
                  key={rev.id}
                  className="w-[280px] sm:w-[320px] shrink-0 snap-start card-premium p-5 rounded-lg border-[#E7E3DC] flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 relative shadow-soft-sm bg-white"
                >
                  <div>
                    {/* Top: 5 Stars + Department Badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1 text-[#B8643C]">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#B8643C]" />
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E7E3DC] text-[#B8643C] truncate max-w-[130px]">
                        {rev.department}
                      </span>
                    </div>

                    {/* Review Title */}
                    <h3 className="font-serif text-base font-bold text-[#1C1917] leading-snug line-clamp-1">
                      {rev.highlight}
                    </h3>

                    {/* Review Text */}
                    <p className="text-xs sm:text-sm text-[#6B6A72] leading-relaxed mt-2 italic line-clamp-4">
                      "{rev.comment}"
                    </p>
                  </div>

                  {/* Patient Meta Footer */}
                  <div className="pt-3 mt-4 border-t border-[#E7E3DC] flex items-center justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-sm text-[#1C1917]">
                        {rev.patientName}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-[#6B6A72] mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-[10px] font-medium text-emerald-700">Verified Patient</span>
                        <span>•</span>
                        <span className="text-[10px]">{rev.date}</span>
                      </div>
                    </div>

                    {rev.doctorName && (
                      <span className="text-[10px] text-[#8C827A] font-medium italic text-right max-w-[100px] truncate">
                        {rev.doctorName}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

        </div>
      </section>

      {/* 7. QUICK EMERGENCY & APPOINTMENT BANNER */}
      <section className="bg-[#1C1917] text-white py-10 sm:py-12 lg:py-14 border-t border-[#2E2A27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8 text-center lg:text-left">
              <div>
                <span className="text-xs font-semibold tracking-widest uppercase text-[#D4805A]">
                  24/7 Dedicated Care in Prathipadu (near Kakinada)
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white mt-1">
                  Need Immediate Medical Assistance or OPD Consultation?
                </h3>
                <p className="text-xs sm:text-sm text-red-200 font-medium mt-2 max-w-xl">
                  In an emergency, don’t book. Come straight in or call{' '}
                  <a href="tel:+919440123456" className="underline font-bold text-white hover:text-red-100">
                    +91 94401 23456
                  </a>
                  , day or night.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
                  className="btn-premium-accent inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold tracking-wide"
                >
                  <Phone className="w-4 h-4 text-white/90" />
                  <span>Call Emergency: {HOSPITAL_INFO.emergencyPhone}</span>
                </a>

                <button
                  onClick={() => onOpenAppointment()}
                  className="btn-premium-outline text-white border-white/20 hover:border-white inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold tracking-wide cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#D4805A]" />
                  <span>Book OPD Token</span>
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
