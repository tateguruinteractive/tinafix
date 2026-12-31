import type { Metadata } from 'next';
import { PublicShell } from '@/components/PublicShell';
import { ShopView } from '@/components/ShopView';

export const metadata: Metadata = {
  title: 'Shop Devices',
  description:
    'Browse inspected pre-owned and new TVs, amplifiers, inverters, solar gear, and electronics available in Masvingo from Tinafix Electronics & Electricals.',
};

export default function ShopPage() {
  return (
    <PublicShell>
      <ShopView />
    </PublicShell>
  );
}
