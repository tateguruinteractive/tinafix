import type { Metadata } from 'next';
import { PublicShell } from '@/components/PublicShell';
import { HomeView } from '@/components/HomeView';

export const metadata: Metadata = {
  title: 'Tinafix Electronics & Electricals — Electronics Repair Masvingo',
  description:
    'Trusted TV, radio, amplifier, inverter, air conditioner, appliance repairs, solar installations, and pre-owned devices in Masvingo, Zimbabwe. Free assessment, free collection, and home service.',
};

export default function HomePage() {
  return (
    <PublicShell>
      <HomeView />
    </PublicShell>
  );
}
