'use client';

import React from 'react';
import Link from 'next/link';
import { useBusinessSettings } from './AppProviders';
import { buildWhatsAppUrl, formatPhoneForTel } from '@/lib/whatsapp';
import { BrandLogo } from './BrandLogo';

export function SiteFooter() {
  const { settings } = useBusinessSettings();

  return (
    <footer className="bg-[#F7F8FA] dark:bg-[#14171C] border-t border-[#E8EAEE] dark:border-[#232830] no-print">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              aria-label={`${settings.businessName} — Home`}
              className="inline-flex items-center"
            >
              <BrandLogo alt={settings.businessName} size="md" />
            </Link>
            <p className="text-[15px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
              {settings.tagline}
            </p>
            <p className="text-[14px] leading-[1.6] text-[#5F6673] dark:text-[#9AA1AD]">
              {settings.address}
              {settings.contactPerson ? ` · Look for ${settings.contactPerson}.` : ''}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-heading text-[15px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] mb-4">
              Explore
            </h3>
            <ul className="space-y-3 text-[15px]">
              <li>
                <Link
                  href="/request-repair"
                  className="text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
                >
                  Request a repair
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
                >
                  Shop devices
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  href="/sell"
                  className="text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
                >
                  Sell to us
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className="text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
                >
                  Track repair
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-heading text-[15px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] mb-4">
              What we repair
            </h3>
            <ul className="space-y-3 text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
              <li>TVs, radios &amp; stereos</li>
              <li>Amplifiers &amp; audio gear</li>
              <li>Inverters &amp; solar systems</li>
              <li>Air conditioners &amp; appliances</li>
              <li>International mail-in repairs</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-heading text-[15px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] mb-4">
              Direct contact
            </h3>
            <ul className="space-y-3 text-[15px]">
              <li>
                <a
                  href={`tel:${formatPhoneForTel(settings.phone)}`}
                  className="text-[#0F1115] dark:text-[#F4F5F7] font-medium hover:text-[#0B2D48] dark:hover:text-[#7CC0F5] transition-colors tabular-nums"
                >
                  {settings.phone}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp,
                    'Hello Tinafix Electronics & Electricals, I have an enquiry.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
                >
                  Chat on WhatsApp
                </a>
              </li>
              <li className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] leading-[1.6]">
                {settings.hours}
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-[#0B2D48] dark:text-[#7CC0F5] font-medium hover:underline"
                >
                  Location &amp; FAQ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Optional warranty note — completely hidden until filled in Admin Settings */}
        {settings.warrantyNote.trim().length > 0 && (
          <div className="mt-12 pt-8 border-t border-[#E8EAEE] dark:border-[#232830]">
            <p className="text-[14px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD] max-w-3xl">
              {settings.warrantyNote}
            </p>
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-[#E8EAEE] dark:border-[#232830] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Masvingo,
            Zimbabwe.
          </p>
          <Link
            href="/admin"
            className="text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
