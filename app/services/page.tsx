import type { Metadata } from 'next';
import { PublicShell } from '@/components/PublicShell';
import { ServicesView } from '@/components/ServicesView';

export const metadata: Metadata = {
  title: 'Services — TV, Inverter, Amplifier & Solar Repairs Masvingo',
  description:
    'Free assessment and quotations for TVs, radios, stereos, amplifiers, inverters, air conditioners, home appliances, and solar installations in Masvingo, with home visits available.',
};

export default function ServicesPage() {
  return (
    <PublicShell>
      <ServicesView />
    </PublicShell>
  );
}
