/**
 * Sri Raghurama Multi Speciality Hospital - Prathipadu (near Kakinada)
 * Core Hospital Information, Specialties, Facilities, Contact & Maps Data
 */

export const HOSPITAL_INFO = {
  name: "Sri Raghurama Multi Speciality Hospital",
  nameEn: "Sri Raghurama Multi Speciality Hospital",
  subBrand: "Mother • Child • Family Care",
  tagline: "Committed to Providing Quality Healthcare with Compassion and Clinical Excellence",
  
  // Contacts
  emergencyPhone: "+91 94401 23456",
  emergencyPhoneAlt: "+91 94401 23457",
  receptionPhone: "+91 866 2456789",
  whatsappNumber: "919440123456",
  whatsappDisplay: "+91 94401 23456",
  email: "sriraghuramahospitals@gmail.com",
  
  // Location - Prathipadu (near Kakinada, Kakinada District)
  address: "Main Road, Prathipadu (near Kakinada), Kakinada District",
  cityState: "Andhra Pradesh - 533432",
  landmark: "Near Main Road, Prathipadu, Kakinada District (near Kakinada)",
  locationName: "Prathipadu (near Kakinada), Andhra Pradesh",
  
  // Official Google Maps Link & Embed (Lat: 17.2340875, Lon: 82.1858528)
  googleMapsDirectionsUrl: "https://www.google.com/maps/place/Sri+Raghurama+Hospitals/@17.2340875,82.1858528,720m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3a377dd1a6b8f4fb:0xee119a57e9a47801!8m2!3d17.2340875!4d82.1858528!16s%2Fg%2F11t646l2fq?entry=ttu&g_ep=EgoyMDI2MTExNi4wIKXMDSoASAFQAw%3D%3D",
  googleMapsEmbedUrl: "https://maps.google.com/maps?q=17.2340875,82.1858528&hl=en&z=16&output=embed",
  
  // Timings
  timingOpd: "Morning: 09:30 AM - 02:00 PM | Evening: 05:00 PM - 08:30 PM",
  timingEmergency: "24 Hours / 7 Days (Open 365 Days)",
  establishedYear: "2014"
};

