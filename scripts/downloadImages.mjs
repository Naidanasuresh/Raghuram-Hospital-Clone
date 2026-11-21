import fs from 'fs';
import path from 'path';
import https from 'https';

const imagesToDownload = [
  // Hospital
  {
    url: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80',
    dest: 'public/images/hospital/exterior.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
    dest: 'public/images/hospital/reception.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80',
    dest: 'public/images/hospital/waiting-area.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1200&q=80',
    dest: 'public/images/hospital/interior.jpg'
  },

  // Doctors (Predictable filenames requested by user)
  {
    url: 'https://images.unsplash.com/photo-1594824813639-44755106561e?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/doctors/doctor-1.jpg' // Female Obstetrician & Gynaecologist placeholder
  },
  {
    url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/doctors/doctor-2.jpg' // Male Pediatrician & Neonatologist placeholder
  },
  {
    url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/doctors/doctor-3.jpg' // Female Laparoscopic Surgeon placeholder
  },
  {
    url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/doctors/doctor-4.jpg' // Male General Physician placeholder
  },
  {
    url: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/doctors/doctor-5.jpg' // Female Infertility & Sonologist placeholder
  },
  {
    url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/doctors/doctor-6.jpg' // Male Child Specialist placeholder
  },

  // Departments
  {
    url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/departments/obgyn.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/departments/pediatrics.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/departments/surgery.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/departments/general-medicine.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/departments/diagnostics.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/departments/aarogyasri.jpg'
  },

  // Services
  {
    url: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/normal-delivery.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/high-risk-pregnancy.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/laparoscopic-surgery.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/pcod-management.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/infertility.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/ultrasound-scanning.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/prenatal-checkups.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/general-care.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/diagnostic-services.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1632053001719-75240212f71d?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/vaccination.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80',
    dest: 'public/images/services/aarogyasri-service.jpg'
  },

  // Facilities
  {
    url: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/facilities/operation-theatre.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/facilities/icu.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1502740479091-635887520276?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/facilities/neonatal-nicu.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/facilities/ultrasound-scanner.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/facilities/diagnostics-lab.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/facilities/patient-rooms.jpg'
  },

  // Gallery
  {
    url: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/gallery/campus-day.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/gallery/reception-lobby.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/gallery/advanced-ot.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/gallery/maternity-ward.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/gallery/pediatric-care.jpg'
  },
  {
    url: 'https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&w=1000&q=80',
    dest: 'public/images/gallery/deluxe-suite.jpg'
  }
];

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const dir = path.dirname(destPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const file = fs.createWriteStream(destPath);
    
    https.get(url, (response) => {
      // Follow redirects if any (301, 302)
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        file.close();
        fs.unlinkSync(destPath);
        return resolve(downloadFile(response.headers.location, destPath));
      }

      if (response.statusCode !== 200) {
        file.close();
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
        return reject(new Error(`Failed with status code: ${response.statusCode}`));
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve(destPath));
      });
    }).on('error', (err) => {
      file.close();
      if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
      reject(err);
    });
  });
}

