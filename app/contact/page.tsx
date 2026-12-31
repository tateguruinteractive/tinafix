import type { Metadata } from 'next';
import { PublicShell } from '@/components/PublicShell';
import { ContactView } from '@/components/ContactView';

export const metadata: Metadata = {
  title: 'Contact & Location — Masvingo',
  description:
    'Visit Tinafix Electronics & Electricals at S Garage near Bakers Inn, Masvingo. Call or WhatsApp +263779506561 for free assessment, collection, or home service.',
};

export default function ContactPage() {
  return (
    <PublicShell>
      <ContactView />
    </PublicShell>
  );
}