export const CLINICAL_SPECIALTIES = [
  {
    id: "obgyn",
    slug: "obgyn",
    title: "Obstetrics & Gynaecology",
    category: "Maternity & Women Care",
    doctorName: "Dr. B. Sarada Devi",
    degrees: "MS (OBG), FMAS, DMAS",
    portrait: "/images/doctors/dr-sarada-portrait.jpg",
    banner: "/images/doctors/dr-b-sarada-devi.jpg",
    shortDesc: "Comprehensive care for painless normal deliveries, high-risk pregnancies, advanced laparoscopic surgery, and infertility management.",
    keyServices: [
      "Painless Normal Delivery with Epidural Service",
      "Comprehensive High-Risk Pregnancy Care",
      "Laparoscopic Hysterectomy & Ovarian Cyst Surgery",
      "PCOD, Fibroids & Menopause Management",
      "Infertility Evaluation & Follicular Tracking"
    ]
  },
  {
    id: "pediatrics",
    slug: "pediatrics",
    title: "Pediatrics & Neonatology",
    category: "Child Health & NICU",
    doctorName: "Dr. I.A. Raghuram",
    degrees: "MD (Paediatrics), Fellowship in Neonatology, PGPM (Boston)",
    portrait: "/images/doctors/dr-raghuram-portrait.jpg",
    banner: "/images/doctors/dr-ia-raghuram.jpg",
    shortDesc: "Specialized pediatric health and Level-II Neonatal Intensive Care for preterm newborns, comprehensive vaccination, and child growth.",
    keyServices: [
      "Level-II Neonatal Intensive Care Unit (NICU)",
      "Preterm Infant Radiant Warmers & Phototherapy",
      "WHO-Approved Painless Vaccinations",
      "Pediatric Asthma, Allergies & Emergency Care",
      "Developmental Milestones & Nutritional Counseling"
    ]
  },
  {
    id: "neurology",
    slug: "neurology",
    title: "Neurology",
    category: "Brain & Spine Care",
    doctorName: "Dr. Krishna Bhaskar",
    degrees: "MBBS, DNB (Internal Med), DM (Neurology)",
    portrait: "/images/doctors/dr-krishna-bhaskar-portrait.jpg",
    banner: "/images/doctors/dr-krishna-bhaskar.jpg",
    shortDesc: "Expert clinical neurology offering emergency stroke intervention, epilepsy management, migraine relief, and neuropathy care.",
    keyServices: [
      "Emergency Acute Stroke Treatment Protocol",
      "Comprehensive Epilepsy & Seizure Clinic",
      "Chronic Migraine & Headache Solutions",
      "Diabetic Neuropathy & Nerve Conduction Care",
      "Parkinson's Disease & Movement Disorders"
    ]
  },
  {
    id: "orthopaedics",
    slug: "orthopaedics",
    title: "Orthopaedics & Joint Care",
    category: "Bone & Joint Health",
    doctorName: "Dr. Manikumar",
    degrees: "M.S. (Orthopaedics), FIJR, FIAS, FISS",
    portrait: "/images/doctors/dr-manikumar-portrait.jpg",
    banner: "/images/doctors/dr-manikumar.jpg",
    shortDesc: "State-of-the-art orthopaedic care including total knee and hip replacements, arthroscopic ligament surgery, and complex trauma fractures.",
    keyServices: [
      "Total Knee & Total Hip Joint Replacement",
      "Arthroscopic Knee & Shoulder Ligament Repair",
      "Trauma, Road Accident & Complex Fracture Care",
      "Spinal Disc Herniation & Sciatica Treatment",
      "Arthritis & Osteoporosis Management"
    ]
  },
  {
    id: "urology",
    slug: "urology",
    title: "Urology & Andrology",
    category: "Kidney & Urinary Care",
    doctorName: "Dr. Jadhyam Manikantan",
    degrees: "M.B.B.S., M.S., M.Ch. (Urology) – Gold Medalist",
    portrait: "/images/doctors/dr-jadhyam-manikantan-portrait.jpg",
    banner: "/images/doctors/dr-jadhyam-manikantan.jpg",
    shortDesc: "Laser endourology for kidney stones, minimally invasive prostate surgery, male infertility, and advanced reconstructive urology.",
    keyServices: [
      "Laser Kidney & Bladder Stone Removal (RIRS / PCNL)",
      "Prostate Laser Surgery (TURP) for Urinary Difficulty",
      "Male Infertility & Sexual Health Treatment",
      "Urinary Tract Infection & Incontinence Care",
      "Urologic Oncology Screenings & Consultations"
    ]
  },
  {
    id: "surgery",
    slug: "surgery",
    title: "Laparoscopic Surgery",
    category: "Minimally Invasive Surgery",
    doctorName: "Dr. K.V.V. Satyanarayana Dora",
    degrees: "M.S., DIP MAS, FIAGES, FMAS, FAS, FISCP",
    portrait: "/images/doctors/dr-dora-portrait.jpg",
    banner: "/images/doctors/dr-kvv-satyanarayana-dora.jpg",
    shortDesc: "Advanced keyhole surgical techniques delivering minimal pain, tiny incisions, faster healing, and rapid hospital discharge.",
    keyServices: [
      "Laparoscopic Gallbladder Stone Surgery",
      "Laparoscopic Hernia Repair (Inguinal, Umbilical, Ventral)",
      "Laparoscopic Appendectomy",
      "Laser Proctology for Piles, Fissures & Fistulas",
      "Thyroid, Breast & Soft Tissue Procedures"
    ]
  },
  {
    id: "cardiology",
    slug: "cardiology",
    title: "Cardiology",
    category: "Heart & Vascular Care",
    doctorName: "Consultant Cardiologist",
    degrees: "MBBS, MD (General Medicine), DM (Cardiology)",
    portrait: "/images/doctors/dr-cardiologist-portrait.jpg",
    banner: "/images/doctors/cardiologist.jpg",
    shortDesc: "Advanced cardiovascular assessments, 2D Echocardiogram, computerized TMT, hypertension care, and 24/7 cardiac emergency triage.",
    keyServices: [
      "2D Echocardiography with Color Doppler Imaging",
      "Computerized Treadmill Testing (TMT) & Digital ECG",
      "Hypertension & High Cholesterol Control",
      "Heart Failure & Coronary Artery Disease Care",
      "Cardiac Risk Evaluation & Preventive Checkups"
    ]
  },
  {
    id: "general-medicine",
    slug: "general-medicine",
    title: "General Medicine",
    category: "Internal Medicine & Inpatient Care",
    doctorName: "Dr. D. Sreeram Chandramouli",
    degrees: "MBBS, MD (General Medicine)",
    portrait: "/images/doctors/dr-sreeram-portrait.jpg",
    banner: "/images/doctors/dr-sreeram-chandramouli.jpg",
    shortDesc: "Comprehensive diagnosis and management of adult medical disorders, fevers, multisystem diseases, and intensive inpatient care.",
    keyServices: [
      "Acute & Chronic Medical Illness Management",
      "Fevers: Dengue, Malaria, Typhoid & Viral Infections",
      "Hypertension, Metabolic Disorders & Geriatric Health",
      "Respiratory Infections, Bronchitis & Pneumonia",
      "Preventive Annual Health Checks & Wellness Screenings"
    ]
  },
  {
    id: "diabetology",
    slug: "diabetology",
    title: "Diabetology & Metabolic Care",
    category: "Diabetes & Endocrinology",
    doctorName: "Senior Diabetologist",
    degrees: "MBBS, FDRC",
    portrait: "/images/doctors/dr-diabetologist-portrait.jpg",
    banner: "/images/doctors/diabetologist.jpg",
    shortDesc: "Focused glycemic control, personalized insulin regimens, gestational diabetes during pregnancy, and diabetic foot prevention.",
    keyServices: [
      "Type 1 & Type 2 Diabetes Glycemic Management",
      "Gestational Diabetes in Pregnancy Care",
      "Comprehensive Diabetic Foot Evaluation & Prevention",
      "Diabetic Kidney & Eye Health Surveillance",
      "Nutritional Guidance & Metabolic Health Coaching"
    ]
  },
  {
    id: "ent",
    slug: "ent",
    title: "ENT & Head-Neck Care",
    category: "Ear, Nose & Throat",
    doctorName: "Consultant ENT Surgeon",
    degrees: "MBBS, M.S. (ENT), DNS (ENT)",
    portrait: "/images/doctors/dr-ent-portrait.jpg",
    banner: "/images/doctors/dr-ent-specialist.jpg",
    shortDesc: "Comprehensive diagnosis and advanced micro-surgical treatment for ear diseases, sinus disorders, tonsils, hearing loss, and vertigo.",
    keyServices: [
      "Functional Endoscopic Sinus Surgery (FESS)",
      "Micro Ear Surgery & Tympanoplasty for Hearing Restoration",
      "Tonsillectomy & Adenoidectomy for Adults & Children",
      "Allergic Rhinitis, DNS & Nasal Polyps Treatment",
      "Comprehensive Vertigo & Tinnitus Evaluation Clinic"
    ]
  }
];