// SVG Fallback Placeholders
function generatePlaceholderSvgs() {
  const placeholdersDir = 'public/images/placeholders';
  if (!fs.existsSync(placeholdersDir)) {
    fs.mkdirSync(placeholdersDir, { recursive: true });
  }

  // Doctor Male Placeholder SVG
  const doctorMaleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" height="100%">
    <defs>
      <linearGradient id="bgMale" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f243b" />
        <stop offset="100%" stop-color="#1e5288" />
      </linearGradient>
      <linearGradient id="coat" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#f8fafc" />
        <stop offset="100%" stop-color="#e2e8f0" />
      </linearGradient>
    </defs>
    <rect width="400" height="500" fill="url(#bgMale)" />
    <!-- Subtle medical grid background -->
    <circle cx="200" cy="180" r="140" fill="#ffffff" fill-opacity="0.05" />
    <circle cx="200" cy="170" r="65" fill="#fbd38d" />
    <!-- Hair -->
    <path d="M 135 155 Q 200 100 265 155 Q 255 120 200 115 Q 145 120 135 155 Z" fill="#2d3748" />
    <!-- Neck -->
    <rect x="180" y="225" width="40" height="40" fill="#f6ad55" />
    <!-- Stethoscope behind coat -->
    <path d="M 160 260 Q 200 330 240 260" stroke="#059669" stroke-width="8" fill="none" stroke-linecap="round" />
    <!-- Doctor Coat & Shoulders -->
    <path d="M 90 440 L 140 265 L 180 265 L 200 320 L 220 265 L 260 265 L 310 440 Z" fill="url(#coat)" />
    <path d="M 140 265 L 200 370 L 260 265 L 230 450 L 170 450 Z" fill="#ffffff" />
    <!-- Tie/Shirt -->
    <polygon points="190,265 210,265 205,310 195,310" fill="#2563eb" />
    <!-- Stethoscope disc -->
    <circle cx="220" cy="340" r="10" fill="#cbd5e1" stroke="#047857" stroke-width="4" />
    <!-- Watermark text -->
    <rect x="30" y="440" width="340" height="40" rx="8" fill="#000000" fill-opacity="0.4" />
    <text x="200" y="465" font-family="system-ui, sans-serif" font-size="14" font-weight="600" fill="#e2e8f0" text-anchor="middle">
      [Doctor Photograph Placeholder - Male]
    </text>
  </svg>`;

  // Doctor Female Placeholder SVG
  const doctorFemaleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" height="100%">
    <defs>
      <linearGradient id="bgFemale" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#064e3b" />
        <stop offset="100%" stop-color="#059669" />
      </linearGradient>
      <linearGradient id="coatF" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#ffffff" />
        <stop offset="100%" stop-color="#f1f5f9" />
      </linearGradient>
    </defs>
    <rect width="400" height="500" fill="url(#bgFemale)" />
    <circle cx="200" cy="180" r="140" fill="#ffffff" fill-opacity="0.05" />
    <circle cx="200" cy="170" r="62" fill="#fed7aa" />
    <!-- Hair -->
    <path d="M 130 170 Q 200 90 270 170 Q 285 240 265 260 Q 240 180 200 130 Q 160 180 135 260 Q 115 240 130 170 Z" fill="#1e293b" />
    <!-- Neck -->
    <rect x="182" y="222" width="36" height="35" fill="#fdba74" />
    <!-- Stethoscope -->
    <path d="M 160 255 Q 200 325 240 255" stroke="#0284c7" stroke-width="7" fill="none" stroke-linecap="round" />
    <!-- Doctor Coat -->
    <path d="M 95 440 L 145 260 L 180 260 L 200 315 L 220 260 L 255 260 L 305 440 Z" fill="url(#coatF)" />
    <!-- Inner Scrub -->
    <polygon points="185,260 215,260 200,310" fill="#0d9488" />
    <!-- Stethoscope disc -->
    <circle cx="225" cy="335" r="9" fill="#e2e8f0" stroke="#0369a1" stroke-width="3" />
    <!-- Watermark text -->
    <rect x="30" y="440" width="340" height="40" rx="8" fill="#000000" fill-opacity="0.4" />
    <text x="200" y="465" font-family="system-ui, sans-serif" font-size="14" font-weight="600" fill="#e2e8f0" text-anchor="middle">
      [Doctor Photograph Placeholder - Female]
    </text>
  </svg>`;

  // Generic Healthcare Placeholder
  const genericSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
    <defs>
      <linearGradient id="bgGen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f243b" />
        <stop offset="50%" stop-color="#1e3a5f" />
        <stop offset="100%" stop-color="#047857" />
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#bgGen)" />
    <!-- Red Cross / Medical Cross Icon -->
    <g transform="translate(350, 170)">
      <rect x="35" y="0" width="30" height="100" rx="6" fill="#10b981" />
      <rect x="0" y="35" width="100" height="30" rx="6" fill="#10b981" />
    </g>
    <text x="400" y="320" font-family="system-ui, sans-serif" font-size="24" font-weight="700" fill="#ffffff" text-anchor="middle">
      Sri Raghurama Hospitals
    </text>
    <text x="400" y="355" font-family="system-ui, sans-serif" font-size="16" fill="#94a3b8" text-anchor="middle">
      శ్రీ రఘురామా హాస్పిటల్స్ • Healthcare Facility Image
    </text>
  </svg>`;

  fs.writeFileSync(path.join(placeholdersDir, 'doctor-male.svg'), doctorMaleSvg);
  fs.writeFileSync(path.join(placeholdersDir, 'doctor-female.svg'), doctorFemaleSvg);
  fs.writeFileSync(path.join(placeholdersDir, 'generic-medical.svg'), genericSvg);
  console.log('Generated placeholder SVGs successfully.');
}

async function run() {
  generatePlaceholderSvgs();

  console.log(`Starting download of ${imagesToDownload.length} healthcare images...`);
  let successCount = 0;
  for (const item of imagesToDownload) {
    try {
      console.log(`Downloading: ${item.dest}...`);
      await downloadFile(item.url, item.dest);
      successCount++;
    } catch (err) {
      console.warn(`Failed downloading ${item.dest} (${err.message}). Using placeholder fallback.`);
      // If download fails, copy a placeholder so file exists
      const isFemale = item.dest.includes('doctor-1') || item.dest.includes('doctor-3') || item.dest.includes('doctor-5');
      const isDoctor = item.dest.includes('doctors');
      const placeholderSrc = isDoctor
        ? (isFemale ? 'public/images/placeholders/doctor-female.svg' : 'public/images/placeholders/doctor-male.svg')
        : 'public/images/placeholders/generic-medical.svg';
      
      const content = fs.readFileSync(placeholderSrc);
      fs.writeFileSync(item.dest, content);
    }
  }
  console.log(`Done! Downloaded ${successCount}/${imagesToDownload.length} images directly.`);
}

run();
