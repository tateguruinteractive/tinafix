'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Phone,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { BrandLogo } from '../BrandLogo';
import {
  createWalkInJobsAdmin,
  fetchPhotosByIds,
  logManualWhatsAppOpenAdmin,
  updateRepairJobAdmin,
  type WalkInJobInput,
} from '@/lib/firestore-client';
import { DEVICE_TYPE_OPTIONS } from '@/lib/defaults';
import {
  REPAIR_STATUSES,
  SERVICE_METHODS,
  type NotificationLogItem,
  type PhotoDoc,
  type PublicSettings,
  type QuoteDecision,
  type RepairRequestItem,
  type RepairStatus,
} from '@/lib/types';
import {
  buildReadyNotificationMessage,
  buildWhatsAppUrl,
  formatPhoneForTel,
} from '@/lib/whatsapp';

interface AdminRepairsProps {
  repairs: RepairRequestItem[];
  logs: NotificationLogItem[];
  settings: PublicSettings;
  onRefresh: () => Promise<void>;
}

function emptyWalkInRow(): WalkInJobInput {
  return {
    customerName: '',
    whatsappNumber: '+263',
    country: 'Zimbabwe',
    deviceType: 'TV',
    brand: '',
    modelNumber: '',
    problemDescription: '',
    preferredContact: 'WhatsApp',
    serviceMethod: 'Drop-off',
    collectionAddress: '',
    expectedDate: '',
    internalNotes: '',
  };
}