export const FACILITIES = [
  {
    id: "c-arm",
    title: "C-Arm",
    desc: "Advanced imaging support for medical procedures.",
    badge: "Surgical Imaging",
    highlights: ["Real-time Fluoroscopy", "High Precision Orthopaedics & Urology", "Low Radiation Exposure"],
    image: "/images/facilities/c-arm.jpg",
    alt: "C-arm fluoroscopy X-ray imaging machine inside surgical operating theatre"
  },
  {
    id: "neonatal-warmer",
    title: "Neonatal Warmer",
    desc: "Temperature support and care for newborn babies.",
    badge: "Newborn Care",
    highlights: ["Microprocessor Temperature Control", "Radiant Infant Warmers", "Thermal Stability for Preterm Infants"],
    image: "/images/facilities/neonatal-warmer.jpg",
    alt: "Infant radiant warmer station in hospital neonatal intensive care unit (NICU)"
  },
  {
    id: "laparoscopy",
    title: "Laparoscopy",
    desc: "Minimally invasive surgical procedures.",
    badge: "Minimally Invasive",
    highlights: ["High-Definition Endoscopic Towers", "Pinhole Incisions & Minimal Pain", "Rapid Post-Surgical Recovery"],
    image: "/images/facilities/laparoscopy.jpg",
    alt: "Surgeons performing minimally invasive laparoscopic keyhole surgery"
  },
  {
    id: "modular-ot",
    title: "Modular Operation Theatre",
    desc: "Specially designed surgical environment.",
    badge: "Sterile OT",
    highlights: ["Laminar Flow Air Handling", "HEPA Filtration", "Shadowless LED Surgical Lighting"],
    image: "/images/facilities/modular-ot.jpg",
    alt: "Sterile modular operation theatre equipped with laminar airflow and surgical lights"
  },
  {
    id: "icu",
    title: "ICU",
    desc: "Intensive monitoring and critical patient care.",
    badge: "Critical Care",
    highlights: ["Continuous Vital Monitoring", "Centralized Medical Gas Pipeline", "Dedicated 24/7 Intensivist Care"],
    image: "/images/facilities/icu.jpg",
    alt: "Hospital intensive care unit (ICU) bed with multi-parameter patient monitors"
  },
  {
    id: "ventilator",
    title: "Ventilator",
    desc: "Respiratory support for patients who need assistance.",
    badge: "Life Support",
    highlights: ["Invasive & Non-Invasive Modes", "Precision Volume & Pressure Control", "Continuous Oxygenation Monitoring"],
    image: "/images/facilities/ventilator.jpg",
    alt: "Mechanical ventilator life-support machine with digital respiratory display beside hospital bed"
  },
  {
    id: "phototherapy",
    title: "Phototherapy",
    desc: "Specialized light treatment for newborn jaundice.",
    badge: "Neonatal Therapy",
    highlights: ["High-Intensity Bili-LED Lighting", "Rapid Bilirubin Reduction", "Safe & Comfortable for Newborns"],
    image: "/images/facilities/phototherapy.jpg",
    alt: "Newborn infant receiving jaundice treatment under blue LED phototherapy lamp"
  },
  {
    id: "ultrasound",
    title: "Ultrasound Scanning",
    desc: "Imaging support for medical diagnosis.",
    badge: "Diagnostic Imaging",
    highlights: ["High-Resolution 4D Obstetric Scans", "Color Doppler Vascular Imaging", "Abdominal & Pelvic Ultrasound"],
    image: "/images/facilities/ultrasound-scanner.jpg",
    alt: "Digital 4D color Doppler ultrasound diagnostic machine and probe"
  },
  {
    id: "xray",
    title: "X-Ray",
    desc: "Diagnostic imaging services.",
    badge: "Digital Radiography",
    highlights: ["Instant High-Clarity Imaging", "Bone & Chest Diagnostics", "Safe Digital Processing"],
    image: "/images/facilities/x-ray.jpg",
    alt: "Digital radiography X-ray machine with ceiling suspension tube in hospital radiology room"
  }
];

