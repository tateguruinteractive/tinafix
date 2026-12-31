'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Monitor } from 'lucide-react';
import { fetchPhotosByIds } from '@/lib/firestore-client';
import type { ProductItem } from '@/lib/types';

export function ProductCard({ product }: { product: ProductItem }) {
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const firstPhotoId = product.photoIds[0] || '';

  useEffect(() => {
    let active = true;
    if (!firstPhotoId) {
      return;
    }
    fetchPhotosByIds([firstPhotoId]).then((photos) => {
      if (active) {
        setCoverUrl(photos[0]?.dataUrl ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, [firstPhotoId]);

  const resolvedCoverUrl = firstPhotoId ? coverUrl : null;

  const statusTone =
    product.status === 'Available'
      ? 'text-[#15803D] dark:text-[#4ADE80]'
      : product.status === 'Reserved'
        ? 'text-[#B45309] dark:text-[#FBBF24]'
        : 'text-[#5F6673] dark:text-[#9AA1AD]';

  return (
    <Link
      href={`/shop/${product.id}`}
      className="group block rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] overflow-hidden transition-shadow duration-200 hover:shadow-[0_12px_32px_-12px_rgba(15,17,21,0.10)] dark:hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]"
    >
      <div className="aspect-[4/3] bg-[#F7F8FA] dark:bg-[#0B0D10] overflow-hidden border-b border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center">
        {resolvedCoverUrl ? (
          <img
            src={resolvedCoverUrl}
            alt={
              product.modelVersion
                ? `${product.modelName} ${product.modelVersion}`
                : product.modelName
            }
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#5F6673] dark:text-[#9AA1AD]">
            <Monitor className="w-8 h-8" strokeWidth={1.25} />
            <span className="text-[13px]">No photo yet</span>
          </div>
        )}
      </div>

      <div className="p-6 space-y-3">
        <div className="flex items-center gap-2 text-[13px] font-medium">
          <span className="text-[#5F6673] dark:text-[#9AA1AD]">
            {product.category}
          </span>
          <span aria-hidden="true" className="text-[#CBD0D8] dark:text-[#323945]">
            ·
          </span>
          <span className={statusTone}>{product.status}</span>
        </div>

        <div>
          <h3 className="font-heading text-[19px] leading-[1.3] font-semibold text-[#0F1115] dark:text-[#F4F5F7] group-hover:text-[#0B2D48] dark:group-hover:text-[#7CC0F5] transition-colors">
            {product.modelName}
          </h3>
          {product.modelVersion && (
            <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] mt-1">
              {product.modelVersion}
            </p>
          )}
        </div>

        <div className="pt-2 flex items-baseline justify-between gap-4 border-t border-[#E8EAEE] dark:border-[#232830]">
          <span className="font-heading text-[20px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] tabular-nums">
            ${product.priceUsd.toLocaleString('en-US')} USD
          </span>
          <span className="text-[14px] font-medium text-[#0B2D48] dark:text-[#7CC0F5]">
            View details
          </span>
        </div>
      </div>
    </Link>
  );
}
