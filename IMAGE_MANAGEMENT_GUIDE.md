# Sri Raghurama Hospitals (శ్రీ రఘురామా హాస్పిటల్స్)
## Centralized Image Replacement & Doctor Profile Guide

This system is designed so you can replace temporary dummy images with original hospital and doctor photographs **without redesigning the website, touching HTML/CSS, or rewriting React components**.

---

## 1. Directory Structure

All image assets are centralized under `public/images/`:

```
public/
  images/
    hospital/             # Building, reception, waiting lounge, corridors
    doctors/              # Predictable doctor portrait filenames (doctor-1.jpg, doctor-2.jpg, etc.)
    departments/          # Clinical department banners
    facilities/           # Medical infrastructure & equipment
    services/             # Specific treatments & specialized care
    gallery/              # Photo gallery collection
    placeholders/         # SVG fallbacks for doctors and medical icons
```

---

## 2. Replacing Doctor Photographs (Future Phase)

When you receive the original doctor photographs from the hospital, simply save them to `public/images/doctors/` with the exact filenames listed below:

| Doctor ID | Target File Path | Recommended Ratio & Dimensions | Department / Specialty |
|---|---|---|---|
| `doctor-1` | `public/images/doctors/doctor-1.jpg` | 4:5 portrait (800 x 1000 px) | Obstetrics & Gynaecology |
| `doctor-2` | `public/images/doctors/doctor-2.jpg` | 4:5 portrait (800 x 1000 px) | Pediatrics & Neonatology |
| `doctor-3` | `public/images/doctors/doctor-3.jpg` | 4:5 portrait (800 x 1000 px) | Laparoscopic & General Surgery |
| `doctor-4` | `public/images/doctors/doctor-4.jpg` | 4:5 portrait (800 x 1000 px) | General Medicine & Diabetology |
| `doctor-5` | `public/images/doctors/doctor-5.jpg` | 4:5 portrait (800 x 1000 px) | Infertility & Fetal Sonology |
| `doctor-6` | `public/images/doctors/doctor-6.jpg` | 4:5 portrait (800 x 1000 px) | Child Health & Immunization |

### Updating Doctor Details
All doctor text details (Name, Degrees, Qualifications, Experience, OPD Timings) are centralized in:
📁 `src/data/doctorsData.js`

When you have verified doctor credentials, update the fields:
- `namePlaceholder` -> Verified Doctor Name (e.g. `Dr. S. Raghurama Rao, MS`)
- `qualificationPlaceholder` -> Verified Qualifications (e.g. `MBBS, MS (OBG), FMAS`)
- `experiencePlaceholder` -> Verified Years of Clinical Practice
- `availabilityPlaceholder` -> OPD Consultation Hours

---

## 3. Hospital, Facilities & Services Image Assets

All non-doctor image paths are centralized in:
📁 `src/data/imageRegistry.js`

| Section | Key | Path in `public/` | Recommended Size |
|---|---|---|---|
| **Hospital** | `exterior` | `images/hospital/exterior.jpg` | 1920x1080 (16:9) |
| **Hospital** | `reception` | `images/hospital/reception.jpg` | 1200x800 (3:2) |
| **Hospital** | `waitingArea` | `images/hospital/waiting-area.jpg` | 1200x800 (3:2) |
| **Hospital** | `interior` | `images/hospital/interior.jpg` | 1200x800 (3:2) |
| **Facilities** | `operationTheatre` | `images/facilities/operation-theatre.jpg` | 1200x800 (3:2) |
| **Facilities** | `icu` | `images/facilities/icu.jpg` | 1200x800 (3:2) |
| **Facilities** | `neonatalNicu` | `images/facilities/neonatal-nicu.jpg` | 1200x800 (3:2) |
| **Facilities** | `ultrasoundScanner` | `images/facilities/ultrasound-scanner.jpg` | 1200x800 (3:2) |
| **Facilities** | `diagnosticsLab` | `images/facilities/diagnostics-lab.jpg` | 1200x800 (3:2) |
| **Facilities** | `patientRooms` | `images/facilities/patient-rooms.jpg` | 1200x800 (3:2) |
| **Departments** | `obgyn` | `images/departments/obgyn.jpg` | 800x600 (4:3) |
| **Departments** | `pediatrics` | `images/departments/pediatrics.jpg` | 800x600 (4:3) |
| **Departments** | `surgery` | `images/departments/surgery.jpg` | 800x600 (4:3) |
| **Departments** | `generalMedicine` | `images/departments/general-medicine.jpg` | 800x600 (4:3) |
| **Departments** | `diagnostics` | `images/departments/diagnostics.jpg` | 800x600 (4:3) |
| **Departments** | `aarogyasri` | `images/departments/aarogyasri.jpg` | 800x600 (4:3) |

---

## 4. Built-in Admin Image Replacement Manager

A Phase 1 admin preview tool is built directly into the website navigation and footer:
- Click the **"Image Manager"** button on the navbar or footer.
- Switch between tabs: **Doctors**, **Hospital**, **Departments**, **Facilities**, **Services**, **Gallery**.
- Click **"Preview Photo"** to select any photo from your computer. It instantly renders on the live website card without reloading or modifying code!
- For doctors, you can also test editing the doctor's name, qualifications, and timings in the drawer to preview how it looks.
- Click **"Export JSON Config"** to download the updated data structure.
- Click **"Reset All Previews"** anytime to revert back to default placeholders.

---

## 5. Running the Application

To start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

To create a production build:
```bash
npm run build
```
The output will be created in the `dist/` directory.
