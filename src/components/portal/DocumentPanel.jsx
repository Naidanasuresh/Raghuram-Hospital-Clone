// src/components/portal/DocumentPanel.jsx
// Appointment-scoped document collection shared by patient and doctor (IndexedDB).

import React, { useEffect, useRef, useState } from 'react';
import { Upload, FileText, FileImage, Eye, Download, Trash2, FolderOpen, Stethoscope, User } from 'lucide-react';
import {
  uploadDocument, deleteDocument, downloadDocument, formatBytes, ACCEPT_ATTR, MAX_DOCS_PER_UPLOADER,
  PATIENT_CATEGORIES, DOCTOR_CATEGORIES,
} from '../../services/portal/documents';
import { formatDateTime } from '../../services/portal/dates';
import { useAppointmentDocuments } from '../../hooks/usePortal';
import { Card, CardHeader, Button, Select, Modal, Alert, Spinner, EmptyState, useToast, cx } from './ui';

export const DocumentPreviewModal = ({ doc, onClose }) => {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!doc) return undefined;
    const objectUrl = URL.createObjectURL(doc.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [doc]);

  return (
    <Modal
      open={Boolean(doc)}
      onClose={onClose}
      title={doc ? doc.name : ''}
      wide
      footer={doc && <Button variant="outline" icon={Download} onClick={() => downloadDocument(doc)}>Download</Button>}
    >
      {doc && url && (doc.mimeType === 'application/pdf' ? (
        <iframe title={doc.name} src={url} className="w-full h-[70vh] rounded-lg border border-[#E7E3DC] bg-white" />
      ) : (
        <img src={url} alt={doc.name} className="mx-auto max-h-[70vh] rounded-lg object-contain" />
      ))}
    </Modal>
  );
};

export const DocumentPanel = ({ appointment, role, uploaderName, canUpload = true, canDelete = true }) => {
  const { docs, loading, error } = useAppointmentDocuments(appointment.id);
  const categories = role === 'doctor' ? DOCTOR_CATEGORIES : PATIENT_CATEGORIES;
  const [category, setCategory] = useState(categories[0]);
  const [uploadError, setUploadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const inputRef = useRef(null);
  const toast = useToast();

  const mine = docs.filter((d) => d.uploadedBy === role).length;
  const remaining = MAX_DOCS_PER_UPLOADER - mine;

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploadError('');
    if (files.length > remaining) {
      setUploadError(`You can upload ${remaining} more document${remaining === 1 ? '' : 's'} for this appointment (max ${MAX_DOCS_PER_UPLOADER}).`);
      return;
    }
    setBusy(true);
    const failures = [];
    for (const file of files) {
      try {
        await uploadDocument({ appointment, file, category, uploader: { role, name: uploaderName } });
      } catch (err) {
        failures.push(err.message);
      }
    }
    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
    if (failures.length) setUploadError(failures.join(' '));
    const ok = files.length - failures.length;
    if (ok > 0) toast(`${ok} document${ok > 1 ? 's' : ''} uploaded to appointment ${appointment.id}.`);
  };

  const confirmDelete = async () => {
    try {
      await deleteDocument(pendingDelete, role);
      toast('Document deleted.');
    } catch (err) {
      toast(err.message, 'error');
    }
    setPendingDelete(null);
  };

  return (
    <Card>
      <CardHeader
        icon={FolderOpen}
        title="Documents"
        subtitle={`Shared between patient and doctor for appointment ${appointment.id} · UHID ${appointment.uhid}`}
      />
      <div className="p-5 sm:p-6 space-y-5">
        {canUpload && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={category} onChange={(e) => setCategory(e.target.value)} className="sm:max-w-[220px]" aria-label="Document category">
                {categories.map((c) => <option key={c}>{c}</option>)}
              </Select>
              <p className="text-xs text-[#6B6A72] sm:self-center">
                PDF, JPG, JPEG or PNG · max 5 MB each · {mine}/{MAX_DOCS_PER_UPLOADER} uploaded by you
              </p>
            </div>
            <label
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); if (remaining > 0) handleFiles(e.dataTransfer.files); }}
              className={cx(
                'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors',
                remaining > 0 ? 'cursor-pointer' : 'cursor-not-allowed opacity-60',
                dragging ? 'border-[#B8643C] bg-[#B8643C]/5' : 'border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/60',
              )}
            >
              <span className="w-11 h-11 rounded-full bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </span>
              <span className="text-sm font-semibold text-[#1C1917]">
                {busy ? 'Uploading…' : remaining > 0 ? 'Drop files here or click to browse' : 'Upload limit reached'}
              </span>
              <span className="text-xs text-[#6B6A72]">Will be saved as “{category}”</span>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT_ATTR}
                multiple
                disabled={busy || remaining <= 0}
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </label>
            {uploadError && <Alert tone="error">{uploadError}</Alert>}
          </div>
        )}

        {error && <Alert tone="error">{error}</Alert>}
        {loading ? (
          <Spinner label="Loading documents…" />
        ) : docs.length === 0 ? (
          <EmptyState icon={FileText} title="No documents yet">
            Reports, scans and prescriptions uploaded for this appointment will appear here.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27] -mx-1">
            {docs.map((doc) => {
              const Icon = doc.mimeType === 'application/pdf' ? FileText : FileImage;
              const ByIcon = doc.uploadedBy === 'doctor' ? Stethoscope : User;
              return (
                <li key={doc.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-1 py-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="w-10 h-10 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] text-[#B8643C] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1C1917] truncate">{doc.name}</p>
                      <p className="text-xs text-[#6B6A72] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="chip bg-[#B8643C]/10 text-[#B8643C] !py-0.5">{doc.category}</span>
                        <span className="inline-flex items-center gap-1"><ByIcon className="w-3 h-3" />{doc.uploaderName}</span>
                        <span>{formatDateTime(doc.uploadedAt)}</span>
                        <span>{formatBytes(doc.size)}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 sm:shrink-0 pl-[52px] sm:pl-0">
                    <Button size="sm" variant="outline" icon={Eye} onClick={() => setPreview(doc)}>Preview</Button>
                    <Button size="sm" variant="outline" icon={Download} onClick={() => downloadDocument(doc)} aria-label={`Download ${doc.name}`}>
                      <span className="hidden sm:inline">Download</span>
                    </Button>
                    {canDelete && doc.uploadedBy === role && (
                      <Button size="sm" variant="ghost" icon={Trash2} onClick={() => setPendingDelete(doc)} aria-label={`Delete ${doc.name}`} className="!text-red-600" />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <DocumentPreviewModal doc={preview} onClose={() => setPreview(null)} />
      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete document?"
        footer={(
          <>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>Keep</Button>
            <Button variant="danger" icon={Trash2} onClick={confirmDelete}>Delete</Button>
          </>
        )}
      >
        <p className="text-sm text-[#2A2A2E]">
          “{pendingDelete?.name}” will be permanently removed from appointment {appointment.id} for both patient and doctor.
        </p>
      </Modal>
    </Card>
  );
};

export default DocumentPanel;
