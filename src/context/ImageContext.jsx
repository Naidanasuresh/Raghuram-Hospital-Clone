import React, { createContext, useContext, useState, useEffect } from 'react';
import { IMAGE_REGISTRY, getAllRegistryImages } from '../data/imageRegistry';
import { DOCTORS_DATA } from '../data/doctorsData';

const ImageContext = createContext(null);

export const ImageProvider = ({ children }) => {
  // Image overrides state (stores live preview / replaced image paths or dataURLs)
  const [imageOverrides, setImageOverrides] = useState(() => {
    try {
      const saved = localStorage.getItem('sri_raghurama_image_overrides');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Doctor data state (allows previewing verified doctor details before final code commit)
  const [doctorsList, setDoctorsList] = useState(() => {
    try {
      const saved = localStorage.getItem('sri_raghurama_doctors_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        const existingIds = new Set(parsed.map((d) => d.id));
        const missing = DOCTORS_DATA.filter((d) => !existingIds.has(d.id));
        if (missing.length > 0) {
          const merged = [...parsed, ...missing];
          localStorage.setItem('sri_raghurama_doctors_data', JSON.stringify(merged));
          return merged;
        }
        return parsed;
      }
      return DOCTORS_DATA;
    } catch {
      return DOCTORS_DATA;
    }
  });

  // Admin drawer state
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [previewNotification, setPreviewNotification] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sri_raghurama_image_overrides', JSON.stringify(imageOverrides));
    } catch (e) {
      console.warn('LocalStorage quota or write error', e);
    }
  }, [imageOverrides]);

  useEffect(() => {
    try {
      localStorage.setItem('sri_raghurama_doctors_data', JSON.stringify(doctorsList));
    } catch (e) {
      console.warn('LocalStorage quota or write error', e);
    }
  }, [doctorsList]);

  /**
   * Resolve an image URL: checks if an override exists; otherwise uses registry default
   */
  const resolveImage = (section, key, fallbackPath = '') => {
    const overrideKey = `${section}.${key}`;
    if (imageOverrides[overrideKey]) {
      return imageOverrides[overrideKey];
    }
    if (IMAGE_REGISTRY[section] && IMAGE_REGISTRY[section][key]) {
      return IMAGE_REGISTRY[section][key].path;
    }
    return fallbackPath || '/images/placeholders/generic-medical.svg';
  };

  /**
   * Resolve a doctor's image URL
   */
  const resolveDoctorImage = (doctorId, defaultPath) => {
    const overrideKey = `doctor.${doctorId}`;
    if (imageOverrides[overrideKey]) {
      return imageOverrides[overrideKey];
    }
    const doc = doctorsList.find((d) => d.id === doctorId);
    return doc?.imagePath || defaultPath || '/images/placeholders/doctor-female.svg';
  };

  /**
   * Preview or replace an image in the local session
   */
  const replaceImage = (sectionOrCategory, keyOrId, newUrlOrDataUri) => {
    const overrideKey = `${sectionOrCategory}.${keyOrId}`;
    setImageOverrides((prev) => ({
      ...prev,
      [overrideKey]: newUrlOrDataUri
    }));

    // If it's a doctor, also update the doctorsList
    if (sectionOrCategory === 'doctor' || sectionOrCategory === 'doctors') {
      setDoctorsList((prev) =>
        prev.map((doc) =>
          doc.id === keyOrId
            ? { ...doc, imagePath: newUrlOrDataUri, isPlaceholder: false }
            : doc
        )
      );
    }

    setPreviewNotification({
      type: 'success',
      message: `Updated image preview for ${overrideKey}. Check the live page to inspect!`
    });

    setTimeout(() => {
      setPreviewNotification(null);
    }, 4000);
  };

  /**
   * Update doctor placeholder details (e.g. when original doctor details arrive)
   */
  const updateDoctorDetails = (doctorId, updatedFields) => {
    setDoctorsList((prev) =>
      prev.map((doc) =>
        doc.id === doctorId ? { ...doc, ...updatedFields } : doc
      )
    );
    setPreviewNotification({
      type: 'success',
      message: `Doctor ${doctorId} details updated in preview mode.`
    });
    setTimeout(() => setPreviewNotification(null), 4000);
  };

  /**
   * Reset all previews back to original repository defaults
   */
  const resetToDefaults = () => {
    setImageOverrides({});
    setDoctorsList(DOCTORS_DATA);
    localStorage.removeItem('sri_raghurama_image_overrides');
    localStorage.removeItem('sri_raghurama_doctors_data');
    setPreviewNotification({
      type: 'info',
      message: 'Reset all images and doctor details back to defaults.'
    });
    setTimeout(() => setPreviewNotification(null), 3500);
  };

  return (
    <ImageContext.Provider
      value={{
        imageOverrides,
        doctorsList,
        resolveImage,
        resolveDoctorImage,
        replaceImage,
        updateDoctorDetails,
        resetToDefaults,
        isAdminOpen,
        setIsAdminOpen,
        previewNotification
      }}
    >
      {children}
    </ImageContext.Provider>
  );
};

export const useImageContext = () => {
  const context = useContext(ImageContext);
  if (!context) {
    throw new Error('useImageContext must be used within an ImageProvider');
  }
  return context;
};
