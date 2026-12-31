import type { Metadata } from 'next';
import { PublicShell } from '@/components/PublicShell';
import { SellToUsView } from '@/components/SellToUsView';

export const metadata: Metadata = {
  title: 'Sell to Us',
  description:
    'Sell working or faulty TVs, amplifiers, inverters, solar gear, or gadgets in Masvingo with free collection from Tinafix Electronics & Electricals.',
};

export default function SellPage() {
  return (
    <PublicShell>
      <SellToUsView />
    </PublicShell>
  );
}
