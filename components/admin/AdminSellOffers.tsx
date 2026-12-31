'use client';

import React, { useMemo, useState } from 'react';
import { Loader2, MessageCircle, Phone } from 'lucide-react';
import {
  fetchPhotosByIds,
  updateSellOfferAdmin,
} from '@/lib/firestore-client';
import type { PhotoDoc, SellOfferItem, SellOfferStatus } from '@/lib/types';
import { buildWhatsAppUrl, formatPhoneForTel } from '@/lib/whatsapp';

interface AdminSellOffersProps {
  offers: SellOfferItem[];
  onRefresh: () => Promise<void>;
}

const OFFER_STATUSES: SellOfferStatus[] = [
  'New',
  'Reviewed',
  'Accepted',
  'Declined',
];

export function AdminSellOffers({ offers, onRefresh }: AdminSellOffersProps) {
  const [filter, setFilter] = useState<'All' | SellOfferStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoDoc[]>([]);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<SellOfferStatus>('New');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const selected = useMemo(
    () => offers.find((o) => o.id === selectedId) || null,
    [offers, selectedId],
  );

  const selectOffer = (offer: SellOfferItem) => {
    setSelectedId(offer.id);
    setNotes(offer.adminNotes || '');
    setStatus(offer.status);
    setMessage(null);
    setPhotos([]);
    if (offer.photoIds.length > 0) {
      fetchPhotosByIds(offer.photoIds).then(setPhotos);
    }
  };

  const filtered = useMemo(
    () =>
      filter === 'All' ? offers : offers.filter((o) => o.status === filter),
    [offers, filter],
  );

  const handleSave = async (nextStatus?: SellOfferStatus) => {
    if (!selected) return;
    const targetStatus = nextStatus || status;
    setSaving(true);
    setMessage(null);
    try {
      await updateSellOfferAdmin(selected.id, targetStatus, notes);
      setStatus(targetStatus);
      await onRefresh();
      setMessage(`Offer marked as ${targetStatus}.`);
    } catch {
      setMessage('Could not update offer. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-[28px] sm:text-[32px] font-semibold">
            Sell offers
          </h1>
          <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
            Review customer devices offered for sale, reply directly, and accept
            or decline.
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as 'All' | SellOfferStatus)}
          aria-label="Filter sell offers"
          className="h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[15px]"
        >
          <option value="All">All offers ({offers.length})</option>
          {OFFER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st} ({offers.filter((o) => o.status === st).length})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div className="xl:col-span-5 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-[#5F6673] dark:text-[#9AA1AD]">
              No sell offers in this category yet.
            </div>
          ) : (
            <ul className="divide-y divide-[#E8EAEE] dark:divide-[#232830] max-h-[640px] overflow-y-auto">
              {filtered.map((offer) => (
                <li key={offer.id}>
                  <button
                    type="button"
                    onClick={() => selectOffer(offer)}
                    className={`w-full p-5 text-left transition-colors ${
                      offer.id === selectedId
                        ? 'bg-[#F7F8FA] dark:bg-[#0B0D10]'
                        : 'hover:bg-[#F7F8FA]/60 dark:hover:bg-[#0B0D10]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold truncate">
                          {offer.brand} {offer.modelName}
                        </p>
                        <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] truncate">
                          {offer.customerName} · {offer.condition}
                        </p>
                      </div>
                      <span className="font-heading text-[15px] font-semibold tabular-nums shrink-0">
                        ${offer.askingPriceUsd}
                      </span>
                    </div>
                    <p className="mt-2 text-[12px] text-[#5F6673] dark:text-[#9AA1AD]">
                      {offer.status} · {offer.deviceType}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="xl:col-span-7">
          {!selected ? (
            <div className="p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-center text-[#5F6673] dark:text-[#9AA1AD]">
              Select a sell offer to inspect photos and respond.
            </div>
          ) : (
            <div className="p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E8EAEE] dark:border-[#232830]">
                <div>
                  <h2 className="font-heading text-[24px] font-semibold">
                    {selected.brand} {selected.modelName}
                  </h2>
                  <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
                    Asking ${selected.askingPriceUsd.toLocaleString('en-US')} USD
                    · {selected.condition}
                  </p>
                  <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] mt-1">
                    {selected.customerName} · {selected.whatsappNumber} ·{' '}
                    {selected.country}
                  </p>
                </div>

                <div className="flex gap-2">
                  <a
                    href={`tel:${formatPhoneForTel(selected.whatsappNumber)}`}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] font-medium"
                  >
                    <Phone className="w-4 h-4" strokeWidth={1.5} />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      selected.whatsappNumber,
                      `Hello ${selected.customerName}, thank you for offering your ${selected.brand} ${selected.modelName} to Tinafix Electronics & Electricals.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[14px] font-medium"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                    <span>Reply</span>
                  </a>
                </div>
              </div>

              <div className="space-y-3 text-[15px]">
                <div>
                  <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                    Collection address
                  </span>
                  <p className="font-medium">{selected.collectionAddress}</p>
                </div>
                <div>
                  <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                    Description
                  </span>
                  <p className="whitespace-pre-line">{selected.description}</p>
                </div>
              </div>

              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {photos.map((p, idx) => (
                    <a
                      key={p.id}
                      href={p.dataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-[4/3] rounded-[10px] overflow-hidden border border-[#E8EAEE] dark:border-[#232830] block"
                    >
                      <img
                        src={p.dataUrl}
                        alt={`Offer photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              )}

              <div className="pt-5 border-t border-[#E8EAEE] dark:border-[#232830] space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="offer-notes"
                    className="block text-[14px] font-medium"
                  >
                    Internal notes
                  </label>
                  <textarea
                    id="offer-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Valuation notes, counter-offer, or collection time…"
                    className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  />
                </div>

                {message && (
                  <p className="text-[14px] text-[#15803D] dark:text-[#4ADE80]">
                    {message}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('Accepted')}
                    className="inline-flex items-center gap-2 h-12 px-5 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Mark Accepted</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('Declined')}
                    className="h-12 px-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] text-[15px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10]"
                  >
                    Mark Declined
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('Reviewed')}
                    className="h-12 px-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] text-[15px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10]"
                  >
                    Save as Reviewed
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
