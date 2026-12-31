'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Check,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Search,
  XCircle,
} from 'lucide-react';
import { fetchTrackingRecord } from '@/lib/firestore-client';
import { REPAIR_STATUSES, type TrackingRecord } from '@/lib/types';
import { useBusinessSettings } from './AppProviders';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function TrackRepairView() {
  const searchParams = useSearchParams();
  const { settings } = useBusinessSettings();

  const initialCode = (searchParams.get('code') || '').trim().toUpperCase();

  const [codeInput, setCodeInput] = useState(initialCode);
  const [record, setRecord] = useState<TrackingRecord | null>(null);
  const [searched, setSearched] = useState(Boolean(initialCode));
  const [loading, setLoading] = useState(Boolean(initialCode));
  const [error, setError] = useState<string | null>(null);

  const [deciding, setDeciding] = useState<'approved' | 'declined' | null>(null);
  const [decisionFeedback, setDecisionFeedback] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');

  const lookup = useCallback(async (raw: string) => {
    const cleaned = raw.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter your tracking code.');
      return;
    }
    setError(null);
    setDecisionFeedback(null);
    setLoading(true);
    setSearched(true);
    try {
      const data = await fetchTrackingRecord(cleaned);
      setRecord(data);
    } catch {
      setRecord(null);
      setError('Could not look up that tracking code right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialCode) return;
    let active = true;
    fetchTrackingRecord(initialCode)
      .then((data) => {
        if (active) {
          setRecord(data);
          setError(null);
        }
      })
      .catch(() => {
        if (active) {
          setRecord(null);
          setError('Could not look up that tracking code right now. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialCode]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(codeInput);
  };

  const handleQuoteDecision = async (decision: 'approved' | 'declined') => {
    if (!record) return;
    setDeciding(decision);
    setError(null);
    setDecisionFeedback(null);

    try {
      const res = await fetch('/api/track/quote-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackingCode: record.trackingCode,
          decision,
          website: honeypot,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not update your quote decision.');
        return;
      }

      setRecord((prev) =>
        prev
          ? {
              ...prev,
              status: json.status,
              quoteDecision: json.quoteDecision,
            }
          : prev,
      );
      setDecisionFeedback(
        decision === 'approved'
          ? 'Quote approved. Our workshop will proceed with your repair.'
          : 'Quote declined. No repair work will proceed — message us on WhatsApp to arrange return or collection.',
      );
    } catch {
      setError('Network error sending your decision. Please try again.');
    } finally {
      setDeciding(null);
    }
  };

  const activeStageIndex = record
    ? REPAIR_STATUSES.indexOf(record.status)
    : -1;

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-[820px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="space-y-3">
          <h1 className="font-heading text-[36px] md:text-[44px] leading-[1.12] tracking-[-0.025em] text-[#0F1115] dark:text-[#F4F5F7]">
            Track your repair
          </h1>
          <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
            Enter the private tracking code you received after submitting your
            request or dropping off your device. No personal details are shown
            here.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="p-6 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] flex flex-col sm:flex-row gap-4"
        >
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>
          <label htmlFor="tracking-code-input" className="sr-only">
            Tracking code
          </label>
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#5F6673] dark:text-[#9AA1AD] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              id="tracking-code-input"
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Enter tracking code (e.g. TFX-…)"
              className="w-full h-12 pl-11 pr-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] font-mono text-[15px] tracking-wider uppercase"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
                <span>Checking…</span>
              </>
            ) : (
              <span>Check status</span>
            )}
          </button>
        </form>

        {error && (
          <p
            role="alert"
            className="text-[15px] font-medium text-[#B91C1C] dark:text-[#F87171]"
          >
            {error}
          </p>
        )}

        {searched && !loading && !record && !error && (
          <div className="p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-4">
            <h2 className="font-heading text-[22px] font-semibold">
              No repair found for that code
            </h2>
            <p className="text-[16px] text-[#5F6673] dark:text-[#9AA1AD]">
              Double-check that you entered all characters of your tracking code
              (starting with <span className="font-mono">TFX-</span>), or
              message us on WhatsApp and we will look up your job.
            </p>
          </div>
        )}

        {record && (
          <div className="p-6 sm:p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-10">
            {/* Summary header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-[#E8EAEE] dark:border-[#232830]">
              <div className="space-y-2">
                <p className="font-mono text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
                  {record.trackingCode}
                </p>
                <h2 className="font-heading text-[26px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                  {record.brand} {record.deviceType}
                  {record.modelNumber ? ` · ${record.modelNumber}` : ''}
                </h2>
                <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
                  Handover: {record.serviceMethod}
                  {record.expectedDate
                    ? ` · Expected completion: ${record.expectedDate}`
                    : ''}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                  Current stage
                </p>
                <p className="font-heading text-[20px] font-semibold text-[#0B2D48] dark:text-[#7CC0F5] mt-0.5">
                  {record.status}
                </p>
              </div>
            </div>

            {/* Quote Box when Quoted or Quote set */}
            {record.quoteAmountUsd !== null && (
              <div className="p-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#0B0D10] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <h3 className="font-heading text-[18px] font-semibold">
                    Repair quotation
                  </h3>
                  <span className="font-heading text-[26px] font-semibold tabular-nums text-[#0F1115] dark:text-[#F4F5F7]">
                    ${record.quoteAmountUsd.toLocaleString('en-US')} USD
                  </span>
                </div>
                {record.quoteNote && (
                  <p className="text-[15px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
                    {record.quoteNote}
                  </p>
                )}

                {record.status === 'Quoted' &&
                  record.quoteDecision === 'pending' && (
                    <div className="pt-2 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        disabled={deciding !== null}
                        onClick={() => handleQuoteDecision('approved')}
                        className="flex-1 inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors disabled:opacity-60"
                      >
                        {deciding === 'approved' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                        )}
                        <span>Approve quote</span>
                      </button>
                      <button
                        type="button"
                        disabled={deciding !== null}
                        onClick={() => handleQuoteDecision('declined')}
                        className="flex-1 inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7] text-[15px] font-medium whitespace-nowrap transition-colors disabled:opacity-60"
                      >
                        {deciding === 'declined' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <XCircle className="w-4 h-4" strokeWidth={1.5} />
                        )}
                        <span>Decline quote</span>
                      </button>
                    </div>
                  )}

                {record.quoteDecision === 'approved' && (
                  <p className="text-[14px] font-medium text-[#15803D] dark:text-[#4ADE80]">
                    Quote approved by customer.
                  </p>
                )}
                {record.quoteDecision === 'declined' && (
                  <p className="text-[14px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                    Quote declined by customer. No repair work will be billed.
                  </p>
                )}
                {decisionFeedback && (
                  <p className="text-[14px] text-[#0F1115] dark:text-[#F4F5F7]">
                    {decisionFeedback}
                  </p>
                )}
              </div>
            )}

            {/* 7-Stage Vertical Timeline */}
            <div className="space-y-4">
              <h3 className="font-heading text-[18px] font-semibold">
                Repair timeline
              </h3>
              <ol className="space-y-0">
                {REPAIR_STATUSES.map((stage, idx) => {
                  const isCompleted = idx < activeStageIndex;
                  const isCurrent = idx === activeStageIndex;
                  const isLast = idx === REPAIR_STATUSES.length - 1;
                  return (
                    <li key={stage} className="relative flex items-start gap-4 pb-6 last:pb-0">
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className={`absolute left-[13px] top-7 bottom-0 w-[1px] ${
                            isCompleted
                              ? 'bg-[#0B2D48] dark:bg-[#7CC0F5]'
                              : 'bg-[#E8EAEE] dark:bg-[#232830]'
                          }`}
                        />
                      )}
                      <span
                        className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          isCompleted
                            ? 'bg-[#0B2D48] dark:bg-[#1B5583] border-[#0B2D48] dark:border-[#1B5583] text-white'
                            : isCurrent
                              ? 'bg-[#FFFFFF] dark:bg-[#0B0D10] border-2 border-[#0B2D48] dark:border-[#7CC0F5] text-[#0B2D48] dark:text-[#7CC0F5]'
                              : 'bg-[#FFFFFF] dark:bg-[#0B0D10] border-[#E8EAEE] dark:border-[#232830] text-[#5F6673] dark:text-[#9AA1AD]'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                        ) : (
                          <span className="text-[11px] font-semibold tabular-nums">
                            {idx + 1}
                          </span>
                        )}
                      </span>
                      <div className="pt-0.5">
                        <p
                          className={`text-[16px] font-medium ${
                            isCurrent
                              ? 'text-[#0B2D48] dark:text-[#7CC0F5]'
                              : isCompleted
                                ? 'text-[#0F1115] dark:text-[#F4F5F7]'
                                : 'text-[#5F6673] dark:text-[#9AA1AD]'
                          }`}
                        >
                          {stage}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="pt-6 border-t border-[#E8EAEE] dark:border-[#232830] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
                Have a question about this repair?
              </p>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  `Hello Tinafix Electronics & Electricals, I am checking on my repair with tracking code ${record.trackingCode}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
                <span>Ask on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
