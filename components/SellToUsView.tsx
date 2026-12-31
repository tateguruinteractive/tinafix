'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { DEVICE_TYPE_OPTIONS, PRODUCT_CONDITIONS } from '@/lib/defaults';
import type { PreferredContact } from '@/lib/types';
import { PhotoUploader, type UploadedPhotoItem } from './PhotoUploader';
import { useBusinessSettings } from './AppProviders';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function SellToUsView() {
  const { settings } = useBusinessSettings();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerName, setCustomerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('+263');
  const [country, setCountry] = useState('Zimbabwe');
  const [preferredContact, setPreferredContact] =
    useState<PreferredContact>('WhatsApp');

  const [deviceType, setDeviceType] = useState('TV');
  const [brand, setBrand] = useState('');
  const [modelName, setModelName] = useState('');
  const [condition, setCondition] = useState('Good — Inspected');
  const [askingPriceUsd, setAskingPriceUsd] = useState('');
  const [description, setDescription] = useState('');

  const [collectionAddress, setCollectionAddress] = useState('');
  const [photos, setPhotos] = useState<UploadedPhotoItem[]>([]);
  const [honeypot, setHoneypot] = useState('');

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validateStep1 = (): boolean => {
    if (customerName.trim().length < 2) {
      setFieldError('Please enter your full name.');
      return false;
    }
    if (whatsappNumber.trim().replace(/\D/g, '').length < 7) {
      setFieldError('Please enter a valid WhatsApp or phone number.');
      return false;
    }
    if (country.trim().length < 2) {
      setFieldError('Please enter your country.');
      return false;
    }
    setFieldError(null);
    return true;
  };

  const validateStep2 = (): boolean => {
    if (brand.trim().length < 1 || modelName.trim().length < 1) {
      setFieldError('Please enter both the brand and model name.');
      return false;
    }
    const priceNum = Number(askingPriceUsd);
    if (askingPriceUsd.trim() === '' || Number.isNaN(priceNum) || priceNum < 0) {
      setFieldError('Please enter a valid asking price in USD.');
      return false;
    }
    if (description.trim().length < 5) {
      setFieldError(
        'Please share a brief description of the item, including any faults or accessories.',
      );
      return false;
    }
    setFieldError(null);
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (step === 2 && validateStep2()) {
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1() || !validateStep2()) return;
    if (collectionAddress.trim().length < 3) {
      setFieldError('Please enter your collection address in Masvingo (or drop-off preference).');
      return;
    }

    setFieldError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/sell-offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          whatsappNumber: whatsappNumber.trim(),
          country: country.trim(),
          deviceType,
          brand: brand.trim(),
          modelName: modelName.trim(),
          condition,
          askingPriceUsd: Number(askingPriceUsd),
          description: description.trim(),
          collectionAddress: collectionAddress.trim(),
          preferredContact,
          photos: photos.map(({ dataUrl, mimeType, sizeBytes }) => ({
            dataUrl,
            mimeType,
            sizeBytes,
          })),
          website: honeypot,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setFieldError(json.error || 'Could not submit your offer right now.');
        return;
      }

      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFieldError('Network error while submitting. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waHref = buildWhatsAppUrl(
      settings.whatsapp,
      `Hello Tinafix Electronics & Electricals, I just submitted an offer to sell my ${brand} ${modelName} (${askingPriceUsd} USD).`,
    );

    return (
      <section className="py-16 md:py-24">
        <div className="max-w-[720px] mx-auto px-5 sm:px-8">
          <div className="p-8 sm:p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6">
            <CheckCircle2
              className="w-10 h-10 text-[#15803D] dark:text-[#4ADE80]"
              strokeWidth={1.5}
            />
            <h1 className="font-heading text-[28px] sm:text-[36px] leading-[1.15]">
              Offer submitted
            </h1>
            <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
              Thank you, {customerName}. We will review your {brand} {modelName}{' '}
              listing and get back to you via {preferredContact}. Remember,
              collection across Masvingo is free.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
                <span>Follow up on WhatsApp</span>
              </a>
              <Link
                href="/"
                className="flex-1 inline-flex items-center justify-center h-12 px-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] text-[15px] font-medium whitespace-nowrap hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] transition-colors"
              >
                Return home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-[760px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="space-y-3">
          <h1 className="font-heading text-[36px] md:text-[44px] leading-[1.12] tracking-[-0.025em] text-[#0F1115] dark:text-[#F4F5F7]">
            Sell a device to us
          </h1>
          <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
            We buy working and repairable electronics, audio gear, TVs, and
            solar equipment in Masvingo — with free collection once agreed.
          </p>
        </div>

        <ol className="grid grid-cols-3 gap-4 border-b border-[#E8EAEE] dark:border-[#232830] pb-6">
          {[
            { num: 1 as const, label: 'Your details' },
            { num: 2 as const, label: 'Device & price' },
            { num: 3 as const, label: 'Photos & address' },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <li key={s.num} className="space-y-1">
                <span
                  className={`block text-[13px] font-semibold tabular-nums ${
                    active || done
                      ? 'text-[#0B2D48] dark:text-[#7CC0F5]'
                      : 'text-[#5F6673] dark:text-[#9AA1AD]'
                  }`}
                >
                  Step 0{s.num}
                </span>
                <span
                  className={`block text-[15px] font-medium ${
                    active
                      ? 'text-[#0F1115] dark:text-[#F4F5F7]'
                      : 'text-[#5F6673] dark:text-[#9AA1AD]'
                  }`}
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-6 sm:p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-8"
        >
          <div className="hidden" aria-hidden="true">
            <label htmlFor="sell-website">Website</label>
            <input
              id="sell-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label
                  htmlFor="sell-name"
                  className="block text-[15px] font-medium"
                >
                  Full name
                </label>
                <input
                  id="sell-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Tatenda Ncube"
                  className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="sell-whatsapp"
                    className="block text-[15px] font-medium"
                  >
                    WhatsApp number
                  </label>
                  <input
                    id="sell-whatsapp"
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px] tabular-nums"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="sell-country"
                    className="block text-[15px] font-medium"
                  >
                    Country
                  </label>
                  <input
                    id="sell-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                  />
                </div>
              </div>

              <fieldset className="space-y-3">
                <legend className="text-[15px] font-medium">
                  Preferred contact method
                </legend>
                <div className="grid grid-cols-2 gap-4">
                  {(['WhatsApp', 'Call'] as PreferredContact[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPreferredContact(opt)}
                      className={`h-12 px-4 rounded-[12px] border text-[15px] font-medium transition-colors ${
                        preferredContact === opt
                          ? 'border-[#0B2D48] dark:border-[#7CC0F5] bg-[#F7F8FA] dark:bg-[#0B0D10] text-[#0B2D48] dark:text-[#7CC0F5]'
                          : 'border-[#E8EAEE] dark:border-[#232830] text-[#5F6673] dark:text-[#9AA1AD]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="sell-device-type"
                    className="block text-[15px] font-medium"
                  >
                    Device type
                  </label>
                  <select
                    id="sell-device-type"
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value)}
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                  >
                    {DEVICE_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="sell-brand"
                    className="block text-[15px] font-medium"
                  >
                    Brand
                  </label>
                  <input
                    id="sell-brand"
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Sony, Hisense, Growatt"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="sell-model"
                    className="block text-[15px] font-medium"
                  >
                    Model name
                  </label>
                  <input
                    id="sell-model"
                    type="text"
                    required
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    placeholder="e.g. 50-inch Smart TV or 5kVA Inverter"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="sell-price"
                    className="block text-[15px] font-medium"
                  >
                    Asking price (USD)
                  </label>
                  <input
                    id="sell-price"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={askingPriceUsd}
                    onChange={(e) => setAskingPriceUsd(e.target.value)}
                    placeholder="e.g. 250"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px] tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="sell-condition"
                  className="block text-[15px] font-medium"
                >
                  Condition
                </label>
                <select
                  id="sell-condition"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                >
                  {[...PRODUCT_CONDITIONS, 'Faulty / For Parts'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="sell-description"
                  className="block text-[15px] font-medium"
                >
                  Description
                </label>
                <textarea
                  id="sell-description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share age, working condition, included accessories or remotes, and any known issues."
                  className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px] leading-[1.6]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8">
              <div className="space-y-2">
                <label
                  htmlFor="sell-address"
                  className="block text-[15px] font-medium"
                >
                  Collection address
                </label>
                <input
                  id="sell-address"
                  type="text"
                  required
                  value={collectionAddress}
                  onChange={(e) => setCollectionAddress(e.target.value)}
                  placeholder="Street address and suburb for free collection (or write Drop-off)"
                  className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                />
              </div>

              <PhotoUploader
                photos={photos}
                onChange={setPhotos}
                maxPhotos={4}
                label="Photos of the device"
                helperText="Attach up to 4 clear photos showing front, back, and model label. Compressed under 200 KB each."
              />

              <div className="p-4 rounded-[12px] bg-[#F7F8FA] dark:bg-[#0B0D10] border border-[#E8EAEE] dark:border-[#232830] flex items-start gap-3">
                <ShieldCheck
                  className="w-5 h-5 text-[#0B2D48] dark:text-[#7CC0F5] shrink-0 mt-0.5"
                  strokeWidth={1.5}
                />
                <p className="text-[14px] leading-[1.6] text-[#5F6673] dark:text-[#9AA1AD]">
                  Privacy notice: Your contact details, photos, and collection
                  address are kept strictly private and used only by Tinafix
                  staff to evaluate and arrange your sale.
                </p>
              </div>
            </div>
          )}

          {fieldError && (
            <p
              role="alert"
              className="text-[15px] font-medium text-[#B91C1C] dark:text-[#F87171]"
            >
              {fieldError}
            </p>
          )}

          <div className="pt-4 border-t border-[#E8EAEE] dark:border-[#232830] flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setFieldError(null);
                  setStep((s) => (s === 3 ? 2 : 1));
                }}
                className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] text-[15px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back</span>
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
                    <span>Submitting…</span>
                  </>
                ) : (
                  <span>Submit offer</span>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
