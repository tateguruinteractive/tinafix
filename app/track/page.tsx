import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PublicShell } from '@/components/PublicShell';
import { TrackRepairView } from '@/components/TrackRepairView';

export const metadata: Metadata = {
  title: 'Track Repair',
  description:
    'Enter your Tinafix tracking code to see your live repair timeline and approve or decline your quotation.',
};

export default function TrackPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="py-24 text-center text-[#5F6673]">Loading tracker…</div>}>
        <TrackRepairView />
      </Suspense>
    </PublicShell>
  );
}
