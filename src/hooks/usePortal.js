// src/hooks/usePortal.js
// React bindings for the portal services: re-render on store changes, sessions, and documents.

import { useEffect, useState, useCallback } from 'react';
import { CHANGE_EVENT } from '../services/portal/storage';
import { getPatientSession, getDoctorSession } from '../services/portal/auth';
import { getPatientsByMobile } from '../services/portal/patients';
import { getDoctor } from '../data/portal/doctors';
import { listDocumentsForAppointment, listDocumentsForUhids, DOCS_CHANGE_KEY } from '../services/portal/documents';

// Re-renders the caller whenever any portal data changes (this tab or another tab).
export const useStoreVersion = () => {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(CHANGE_EVENT, bump);
    return () => window.removeEventListener(CHANGE_EVENT, bump);
  }, []);
  return version;
};

// Ticks every `ms` so countdowns and "today" lists stay fresh.
export const useNow = (ms = 30000) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
};

export const usePatientSession = () => {
  useStoreVersion();
  const session = getPatientSession();
  const profiles = session ? getPatientsByMobile(session.mobile) : [];
  const active = profiles.find((p) => p.uhid === session?.activeUhid) || profiles[0] || null;
  return { session, profiles, active };
};

export const useDoctorSession = () => {
  useStoreVersion();
  const session = getDoctorSession();
  return { session, doctor: session ? getDoctor(session.doctorId) : null };
};

const useAsyncDocs = (loader, deps) => {
  const [state, setState] = useState({ docs: [], loading: true, error: '' });
  const load = useCallback(async () => {
    try {
      const docs = await loader();
      setState({ docs, loading: false, error: '' });
    } catch (err) {
      setState({ docs: [], loading: false, error: err.message || 'Could not load documents.' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    load();
    const onChange = (e) => {
      if (e.detail?.key === DOCS_CHANGE_KEY) load();
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, [load]);
  return state;
};

export const useAppointmentDocuments = (appointmentId) =>
  useAsyncDocs(() => (appointmentId ? listDocumentsForAppointment(appointmentId) : Promise.resolve([])), [appointmentId]);

export const useDocumentsForUhids = (uhids) => {
  const key = uhids.join(',');
  return useAsyncDocs(() => listDocumentsForUhids(key ? key.split(',') : []), [key]);
};
