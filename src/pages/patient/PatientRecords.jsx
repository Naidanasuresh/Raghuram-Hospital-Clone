// src/pages/patient/PatientRecords.jsx
// All documents (patient and doctor uploads) across this UHID's appointments, from IndexedDB.

import React, { useMemo, useState } from 'react';
import { FolderOpen, FileText, FileImage, Eye, Download, Stethoscope, User } from 'lucide-react';
import { downloadDocument, formatBytes } from '../../services/portal/documents';
import { getAppointment } from '../../services/portal/appointments';
import { formatDateTime } from '../../services/portal/dates';
import { Link } from '../../context/RouterContext';
import { useDocumentsForUhids } from '../../hooks/usePortal';
import { PageTitle, Card, EmptyState, Spinner, Alert, Tabs, Button } from '../../components/portal/ui';
import { DocumentPreviewModal } from '../../components/portal/DocumentPanel';

export const PatientRecords = ({ patient }) => {
  const { docs, loading, error } = useDocumentsForUhids([patient.uhid]);
  const [tab, setTab] = useState('all');
  const [preview, setPreview] = useState(null);

  const shown = useMemo(() => docs.filter((d) => tab === 'all' || d.uploadedBy === tab), [docs, tab]);

  return (
    <div>
      <PageTitle eyebrow="Patient portal" title="My Medical Records" subtitle="Reports, prescriptions and scans shared by you and your doctors, grouped by appointment." />
      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All', count: docs.length },
          { value: 'doctor', label: 'From doctors', icon: Stethoscope, count: docs.filter((d) => d.uploadedBy === 'doctor').length },
          { value: 'patient', label: 'Uploaded by me', icon: User, count: docs.filter((d) => d.uploadedBy === 'patient').length },
        ]}
      />
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {loading ? <Spinner /> : shown.length === 0 ? (
        <Card><EmptyState icon={FolderOpen} title="No records here yet">Upload documents from an appointment’s detail page. Doctor uploads appear automatically.</EmptyState></Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {shown.map((doc) => {
            const appt = getAppointment(doc.appointmentId);
            const Icon = doc.mimeType === 'application/pdf' ? FileText : FileImage;
            return (
              <div key={doc.id} className="surface p-4 flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-lg bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center shrink-0"><Icon className="w-5 h-5" /></span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C1917] truncate">{doc.name}</p>
                    <p className="text-xs text-[#6B6A72]">{doc.category} · {formatBytes(doc.size)}</p>
                    <p className="text-xs text-[#6B6A72] mt-0.5 inline-flex items-center gap-1">
                      {doc.uploadedBy === 'doctor' ? <Stethoscope className="w-3 h-3" /> : <User className="w-3 h-3" />}{doc.uploaderName} · {formatDateTime(doc.uploadedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E7E3DC]">
                  <Link to={`/patient/appointments/${doc.appointmentId}`} className="text-xs font-semibold text-[#B8643C] hover:underline truncate">
                    Appt {doc.appointmentId}{appt ? ` · ${appt.doctorName}` : ''}
                  </Link>
                  <span className="flex gap-1.5 shrink-0">
                    <Button size="sm" variant="outline" icon={Eye} onClick={() => setPreview(doc)} aria-label={`Preview ${doc.name}`} />
                    <Button size="sm" variant="outline" icon={Download} onClick={() => downloadDocument(doc)} aria-label={`Download ${doc.name}`} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <DocumentPreviewModal doc={preview} onClose={() => setPreview(null)} />
    </div>
  );
};

export default PatientRecords;