export function AdminRepairs({
  repairs,
  logs,
  settings,
  onRefresh,
}: AdminRepairsProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | RepairStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPhotos, setSelectedPhotos] = useState<PhotoDoc[]>([]);
  const [photosLoading, setPhotosLoading] = useState(false);

  // Edit state for selected job
  const [editStatus, setEditStatus] = useState<RepairStatus>('Received');
  const [editQuote, setEditQuote] = useState('');
  const [editQuoteNote, setEditQuoteNote] = useState('');
  const [editQuoteDecision, setEditQuoteDecision] =
    useState<QuoteDecision>('pending');
  const [editExpectedDate, setEditExpectedDate] = useState('');
  const [editInternalNotes, setEditInternalNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // One-tap WhatsApp Ready alert UI state (no external API token required)
  const [showReadyAlert, setShowReadyAlert] = useState(false);
  const [copiedReadyText, setCopiedReadyText] = useState(false);

  // Walk-in modal (supports 1 or multiple jobs in one go)
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [walkInRows, setWalkInRows] = useState<WalkInJobInput[]>([
    emptyWalkInRow(),
  ]);
  const [creatingWalkIns, setCreatingWalkIns] = useState(false);
  const [walkInError, setWalkInError] = useState<string | null>(null);
  const [createdWalkIns, setCreatedWalkIns] = useState<
    { id: string; trackingCode: string }[] | null
  >(null);

  const selectedJob = useMemo(
    () => repairs.find((r) => r.id === selectedId) || null,
    [repairs, selectedId],
  );

  const jobLogs = useMemo(
    () =>
      selectedJob
        ? logs.filter((l) => l.requestId === selectedJob.id)
        : [],
    [logs, selectedJob],
  );

  const selectJob = (job: RepairRequestItem) => {
    setSelectedId(job.id);
    setEditStatus(job.status);
    setEditQuote(
      job.quoteAmountUsd !== null ? String(job.quoteAmountUsd) : '',
    );
    setEditQuoteNote(job.quoteNote || '');
    setEditQuoteDecision(job.quoteDecision || 'pending');
    setEditExpectedDate(job.expectedDate || '');
    setEditInternalNotes(job.internalNotes || '');
    setShowReadyAlert(job.status === 'Ready');
    setCopiedReadyText(false);
    setSaveMessage(null);
    setSaveError(null);
    setSelectedPhotos([]);
    if (job.photoIds.length > 0) {
      setPhotosLoading(true);
      fetchPhotosByIds(job.photoIds)
        .then(setSelectedPhotos)
        .finally(() => setPhotosLoading(false));
    } else {
      setPhotosLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return repairs.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (!q) return true;
      const hay =
        `${r.customerName} ${r.whatsappNumber} ${r.trackingCode} ${r.brand} ${r.deviceType} ${r.modelNumber}`.toLowerCase();
      return hay.includes(q);
    });
  }, [repairs, search, statusFilter]);

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    const parsedQuote =
      editQuote.trim() === '' ? null : Number(editQuote.trim());
    if (parsedQuote !== null && (Number.isNaN(parsedQuote) || parsedQuote < 0)) {
      setSaveError('Quote amount must be a valid non-negative USD number.');
      setSaving(false);
      return;
    }

    const becameReady =
      selectedJob.status !== 'Ready' && editStatus === 'Ready';

    try {
      await updateRepairJobAdmin(selectedJob, {
        status: editStatus,
        quoteAmountUsd: parsedQuote,
        quoteNote: editQuoteNote,
        quoteDecision: editQuoteDecision,
        internalNotes: editInternalNotes,
        expectedDate: editExpectedDate,
      });
      await onRefresh();
      setSaveMessage(
        becameReady
          ? 'Job marked Ready and synced with public tracker. Tap below to notify the customer on WhatsApp.'
          : 'Repair job updated and synced with public tracker.',
      );
      setShowReadyAlert(editStatus === 'Ready');
      setCopiedReadyText(false);
    } catch {
      setSaveError('Failed to save changes. Please verify your admin permissions.');
    } finally {
      setSaving(false);
    }
  };

  const readyMessageDetails = useMemo(() => {
    if (!selectedJob) return null;
    const deviceLabel = [
      selectedJob.brand,
      selectedJob.deviceType,
      selectedJob.modelNumber,
    ]
      .filter(Boolean)
      .join(' ');
    const parsedQuote =
      editQuote.trim() === '' ? null : Number(editQuote.trim());
    const validQuote =
      parsedQuote !== null && !Number.isNaN(parsedQuote) ? parsedQuote : null;
    const text = buildReadyNotificationMessage(
      selectedJob.customerName,
      deviceLabel,
      selectedJob.trackingCode,
      settings.address,
      validQuote,
    );
    const waUrl = buildWhatsAppUrl(selectedJob.whatsappNumber, text);
    return { text, waUrl };
  }, [selectedJob, editQuote, settings.address]);

  const handleCopyReadyMessage = async () => {
    if (!readyMessageDetails) return;
    try {
      await navigator.clipboard.writeText(readyMessageDetails.text);
      setCopiedReadyText(true);
      setTimeout(() => setCopiedReadyText(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleLogManualWa = async (job: RepairRequestItem) => {
    try {
      await logManualWhatsAppOpenAdmin({
        requestId: job.id,
        trackingCode: job.trackingCode,
        recipientNumber: job.whatsappNumber,
        sentByEmail: auth.currentUser?.email || 'admin',
      });
      await onRefresh();
    } catch {
      // Non-blocking log error
    }
  };

  const handleWalkInChange = (
    index: number,
    field: keyof WalkInJobInput,
    value: string,
  ) => {
    setWalkInRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row)),
    );
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWalkInError(null);

    for (let i = 0; i < walkInRows.length; i++) {
      const r = walkInRows[i];
      if (r.customerName.trim().length < 2) {
        setWalkInError(`Job #${i + 1}: Please enter customer name.`);
        return;
      }
      if (r.whatsappNumber.trim().replace(/\D/g, '').length < 6) {
        setWalkInError(`Job #${i + 1}: Please enter a valid WhatsApp/phone number.`);
        return;
      }
      if (r.brand.trim().length < 1) {
        setWalkInError(`Job #${i + 1}: Please enter device brand.`);
        return;
      }
      if (r.problemDescription.trim().length < 5) {
        setWalkInError(`Job #${i + 1}: Please enter a brief problem description.`);
        return;
      }
    }

    setCreatingWalkIns(true);
    try {
      const created = await createWalkInJobsAdmin(walkInRows);
      setCreatedWalkIns(created);
      setWalkInRows([emptyWalkInRow()]);
      await onRefresh();
    } catch {
      setWalkInError('Could not save walk-in job(s). Please try again.');
    } finally {
      setCreatingWalkIns(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="space-y-1">
          <h1 className="font-heading text-[28px] sm:text-[32px] font-semibold">
            Repair jobs
          </h1>
          <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
            Manage incoming requests, walk-ins, quotations, printable job cards,
            and WhatsApp Ready notifications.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreatedWalkIns(null);
            setWalkInError(null);
            setShowWalkIn(true);
          }}
          className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>Add walk-in job(s)</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 no-print">
        <div className="md:col-span-8 relative">
          <Search
            className="w-4 h-4 text-[#5F6673] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, tracking code, brand, or phone"
            className="w-full h-12 pl-11 pr-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[15px]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | RepairStatus)
            }
            aria-label="Filter repair jobs by status"
            className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[15px]"
          >
            <option value="All">All statuses ({repairs.length})</option>
            {REPAIR_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st} ({repairs.filter((r) => r.status === st).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split: List + Detail Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div className="xl:col-span-5 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] overflow-hidden no-print">
          {filtered.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-[15px] font-medium">No matching repair jobs</p>
              <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
                Add a walk-in job or wait for customer web requests.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E8EAEE] dark:divide-[#232830] max-h-[680px] overflow-y-auto">
              {filtered.map((job) => {
                const active = job.id === selectedId;
                return (
                  <li key={job.id}>
                    <button
                      type="button"
                      onClick={() => selectJob(job)}
                      className={`w-full p-5 text-left transition-colors ${
                        active
                          ? 'bg-[#F7F8FA] dark:bg-[#0B0D10]'
                          : 'hover:bg-[#F7F8FA]/60 dark:hover:bg-[#0B0D10]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] truncate">
                            {job.customerName}
                          </p>
                          <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] truncate">
                            {job.brand} {job.deviceType}
                            {job.modelNumber ? ` · ${job.modelNumber}` : ''}
                          </p>
                        </div>
                        <span className="text-[13px] font-medium text-[#0B2D48] dark:text-[#7CC0F5] whitespace-nowrap shrink-0">
                          {job.status}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[12px] text-[#5F6673] dark:text-[#9AA1AD]">
                        <span className="font-mono">{job.trackingCode}</span>
                        <span>
                          {job.serviceMethod}
                          {job.quoteDecision !== 'pending'
                            ? ` · Quote ${job.quoteDecision}`
                            : ''}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Selected Job Workspace + Printable Job Card */}
        <div className="xl:col-span-7">
          {!selectedJob ? (
            <div className="p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-center text-[#5F6673] dark:text-[#9AA1AD] no-print">
              Select a repair job from the list to inspect photos, set a quote,
              print a job card, or notify the customer.
            </div>
          ) : (
            <div className="p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-8">
              {/* Printable Job Card Header (visible on print & screen) */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E8EAEE] dark:border-[#232830]">
                <div className="space-y-1">
                  <div className="hidden print-only mb-3">
                    <div className="flex items-center gap-4">
                      <BrandLogo size="md" />
                      <div>
                        <p className="font-heading font-semibold text-[16px]">
                          Workshop Job Card
                        </p>
                        <p className="text-[12px] text-[#5F6673]">
                          {settings.address} · {settings.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="font-mono text-[14px] text-[#0B2D48] dark:text-[#7CC0F5] font-semibold">
                    {selectedJob.trackingCode}
                  </p>
                  <h2 className="font-heading text-[24px] font-semibold">
                    {selectedJob.customerName}
                  </h2>
                  <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
                    {selectedJob.whatsappNumber} · {selectedJob.country} ·
                    Prefers {selectedJob.preferredContact}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 no-print">
                  <a
                    href={`tel:${formatPhoneForTel(selectedJob.whatsappNumber)}`}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10]"
                  >
                    <Phone className="w-4 h-4" strokeWidth={1.5} />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      selectedJob.whatsappNumber,
                      `Hello ${selectedJob.customerName}, regarding your ${selectedJob.brand} ${selectedJob.deviceType} (${selectedJob.trackingCode}) at Tinafix Electronics & Electricals:`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[14px] font-medium"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10]"
                  >
                    <Printer className="w-4 h-4" strokeWidth={1.5} />
                    <span>Print job card</span>
                  </button>
                </div>
              </div>

              {/* Device & Problem Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[15px]">
                <div>
                  <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                    Device
                  </span>
                  <span className="font-medium">
                    {selectedJob.brand} {selectedJob.deviceType}
                    {selectedJob.modelNumber ? ` (${selectedJob.modelNumber})` : ''}
                  </span>
                </div>
                <div>
                  <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                    Handover method
                  </span>
                  <span className="font-medium">
                    {selectedJob.serviceMethod}
                    {selectedJob.source === 'walk_in' ? ' · Walk-in' : ' · Web'}
                  </span>
                </div>
                {selectedJob.collectionAddress && (
                  <div className="sm:col-span-2">
                    <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                      Address
                    </span>
                    <span className="font-medium">
                      {selectedJob.collectionAddress}
                    </span>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                    Problem description
                  </span>
                  <p className="mt-1 whitespace-pre-line text-[#0F1115] dark:text-[#F4F5F7]">
                    {selectedJob.problemDescription}
                  </p>
                </div>
              </div>

              {/* Attached Customer Photos */}
              {selectedJob.photoIds.length > 0 && (
                <div className="space-y-3 no-print">
                  <h3 className="font-heading text-[16px] font-semibold">
                    Customer photos ({selectedJob.photoIds.length})
                  </h3>
                  {photosLoading ? (
                    <p className="text-[14px] text-[#5F6673]">Loading photos…</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {selectedPhotos.map((p, i) => (
                        <a
                          key={p.id}
                          href={p.dataUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="aspect-[4/3] rounded-[10px] overflow-hidden border border-[#E8EAEE] dark:border-[#232830] block"
                        >
                          <img
                            src={p.dataUrl}
                            alt={`Customer photo ${i + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Edit Status, Quote, Notes */}
              <form
                onSubmit={handleSaveJob}
                className="pt-6 border-t border-[#E8EAEE] dark:border-[#232830] space-y-5 no-print"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="job-status"
                      className="block text-[14px] font-medium"
                    >
                      Repair status
                    </label>
                    <select
                      id="job-status"
                      value={editStatus}
                      onChange={(e) =>
                        setEditStatus(e.target.value as RepairStatus)
                      }
                      className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                    >
                      {REPAIR_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="job-expected"
                      className="block text-[14px] font-medium"
                    >
                      Expected completion date
                    </label>
                    <input
                      id="job-expected"
                      type="date"
                      value={editExpectedDate}
                      onChange={(e) => setEditExpectedDate(e.target.value)}
                      className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="job-quote"
                      className="block text-[14px] font-medium"
                    >
                      Quote amount (USD)
                    </label>
                    <input
                      id="job-quote"
                      type="number"
                      min="0"
                      step="0.01"
                      value={editQuote}
                      onChange={(e) => setEditQuote(e.target.value)}
                      placeholder="Leave blank if not quoted yet"
                      className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="job-quote-decision"
                      className="block text-[14px] font-medium"
                    >
                      Customer quote decision
                    </label>
                    <select
                      id="job-quote-decision"
                      value={editQuoteDecision}
                      onChange={(e) =>
                        setEditQuoteDecision(e.target.value as QuoteDecision)
                      }
                      className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="declined">Declined</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="job-quote-note"
                    className="block text-[14px] font-medium"
                  >
                    Customer-visible quote note (shown on public tracking page)
                  </label>
                  <input
                    id="job-quote-note"
                    type="text"
                    value={editQuoteNote}
                    onChange={(e) => setEditQuoteNote(e.target.value)}
                    placeholder="e.g. Replace power supply MOSFETs and test under load"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="job-internal-notes"
                    className="block text-[14px] font-medium"
                  >
                    Internal workshop notes (private — never shown publicly)
                  </label>
                  <textarea
                    id="job-internal-notes"
                    rows={3}
                    value={editInternalNotes}
                    onChange={(e) => setEditInternalNotes(e.target.value)}
                    placeholder="Bench findings, parts ordered, technician notes…"
                    className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  />
                </div>

                {saveError && (
                  <p role="alert" className="text-[14px] text-[#B91C1C] dark:text-[#F87171]">
                    {saveError}
                  </p>
                )}
                {saveMessage && (
                  <p className="text-[14px] text-[#15803D] dark:text-[#4ADE80]">
                    {saveMessage}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium transition-colors disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving…</span>
                      </>
                    ) : (
                      <span>Save job update</span>
                    )}
                  </button>

                  {editStatus === 'Ready' && readyMessageDetails && (
                    <a
                      href={readyMessageDetails.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleLogManualWa(selectedJob)}
                      className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                      <span>Send Ready alert on WhatsApp</span>
                    </a>
                  )}
                </div>
              </form>

              {/* Direct One-Tap WhatsApp Ready Notification Panel */}
              {(showReadyAlert || editStatus === 'Ready') && readyMessageDetails && (
                <div className="p-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#0B0D10] space-y-4 no-print">
                  <div className="space-y-1">
                    <h3 className="font-heading text-[15px] font-semibold">
                      Ready-for-pickup WhatsApp message
                    </h3>
                    <p className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                      Opens directly in WhatsApp with the message pre-filled for{' '}
                      <span className="font-medium text-[#0F1115] dark:text-[#F4F5F7]">
                        {selectedJob.customerName}
                      </span>{' '}
                      ({selectedJob.whatsappNumber}). Each click is recorded in
                      the log below.
                    </p>
                  </div>

                  <p className="p-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px] leading-[1.6] text-[#0F1115] dark:text-[#F4F5F7] whitespace-pre-wrap">
                    {readyMessageDetails.text}
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={readyMessageDetails.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleLogManualWa(selectedJob)}
                      className="inline-flex items-center gap-2 h-11 px-5 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[14px] font-medium transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                      <span>Open pre-filled WhatsApp message</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyReadyMessage}
                      className="inline-flex items-center gap-2 h-11 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#1F242D] transition-colors"
                    >
                      {copiedReadyText ? (
                        <>
                          <Check className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" strokeWidth={1.5} />
                          <span>Copy text</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Notification Audit Log for this job */}
              {jobLogs.length > 0 && (
                <div className="pt-6 border-t border-[#E8EAEE] dark:border-[#232830] space-y-3 no-print">
                  <h3 className="font-heading text-[16px] font-semibold">
                    Notification log ({jobLogs.length})
                  </h3>
                  <ul className="divide-y divide-[#E8EAEE] dark:divide-[#232830] text-[13px]">
                    {jobLogs.map((log) => (
                      <li
                        key={log.id}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <span>
                          WhatsApp (wa.me) ·{' '}
                          <strong className="text-[#0F1115] dark:text-[#F4F5F7]">
                            {log.status === 'manual_link_opened'
                              ? 'Pre-filled message opened'
                              : log.status}
                          </strong>
                          {log.errorMessage ? ` — ${log.errorMessage}` : ''}
                        </span>
                        <span className="text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
                          {log.createdAt
                            ? new Date(log.createdAt).toLocaleString()
                            : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Walk-in Jobs Modal (Single or Multi-Job Batch) */}
      {showWalkIn && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto no-print">
          <div className="w-full max-w-[820px] max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-[22px] font-semibold">
                  Add walk-in repair job(s)
                </h2>
                <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
                  Log one walk-in job or add several devices at once. Each job
                  gets its own tracking code.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWalkIn(false)}
                aria-label="Close walk-in modal"
                className="w-10 h-10 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createdWalkIns ? (
              <div className="space-y-5">
                <div className="flex items-center gap-2 text-[#15803D] dark:text-[#4ADE80] font-medium">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    Saved {createdWalkIns.length} walk-in{' '}
                    {createdWalkIns.length === 1 ? 'job' : 'jobs'}.
                  </span>
                </div>
                <ul className="divide-y divide-[#E8EAEE] dark:divide-[#232830] rounded-[12px] border border-[#E8EAEE] dark:border-[#232830]">
                  {createdWalkIns.map((c, idx) => (
                    <li
                      key={c.id}
                      className="p-4 flex items-center justify-between gap-4"
                    >
                      <span className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
                        Job #{idx + 1}
                      </span>
                      <span className="font-mono font-semibold text-[15px] select-all">
                        {c.trackingCode}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    setShowWalkIn(false);
                    if (createdWalkIns[0]) setSelectedId(createdWalkIns[0].id);
                  }}
                  className="h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleWalkInSubmit} className="space-y-6">
                {walkInRows.map((row, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#0B0D10] space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-[15px] font-semibold">
                        Job #{idx + 1}
                      </span>
                      {walkInRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setWalkInRows((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          className="inline-flex items-center gap-1 text-[13px] text-[#B91C1C] dark:text-[#F87171]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <input
                        type="text"
                        placeholder="Customer name *"
                        required
                        value={row.customerName}
                        onChange={(e) =>
                          handleWalkInChange(idx, 'customerName', e.target.value)
                        }
                        className="h-11 px-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                      />
                      <input
                        type="tel"
                        placeholder="WhatsApp / phone *"
                        required
                        value={row.whatsappNumber}
                        onChange={(e) =>
                          handleWalkInChange(
                            idx,
                            'whatsappNumber',
                            e.target.value,
                          )
                        }
                        className="h-11 px-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px] tabular-nums"
                      />
                      <select
                        value={row.serviceMethod}
                        onChange={(e) =>
                          handleWalkInChange(idx, 'serviceMethod', e.target.value)
                        }
                        className="h-11 px-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                      >
                        {SERVICE_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <select
                        value={row.deviceType}
                        onChange={(e) =>
                          handleWalkInChange(idx, 'deviceType', e.target.value)
                        }
                        className="h-11 px-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                      >
                        {DEVICE_TYPE_OPTIONS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Brand *"
                        required
                        value={row.brand}
                        onChange={(e) =>
                          handleWalkInChange(idx, 'brand', e.target.value)
                        }
                        className="h-11 px-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                      />
                      <input
                        type="text"
                        placeholder="Model number (optional)"
                        value={row.modelNumber}
                        onChange={(e) =>
                          handleWalkInChange(idx, 'modelNumber', e.target.value)
                        }
                        className="h-11 px-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                      />
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Fault / problem description *"
                      required
                      value={row.problemDescription}
                      onChange={(e) =>
                        handleWalkInChange(
                          idx,
                          'problemDescription',
                          e.target.value,
                        )
                      }
                      className="w-full p-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setWalkInRows((prev) => [...prev, emptyWalkInRow()])
                  }
                  className="inline-flex items-center gap-2 h-11 px-4 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add another job to this batch</span>
                </button>

                {walkInError && (
                  <p role="alert" className="text-[14px] text-[#B91C1C] dark:text-[#F87171]">
                    {walkInError}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-[#E8EAEE] dark:border-[#232830]">
                  <button
                    type="button"
                    onClick={() => setShowWalkIn(false)}
                    className="h-12 px-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] text-[15px] font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingWalkIns}
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium disabled:opacity-60"
                  >
                    {creatingWalkIns ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving…</span>
                      </>
                    ) : (
                      <span>
                        Save {walkInRows.length}{' '}
                        {walkInRows.length === 1 ? 'job' : 'jobs'}
                      </span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
