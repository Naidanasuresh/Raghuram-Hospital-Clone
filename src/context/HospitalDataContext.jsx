/**
 * @file HospitalDataContext.jsx
 * Reactive Context providing live hospital metadata and doctors to public pages.
 * Listens for local storage updates so edits made in /admin reflect immediately
 * on the public website without changing any public UI, layout, or design.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getHospitalInfo, getDoctors, getServices, getFacilities } from '../services';
import { HOSPITAL_INFO, FACILITIES, CLINICAL_SPECIALTIES } from '../data/hospitalData';
import { DOCTORS_DATA } from '../data/doctorsData';

const HospitalDataContext = createContext(null);

export const HospitalDataProvider = ({ children }) => {
  const [hospitalInfo, setHospitalInfo] = useState(HOSPITAL_INFO);
  const [doctors, setDoctors] = useState(DOCTORS_DATA);
  const [services, setServices] = useState(CLINICAL_SPECIALTIES);
  const [facilities, setFacilities] = useState(FACILITIES);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [infoRes, docsRes, srvRes, facRes] = await Promise.all([
        getHospitalInfo(),
        getDoctors({ includeInactive: false }),
        getServices(),
        getFacilities()
      ]);

      if (infoRes) setHospitalInfo(infoRes);
      if (docsRes && docsRes.length > 0) setDoctors(docsRes);
      if (srvRes && srvRes.length > 0) setServices(srvRes);
      if (facRes && facRes.length > 0) setFacilities(facRes);
    } catch {
      // Fallback cleanly to static seed data
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Listen to mock persistence updates from /admin or /reception in the same browser session
    const handleStorageChange = () => {
      loadData();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('srh_storage_update', handleStorageChange);
      window.addEventListener('storage', handleStorageChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('srh_storage_update', handleStorageChange);
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, [loadData]);

  return (
    <HospitalDataContext.Provider
      value={{
        hospitalInfo,
        doctors,
        services,
        facilities,
        loading,
        refreshData: loadData
      }}
    >
      {children}
    </HospitalDataContext.Provider>
  );
};

export const useHospitalData = () => {
  const context = useContext(HospitalDataContext);
  if (!context) {
    // If used outside provider, return static fallback safely
    return {
      hospitalInfo: HOSPITAL_INFO,
      doctors: DOCTORS_DATA,
      services: CLINICAL_SPECIALTIES,
      facilities: FACILITIES,
      loading: false,
      refreshData: () => {}
    };
  }
  return context;
};
