/**
 * Sri Raghurama Multi Speciality Hospital (శ్రీ రఘురామ మల్టీ స్పెషాలిటీ హాస్పిటల్)
 * Centralized Image Configuration & Asset Registry
 *
 * All components across the application must consume images via this registry or doctorsData.
 * To replace images in production:
 * 1. Place the new image file in the corresponding public/images/... path.
 * 2. Keep the recommended aspect ratio and resolution.
 * 3. No UI rewrite or component modification is required.
 */

export const IMAGE_REGISTRY = {
  // 1. HOSPITAL CAMPUS & INTERIORS
  hospital: {
    exterior: {
      id: 'hosp-ext',
      path: '/images/hospital/exterior.jpg',
      label: 'Hospital Main Exterior & Entrance',
      category: 'Hospital',
      recommendedSize: '1920x1080 (16:9)',
      description: 'Sri Raghurama Hospitals multi-speciality building exterior and emergency drop-off',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '16/9',
      isDummy: true
    },
    reception: {
      id: 'hosp-rec',
      path: '/images/hospital/reception.jpg',
      label: 'Main Hospital Reception & Help Desk',
      category: 'Hospital',
      recommendedSize: '1200x800 (3:2)',
      description: 'Patient admissions, inquiries, Aarogyasri desk, and lobby counter',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '3/2',
      isDummy: true
    },
    waitingArea: {
      id: 'hosp-wait',
      path: '/images/hospital/waiting-area.jpg',
      label: 'Outpatient Waiting Lounge',
      category: 'Hospital',
      recommendedSize: '1200x800 (3:2)',
      description: 'Air-conditioned patient and attendant waiting lounge with sanitation stations',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '3/2',
      isDummy: true
    },
    interior: {
      id: 'hosp-int',
      path: '/images/hospital/interior.jpg',
      label: 'Hospital Corridors & Inpatient Wing',
      category: 'Hospital',
      recommendedSize: '1200x800 (3:2)',
      description: 'Clean, sanitized hospital corridor leading to inpatient consultation suites',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '3/2',
      isDummy: true
    }
  },

  // 2. CLINICAL DEPARTMENTS
  departments: {
    obgyn: {
      id: 'dept-obgyn',
      path: '/images/departments/obgyn.jpg',
      label: 'Obstetrics & Gynaecology',
      category: 'Departments',
      recommendedSize: '800x600 (4:3)',
      description: 'Comprehensive women healthcare, maternity, and fetal medicine suites',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '4/3',
      isDummy: true
    },
    pediatrics: {
      id: 'dept-ped',
      path: '/images/departments/pediatrics.jpg',
      label: 'Pediatrics & Neonatology',
      category: 'Departments',
      recommendedSize: '800x600 (4:3)',
      description: 'Child healthcare, newborn care, immunization, and growth monitoring',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '4/3',
      isDummy: true
    },
    surgery: {
      id: 'dept-surg',
      path: '/images/departments/surgery.jpg',
      label: 'Laparoscopic & General Surgery',
      category: 'Departments',
      recommendedSize: '800x600 (4:3)',
      description: 'Minimally invasive keyhole surgeries, hernia, gallbladder, and general procedures',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '4/3',
      isDummy: true
    },
    generalMedicine: {
      id: 'dept-gm',
      path: '/images/departments/general-medicine.jpg',
      label: 'General Medical Care & Diabetology',
      category: 'Departments',
      recommendedSize: '800x600 (4:3)',
      description: 'Acute fever management, hypertension, diabetic care, and adult health screening',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '4/3',
      isDummy: true
    },
    diagnostics: {
      id: 'dept-diag',
      path: '/images/departments/diagnostics.jpg',
      label: 'Diagnostic Services & Pathology',
      category: 'Departments',
      recommendedSize: '800x600 (4:3)',
      description: '24/7 computerized pathology lab, biochemistry, hematology, and ultrasound',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '4/3',
      isDummy: true
    },
    aarogyasri: {
      id: 'dept-aarogya',
      path: '/images/departments/aarogyasri.jpg',
      label: 'Dr. YSR Aarogyasri Trust Cell',
      category: 'Departments',
      recommendedSize: '800x600 (4:3)',
      description: 'Dedicated counter for government health card verifications and cashless admissions',
      fallback: '/images/placeholders/generic-medical.svg',
      aspectRatio: '4/3',
      isDummy: true
    }
  },

  // 3. SPECIALIZED HEALTHCARE SERVICES
  services: {
    normalDelivery: {
      id: 'srv-normal-deliv',
      path: '/images/services/normal-delivery.jpg',
      label: 'Normal Delivery & Painless Labor',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Natural birthing support, epidural analgesia, and mother-friendly labor suites',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    highRiskPregnancy: {
      id: 'srv-high-risk',
      path: '/images/services/high-risk-pregnancy.jpg',
      label: 'High-Risk Pregnancy Care',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Specialist monitoring for gestational diabetes, preeclampsia, multiple gestations',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    laparoscopicSurgery: {
      id: 'srv-lap-surg',
      path: '/images/services/laparoscopic-surgery.jpg',
      label: 'Advanced Laparoscopic Surgery',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Fast recovery keyhole surgery for uterus, ovarian cysts, appendix, and gallstones',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    pcodManagement: {
      id: 'srv-pcod',
      path: '/images/services/pcod-management.jpg',
      label: 'PCOD / PCOS Holistic Management',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Hormonal balancing, nutritional guidance, menstrual regulation, and fertility prep',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    infertility: {
      id: 'srv-infertility',
      path: '/images/services/infertility.jpg',
      label: 'Infertility Evaluation & Treatment',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Ovulation induction, follicular tracking, IUI counseling, and reproductive wellness',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    ultrasoundScanning: {
      id: 'srv-ultrasound',
      path: '/images/services/ultrasound-scanning.jpg',
      label: 'Pregnancy Scanning & Color Doppler',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'NT scan, anomaly scan, 3D/4D fetal scans, and pelvic color Doppler imaging',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    prenatalCheckups: {
      id: 'srv-prenatal',
      path: '/images/services/prenatal-checkups.jpg',
      label: 'Comprehensive Prenatal Checkups',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Routine trimester screening, maternal nutrition, and fetal heartbeat monitoring',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    generalCare: {
      id: 'srv-general-care',
      path: '/images/services/general-care.jpg',
      label: 'General Medical Care & Daycare',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Outpatient consultations, IV fluid support, allergy treatment, and eldercare',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    diagnosticServices: {
      id: 'srv-diagnostic-srv',
      path: '/images/services/diagnostic-services.jpg',
      label: 'Comprehensive Diagnostic Services',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Complete blood count, hormonal assays, thyroid profile, urine & digital ECG',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    vaccination: {
      id: 'srv-vaccination',
      path: '/images/services/vaccination.jpg',
      label: 'Childhood & Maternal Vaccination',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Complete National Immunization Schedule, painless infant shots, and flu vaccines',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    },
    aarogyasriService: {
      id: 'srv-aarogyasri-srv',
      path: '/images/services/aarogyasri-service.jpg',
      label: 'Dr. YSR Aarogyasri Free Surgeries',
      category: 'Services',
      recommendedSize: '800x600 (4:3)',
      description: 'Govt. empaneled 100% cashless treatment for eligible white ration card holders',
      fallback: '/images/placeholders/generic-medical.svg',
      isDummy: true
    }
  },

  // 4. HOSPITAL INFRASTRUCTURE & FACILITIES
  facilities: {
    cArm: {
      id: 'fac-carm',
      path: '/images/facilities/c-arm.jpg',
      label: 'C-Arm Surgical Imaging',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'C-arm fluoroscopy X-ray imaging machine inside surgical operating theatre',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    neonatalWarmer: {
      id: 'fac-warmer',
      path: '/images/facilities/neonatal-warmer.jpg',
      label: 'Neonatal Warmer',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Infant radiant warmer station in hospital neonatal intensive care unit (NICU)',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    laparoscopy: {
      id: 'fac-laparoscopy',
      path: '/images/facilities/laparoscopy.jpg',
      label: 'Laparoscopy Suite',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Surgeons performing minimally invasive laparoscopic keyhole surgery',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    modularOt: {
      id: 'fac-ot',
      path: '/images/facilities/modular-ot.jpg',
      label: 'Modular Operation Theatre',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Sterile modular operation theatre equipped with laminar airflow and surgical lights',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    icu: {
      id: 'fac-icu',
      path: '/images/facilities/icu.jpg',
      label: 'Intensive Care Unit (ICU)',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Hospital intensive care unit (ICU) bed with multi-parameter patient monitors',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    ventilator: {
      id: 'fac-ventilator',
      path: '/images/facilities/ventilator.jpg',
      label: 'Ventilator Life Support',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Mechanical ventilator life-support machine with digital respiratory display beside hospital bed',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    phototherapy: {
      id: 'fac-phototherapy',
      path: '/images/facilities/phototherapy.jpg',
      label: 'Phototherapy Unit',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Newborn infant receiving jaundice treatment under blue LED phototherapy lamp',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    ultrasoundScanner: {
      id: 'fac-usg',
      path: '/images/facilities/ultrasound-scanner.jpg',
      label: 'Ultrasound Scanning',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Digital 4D color Doppler ultrasound diagnostic machine and probe',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    xray: {
      id: 'fac-xray',
      path: '/images/facilities/x-ray.jpg',
      label: 'Digital X-Ray',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Digital radiography X-ray machine with ceiling suspension tube in hospital radiology room',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: false
    },
    diagnosticsLab: {
      id: 'fac-lab',
      path: '/images/facilities/diagnostics-lab.jpg',
      label: 'Automated Diagnostic & Pathology Lab',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Calibrated biochemical auto-analyzers for instant test reports with high accuracy',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: true
    },
    patientRooms: {
      id: 'fac-rooms',
      path: '/images/facilities/patient-rooms.jpg',
      label: 'Deluxe & Private Inpatient Rooms',
      category: 'Facilities',
      recommendedSize: '16:9 (1200x675)',
      description: 'Air-conditioned private recovery suites with attendant couch, TV, and hygienic en-suite washroom',
      fallback: '/images/facilities/modular-ot.jpg',
      isDummy: true
    }
  },

  // 5. GALLERY HIGHLIGHTS
  gallery: {
    campusDay: {
      id: 'gal-campus',
      path: '/images/gallery/campus-day.jpg',
      label: 'Hospital Front Facade',
      category: 'Gallery',
      tag: 'Campus',
      recommendedSize: '1000x750 (4:3)',
      description: 'Daytime view of Sri Raghurama Hospitals entrance and patient reception access',
      fallback: '/images/placeholders/generic-medical.svg'
    },
    receptionLobby: {
      id: 'gal-reception',
      path: '/images/gallery/reception-lobby.jpg',
      label: 'Patient Waiting & Registration',
      category: 'Gallery',
      tag: 'Interiors',
      recommendedSize: '1000x750 (4:3)',
      description: 'Warm and comfortable reception desk staffed 24/7 for patient admission and triage',
      fallback: '/images/placeholders/generic-medical.svg'
    },
    advancedOt: {
      id: 'gal-ot',
      path: '/images/gallery/advanced-ot.jpg',
      label: 'Surgical Suite & Equipment',
      category: 'Gallery',
      tag: 'Facilities',
      recommendedSize: '1000x750 (4:3)',
      description: 'Equipped with precision laparoscopic surgical towers and state-of-the-art sterilizers',
      fallback: '/images/placeholders/generic-medical.svg'
    },
    maternityWard: {
      id: 'gal-maternity',
      path: '/images/gallery/maternity-ward.jpg',
      label: 'Maternity & Postnatal Ward',
      category: 'Gallery',
      tag: 'Maternity',
      recommendedSize: '1000x750 (4:3)',
      description: 'Peaceful postnatal care rooms designed for comfortable mother-infant bonding',
      fallback: '/images/placeholders/generic-medical.svg'
    },
    pediatricCare: {
      id: 'gal-pedia',
      path: '/images/gallery/pediatric-care.jpg',
      label: 'Child Examination & Vaccination Bay',
      category: 'Gallery',
      tag: 'Pediatrics',
      recommendedSize: '1000x750 (4:3)',
      description: 'Friendly examination environment to keep little ones relaxed during immunizations',
      fallback: '/images/placeholders/generic-medical.svg'
    },
    deluxeSuite: {
      id: 'gal-suite',
      path: '/images/gallery/deluxe-suite.jpg',
      label: 'Air-Conditioned Private Patient Suite',
      category: 'Gallery',
      tag: 'Facilities',
      recommendedSize: '1000x750 (4:3)',
      description: 'Fully furnished patient suite with nurse call button, TV, and attendant seating',
      fallback: '/images/placeholders/generic-medical.svg'
    }
  },

  // 6. FALLBACK PLACEHOLDERS (SVG & VECTORS)
  placeholders: {
    doctorMale: {
      id: 'ph-doc-male',
      path: '/images/placeholders/doctor-male.svg',
      label: 'Doctor Placeholder (Male)',
      category: 'Placeholders'
    },
    doctorFemale: {
      id: 'ph-doc-female',
      path: '/images/placeholders/doctor-female.svg',
      label: 'Doctor Placeholder (Female)',
      category: 'Placeholders'
    },
    genericMedical: {
      id: 'ph-generic',
      path: '/images/placeholders/generic-medical.svg',
      label: 'Sri Raghurama Hospitals Medical Fallback',
      category: 'Placeholders'
    }
  }
};

/**
 * Safe accessor for any registered image
 * @param {string} section - e.g. 'hospital', 'departments', 'services', 'facilities', 'gallery'
 * @param {string} key - e.g. 'exterior', 'obgyn', 'icu'
 * @returns {object} image object or placeholder fallback
 */
export function getImage(section, key) {
  if (IMAGE_REGISTRY[section] && IMAGE_REGISTRY[section][key]) {
    return IMAGE_REGISTRY[section][key];
  }
  return {
    path: '/images/placeholders/generic-medical.svg',
    label: 'Healthcare Facility Image',
    fallback: '/images/placeholders/generic-medical.svg',
    description: 'Sri Raghurama Hospitals Healthcare Facility'
  };
}

/**
 * Returns a flat array of all registered images across all categories
 * Used for admin dashboard and asset audit tools
 */
export function getAllRegistryImages() {
  const list = [];
  Object.keys(IMAGE_REGISTRY).forEach((categoryKey) => {
    const categoryObj = IMAGE_REGISTRY[categoryKey];
    Object.keys(categoryObj).forEach((itemKey) => {
      list.push({
        ...categoryObj[itemKey],
        section: categoryKey,
        key: itemKey
      });
    });
  });
  return list;
}
