'use client';

import React from 'react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { FloatingWhatsApp } from './FloatingWhatsApp';

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7]">
      <SiteHeader />
      <main className="flex-1 pb-20 sm:pb-12">{children}</main>
      <SiteFooter />
      <FloatingWhatsApp />
    </div>
  );
}
