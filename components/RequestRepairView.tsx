'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { DEVICE_TYPE_OPTIONS } from '@/lib/defaults';
import { SERVICE_METHODS, type PreferredContact, type ServiceMethod } from '@/lib/types';
import { PhotoUploader, type UploadedPhotoItem } from './PhotoUploader';
import { useBusinessSettings } from './AppProviders';
import { buildTrackingShareMessage, buildWhatsAppUrl } from '@/lib/whatsapp';

function mapServiceQueryToDeviceType(serviceQuery: string | null): string {
  if (!serviceQuery) return 'TV';
  const lower = serviceQuery.toLowerCase();
  if (lower.includes('tv')) return 'TV';
  if (lower.includes('radio') || lower.includes('stereo')) return 'Radio / Stereo';
  if (lower.includes('amplifier')) return 'Amplifier';
  if (lower.includes('inverter')) return 'Inverter';
  if (lower.includes('air conditioner') || lower.includes('ac')) return 'Air Conditioner';
  if (lower.includes('appliance')) return 'Home Appliance';
  if (lower.includes('solar')) return 'Solar System';
  return 'Other Electronics';
}

export function RequestRepairView() {
  const searchParams = useSearchParams();
  const { settings } = useBusinessSettings();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerName, setCustomerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('+263');
  const [country, setCountry] = useState('Zimbabwe');
  const [preferredContact, setPreferredContact] =
    useState<PreferredContact>('WhatsApp');

  const [deviceType, setDeviceType] = useState(() =>
    mapServiceQueryToDeviceType(searchParams.get('service')),
  );
  const [brand, setBrand] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [problemDescription, setProblemDescription] = useState('');

  const [serviceMethod, setServiceMethod] = useState<ServiceMethod>(() => {
    const mth = searchParams.get('method');
    if (mth && SERVICE_METHODS.includes(mth as ServiceMethod)) {
      return mth as ServiceMethod;
    }
    return 'Drop-off';
  });
  const [collectionAddress, setCollectionAddress] = useState('');
  const [photos, setPhotos] = useState<UploadedPhotoItem[]>([]);
  const [honeypot, setHoneypot] = useState('');

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const validateStep1 = (): boolean => {
    if (customerName.trim().length < 2) {
      setFieldError('Please enter your full name.');
      return false;
    }
    if (whatsappNumber.trim().replace(/\D/g, '').length < 7) {
      setFieldError(
        'Please enter a valid WhatsApp or phone number including country code (e.g. +263779506561).',
      );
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
    if (!deviceType.trim()) {
      setFieldError('Please choose a device type.');
      return false;
    }
    if (brand.trim().length < 1) {
      setFieldError('Please enter the brand (or "Unknown").');
      return false;
    }
    if (problemDescription.trim().length < 5) {
      setFieldError('Please describe the problem briefly so we can prepare.');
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

    if (
      (serviceMethod === 'Free collection' ||
        serviceMethod === 'Home service') &&
      collectionAddress.trim().length < 3
    ) {
      setFieldError(
        'Please enter your street or suburb address for collection or home service.',
      );
      return;
    }

    setFieldError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/repairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          whatsappNumber: whatsappNumber.trim(),
          country: country.trim(),
          deviceType,
          brand: brand.trim(),
          modelNumber: modelNumber.trim(),
          problemDescription: problemDescription.trim(),
          preferredContact,
          serviceMethod,
          collectionAddress: collectionAddress.trim(),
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
        setFieldError(
          json.error || 'Could not submit your request. Please try again.',
        );
        return;
      }

      setSubmittedCode(json.trackingCode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFieldError(
        'Network error while submitting. Please check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyTrackingCode = async () => {
    if (!submittedCode) return;
    try {
      await navigator.clipboard.writeText(submittedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  if (submittedCode) {
    const deviceLabel = [brand, deviceType, modelNumber]
      .filter(Boolean)
      .join(' ');
    const waShareHref = buildWhatsAppUrl(
      settings.whatsapp,
      buildTrackingShareMessage(submittedCode, deviceLabel),
    );

    return (
      <section className="py-16 md:py-24">
        <div className="max-w-[720px] mx-auto px-5 sm:px-8">
          <div className="p-8 sm:p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-8">
            <div className="space-y-3">
              <CheckCircle2
                className="w-10 h-10 text-[#15803D] dark:text-[#4ADE80]"
                strokeWidth={1.5}
              />
              <h1 className="font-heading text-[28px] sm:text-[36px] leading-[1.15] text-[#0F1115] dark:text-[#F4F5F7]">
                Repair request received
              </h1>
              <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
                Save your private tracking code below. You can check progress
                and approve or decline your free quotation anytime using this
                code.
              </p>
            </div>

            <div className="p-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#0B0D10] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
                  Tracking code
                </p>
                <p className="font-mono text-[22px] sm:text-[24px] font-bold tracking-wider text-[#0F1115] dark:text-[#F4F5F7] mt-1 select-all">
                  {submittedCode}
                </p>
              </div>
              <button
                type="button"
                onClick={copyTrackingCode}
                className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[15px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#15803D]" strokeWidth={1.75} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" strokeWidth={1.5} />
                    <span>Copy code</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={waShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
                <span>Send code on WhatsApp</span>
              </a>
              <Link
                href={`/track?code=${encodeURIComponent(submittedCode)}`}
                className="flex-1 inline-flex items-center justify-center h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                Track this repair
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
            Request a repair
          </h1>
          <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
            Free assessment and quotation on every job. Takes under two minutes.
          </p>
        </div>

        {/* Step Indicator */}
        <ol className="grid grid-cols-3 gap-4 border-b border-[#E8EAEE] dark:border-[#232830] pb-6">
          {[
            { num: 1 as const, label: 'Your details' },
            { num: 2 as const, label: 'Device & issue' },
            { num: 3 as const, label: 'Handover & photos' },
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
          {/* Honeypot field — hidden from humans */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="repair-website">Website</label>
            <input
              id="repair-website"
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
                  htmlFor="customer-name"
                  className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                >
                  Full name
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Tendai Moyo"
                  className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="whatsapp-number"
                    className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                  >
                    WhatsApp number
                  </label>
                  <input
                    id="whatsapp-number"
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+263779506561"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px] tabular-nums"
                  />
                  <p className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                    Any country code accepted (default +263).
                  </p>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="customer-country"
                    className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                  >
                    Country
                  </label>
                  <input
                    id="customer-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Zimbabwe"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                  />
                </div>
              </div>

              <fieldset className="space-y-3">
                <legend className="text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]">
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
                          : 'border-[#E8EAEE] dark:border-[#232830] text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7]'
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
                    htmlFor="device-type"
                    className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                  >
                    Device type
                  </label>
                  <select
                    id="device-type"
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
                    htmlFor="device-brand"
                    className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                  >
                    Brand
                  </label>
                  <input
                    id="device-brand"
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Samsung, Sony, Must, LG"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="device-model"
                  className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                >
                  Model number{' '}
                  <span className="font-normal text-[#5F6673] dark:text-[#9AA1AD]">
                    (optional — if you know it)
                  </span>
                </label>
                <input
                  id="device-model"
                  type="text"
                  value={modelNumber}
                  onChange={(e) => setModelNumber(e.target.value)}
                  placeholder="e.g. UA55AU7000 or PV18-5048"
                  className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="problem-description"
                  className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                >
                  What is wrong with it?
                </label>
                <textarea
                  id="problem-description"
                  rows={4}
                  required
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="Describe the symptoms, error codes, or when the fault started."
                  className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px] leading-[1.6]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8">
              <fieldset className="space-y-3">
                <legend className="text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]">
                  How would you like to hand over the item?
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SERVICE_METHODS.map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setServiceMethod(method)}
                      className={`p-4 text-left rounded-[12px] border transition-colors ${
                        serviceMethod === method
                          ? 'border-[#0B2D48] dark:border-[#7CC0F5] bg-[#F7F8FA] dark:bg-[#0B0D10]'
                          : 'border-[#E8EAEE] dark:border-[#232830] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10]'
                      }`}
                    >
                      <span
                        className={`block text-[15px] font-medium ${
                          serviceMethod === method
                            ? 'text-[#0B2D48] dark:text-[#7CC0F5]'
                            : 'text-[#0F1115] dark:text-[#F4F5F7]'
                        }`}
                      >
                        {method}
                      </span>
                      <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD] mt-1">
                        {method === 'Drop-off' &&
                          'Bring to S Garage near Bakers Inn, Masvingo.'}
                        {method === 'Free collection' &&
                          'We collect from your address at no charge.'}
                        {method === 'Home service' &&
                          'Our technician visits your home or site.'}
                        {method === 'Shipping from abroad' &&
                          'Courier or send from outside Masvingo / Zimbabwe.'}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              {(serviceMethod === 'Free collection' ||
                serviceMethod === 'Home service') && (
                <div className="space-y-2">
                  <label
                    htmlFor="collection-address"
                    className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]"
                  >
                    {serviceMethod === 'Home service'
                      ? 'Home service address'
                      : 'Collection address'}
                  </label>
                  <input
                    id="collection-address"
                    type="text"
                    required
                    value={collectionAddress}
                    onChange={(e) => setCollectionAddress(e.target.value)}
                    placeholder="House number, street, and suburb in Masvingo"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[16px]"
                  />
                </div>
              )}

              <PhotoUploader
                photos={photos}
                onChange={setPhotos}
                maxPhotos={4}
                label="Photos of the device or fault (optional)"
                helperText="Attach up to 4 photos (model sticker, damage, or error light). Compressed automatically under 200 KB each."
              />

              <div className="p-4 rounded-[12px] bg-[#F7F8FA] dark:bg-[#0B0D10] border border-[#E8EAEE] dark:border-[#232830] flex items-start gap-3">
                <ShieldCheck
                  className="w-5 h-5 text-[#0B2D48] dark:text-[#7CC0F5] shrink-0 mt-0.5"
                  strokeWidth={1.5}
                />
                <p className="text-[14px] leading-[1.6] text-[#5F6673] dark:text-[#9AA1AD]">
                  Privacy notice: Your name, phone number, photos, and address
                  are visible only to Tinafix staff to handle your repair. Your
                  public tracking page never displays personal contact details.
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

          {/* Navigation Buttons */}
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
                  <span>Submit repair request</span>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
