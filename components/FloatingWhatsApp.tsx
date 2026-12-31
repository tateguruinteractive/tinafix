'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useBusinessSettings } from './AppProviders';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function FloatingWhatsApp() {
  const { settings } = useBusinessSettings();
  const href = buildWhatsAppUrl(
    settings.whatsapp,
    'Hello Tinafix Electronics & Electricals, I would like assistance.',
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Tinafix on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 h-12 px-5 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium shadow-[0_8px_24px_-8px_rgba(15,17,21,0.28)] transition-colors duration-150 whitespace-nowrap no-print"
    >
      <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={1.75} />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
