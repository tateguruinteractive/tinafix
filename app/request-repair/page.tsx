import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PublicShell } from '@/components/PublicShell';
import { RequestRepairView } from '@/components/RequestRepairView';

export const metadata: Metadata = {
  title: 'Request a Repair',
  description:
    'Book a free electronics assessment and quotation in Masvingo. Drop-off, free collection, home service, or international shipping.',
};

export default function RequestRepairPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="py-24 text-center text-[#5F6673]">Loading form…</div>}>
        <RequestRepairView />
      </Suspense>
    </PublicShell>
  );
}
