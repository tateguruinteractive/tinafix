'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { useBusinessSettings } from './AppProviders';
import { buildWhatsAppUrl, formatPhoneForTel } from '@/lib/whatsapp';

export function ContactView() {
  const { settings } = useBusinessSettings();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <section className="py-16 md:py-24 bg-[#FFFFFF] dark:bg-[#0B0D10]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-14">
          <div className="max-w-2xl space-y-4">
            <h1 className="font-heading text-[36px] md:text-[48px] leading-[1.1] tracking-[-0.025em] text-[#0F1115] dark:text-[#F4F5F7]">
              Contact &amp; location
            </h1>
            <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
              Reach us directly by phone or WhatsApp, or visit the workshop in
              Masvingo for a free assessment.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Direct Channels */}
            <div className="lg:col-span-6 p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6">
              <h2 className="font-heading text-[22px] font-semibold">
                Speak with us directly
              </h2>
              <p className="text-[16px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
                Fastest response is on WhatsApp. Share a photo of your device or
                ask about collection, home service, or devices in stock.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp,
                    'Hello Tinafix Electronics & Electricals, I have an enquiry.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${formatPhoneForTel(settings.phone)}`}
                  className="flex-1 inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7] text-[15px] font-medium whitespace-nowrap transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4" strokeWidth={1.5} />
                  <span>{settings.phone}</span>
                </a>
              </div>
            </div>

            {/* Address & Hours */}
            <div className="lg:col-span-6 p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] space-y-6">
              <div className="flex items-start gap-4">
                <MapPin
                  className="w-5 h-5 text-[#0B2D48] dark:text-[#7CC0F5] mt-1 shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <h2 className="font-heading text-[17px] font-semibold">
                    Workshop address &amp; landmark
                  </h2>
                  <p className="text-[16px] text-[#0F1115] dark:text-[#F4F5F7] mt-1">
                    {settings.address}
                  </p>
                  {settings.landmark && (
                    <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD] mt-1">
                      {settings.landmark}
                    </p>
                  )}
                </div>
              </div>

              {settings.contactPerson && (
                <div className="pt-5 border-t border-[#E8EAEE] dark:border-[#232830] flex items-start gap-4">
                  <User
                    className="w-5 h-5 text-[#0B2D48] dark:text-[#7CC0F5] mt-1 shrink-0"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="font-heading text-[16px] font-semibold">
                      Ask for
                    </h3>
                    <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD] mt-0.5">
                      {settings.contactPerson}
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-5 border-t border-[#E8EAEE] dark:border-[#232830] flex items-start gap-4">
                <Clock
                  className="w-5 h-5 text-[#0B2D48] dark:text-[#7CC0F5] mt-1 shrink-0"
                  strokeWidth={1.5}
                />
                <div>
                  <h3 className="font-heading text-[16px] font-semibold">
                    Opening hours
                  </h3>
                  <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD] mt-0.5">
                    {settings.hours}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {settings.warrantyNote.trim().length > 0 && (
            <div className="p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-2">
              <h2 className="font-heading text-[20px] font-semibold">
                Warranty note
              </h2>
              <p className="text-[16px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD] whitespace-pre-line">
                {settings.warrantyNote}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      {settings.faq.length > 0 && (
        <section className="py-16 md:py-[120px] bg-[#F7F8FA] dark:bg-[#14171C] border-t border-[#E8EAEE] dark:border-[#232830]">
          <div className="max-w-[820px] mx-auto px-5 sm:px-8 space-y-10">
            <h2 className="font-heading text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.02em]">
              Frequently asked questions
            </h2>

            <div className="divide-y divide-[#E8EAEE] dark:divide-[#232830] rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] overflow-hidden">
              {settings.faq.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={`${item.question}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-[#F7F8FA] dark:hover:bg-[#14171C] transition-colors"
                    >
                      <span className="font-heading text-[17px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#5F6673] dark:text-[#9AA1AD] shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-6 text-[16px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
