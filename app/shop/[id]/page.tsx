import type { Metadata } from 'next';
import { PublicShell } from '@/components/PublicShell';
import { ProductDetailView } from '@/components/ProductDetailView';

export const metadata: Metadata = {
  title: 'Device Details',
  description:
    'Inspect full device details, photos, condition, and USD pricing from Tinafix Electronics & Electricals in Masvingo.',
};

export default async function ShopDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <PublicShell>
      <ProductDetailView productId={id} />
    </PublicShell>
  );
}