export const GOOGLE_REVIEWS_SUMMARY = {
  rating: 4.8,
  maxRating: 5.0,
  reviewCount: "180+",
  googleMapsUrl: "https://www.google.com/maps/place/Sri+Raghurama+Hospitals/@17.2340875,82.1858528,720m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3a377dd1a6b8f4fb:0xee119a57e9a47801!8m2!3d17.2340875!4d82.1858528!16s%2Fg%2F11t646l2fq?entry=ttu&g_ep=EgoyMDI2MTExNi4wIKXMDSoASAFQAw%3D%3D"
};

export const PATIENT_REVIEWS = [
  {
    id: "rev-1",
    patientName: "K. Satyanarayana",
    date: "September 2024",
    rating: 5,
    department: "Obstetrics & Gynaecology",
    doctorName: "Dr. B. Sarada Devi",
    highlight: "Safe Normal Delivery & Caring Nursing",
    comment: "We admitted my wife for childbirth at Sri Raghurama Multi Speciality Hospital. Dr. B. Sarada Devi madam provided wonderful guidance, patiently explaining everything and ensuring a safe, painless normal delivery. The nursing staff took excellent care of both mother and newborn baby. Very grateful to the entire team in Prathipadu."
  },
  {
    id: "rev-2",
    patientName: "V. Padmavathi",
    date: "August 2024",
    rating: 5,
    department: "Pediatrics & NICU",
    doctorName: "Dr. I.A. Raghuram",
    highlight: "Exceptional NICU & Infant Care",
    comment: "Dr. I.A. Raghuram sir is one of the best pediatricians in our region. When our baby required phototherapy and nursery observation, the NICU facility and infant warmers were top class. The doctor personally monitored the baby's progress and gave us immense confidence."
  },
  {
    id: "rev-3",
    patientName: "Ch. Venkata Rao",
    date: "July 2024",
    rating: 5,
    department: "Emergency & Casualty",
    doctorName: "Emergency Care Team",
    highlight: "Immediate Response in Emergency",
    comment: "Brought my elderly father during an emergency with chest discomfort. Casualty doctors responded immediately without any delay. ECG, lab tests, and 2D Echo were done quickly, and proper treatment was started right away. Very clean hospital premises and honest guidance."
  },
  {
    id: "rev-4",
    patientName: "M. Ramadevi",
    date: "May 2024",
    rating: 5,
    department: "Laparoscopic Surgery",
    doctorName: "Dr. B. Sarada Devi",
    highlight: "Smooth Laparoscopic Surgery & Fast Recovery",
    comment: "Underwent laparoscopic surgery under Dr. Sarada Devi. The modular operation theatre setup was modern and completely sanitized. Within two days I was discharged without severe pain. Transparent billing and very polite hospital staff."
  },
  {
    id: "rev-5",
    patientName: "S. Suresh Kumar",
    date: "February 2024",
    rating: 5,
    department: "Orthopaedics & Joint Care",
    doctorName: "Dr. Manikumar",
    highlight: "Modern Diagnostic Equipment & Pain Relief",
    comment: "Consulted for severe knee joint issues. The hospital's digital X-ray and clinical evaluation were thorough. Dr. Manikumar sir explained the treatment plan clearly. Excellent facilities available right in Prathipadu without having to travel far to bigger cities."
  },
  {
    id: "rev-6",
    patientName: "G. Lakshmi",
    date: "November 2023",
    rating: 5,
    department: "Mother & Child Care",
    doctorName: "Dr. B. Sarada Devi",
    highlight: "Hygienic Rooms & Compassionate Attention",
    comment: "Clean deluxe inpatient rooms, clean sanitized bathrooms, and round-the-clock attending nurses. Both doctors took personal interest in our health. Having such advanced facilities in Prathipadu is a true blessing for our community."
  }
];

export const GALLERY_ITEMS = [
  {
    id: "gal-1",
    title: "Sri Raghurama Multi Speciality Hospital Campus",
    category: "Exterior",
    image: "/images/hospital/sri-raghurama-building-original.jpg"
  },
  {
    id: "gal-2",
    title: "Hospital Reception & Welcome Lobby",
    category: "Interior",
    image: "/images/hospital/reception.jpg"
  },
  {
    id: "gal-3",
    title: "Modular Operation Theatre",
    category: "Facilities",
    image: "/images/facilities/operation-theatre.jpg"
  },
  {
    id: "gal-4",
    title: "Neonatal ICU",
    category: "Pediatrics",
    image: "/images/facilities/neonatal-nicu.jpg"
  },
  {
    id: "gal-5",
    title: "4D Ultrasound Imaging",
    category: "Diagnostics",
    image: "/images/facilities/ultrasound-scanner.jpg"
  },
  {
    id: "gal-6",
    title: "Deluxe Patient Room",
    category: "Inpatient",
    image: "/images/facilities/patient-rooms.jpg"
  }
];
