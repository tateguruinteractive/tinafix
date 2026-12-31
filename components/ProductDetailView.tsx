'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, MessageCircle, Monitor, Phone, Truck } from 'lucide-react';
import { fetchPhotosByIds, fetchProductById } from '@/lib/firestore-client';
import { useBusinessSettings } from './AppProviders';
import {
  buildDeviceInquiryMessage,
  buildWhatsAppUrl,
  formatPhoneForTel,
} from '@/lib/whatsapp';
import type { PhotoDoc, ProductItem } from '@/lib/types';

export function ProductDetailView({ productId }: { productId: string }) {
  const { settings } = useBusinessSettings();
  const [product, setProduct] = useState<ProductItem | null>(null);
  const [photos, setPhotos] = useState<PhotoDoc[]>([]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchProductById(productId)
      .then(async (item) => {
        if (!active) return;
        setError(null);
        setProduct(item);
        if (item && item.photoIds.length > 0) {
          const loaded = await fetchPhotosByIds(item.photoIds);
          if (active) setPhotos(loaded);
        } else if (active) {
          setPhotos([]);
        }
      })
      .catch(() => {
        if (active) {
          setError('Could not load this device right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 aspect-[4/3] rounded-[16px] bg-[#F7F8FA] dark:bg-[#14171C] animate-pulse" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 w-2/3 rounded bg-[#F7F8FA] dark:bg-[#14171C] animate-pulse" />
            <div className="h-12 w-1/2 rounded bg-[#F7F8FA] dark:bg-[#14171C] animate-pulse" />
            <div className="h-32 w-full rounded bg-[#F7F8FA] dark:bg-[#14171C] animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="p-8 sm:p-12 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] max-w-xl space-y-5">
            <h1 className="font-heading text-[28px] font-semibold">
              {error ? 'Unable to load device' : 'Device not found'}
            </h1>
            <p className="text-[16px] text-[#5F6673] dark:text-[#9AA1AD]">
              {error ||
                'This listing may have been removed or the link may be out of date.'}
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              <span>Back to shop</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const activePhoto = photos[activePhotoIndex] || null;
  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    buildDeviceInquiryMessage(
      product.modelName,
      product.modelVersion,
      product.priceUsd,
    ),
  );

  const statusTone =
    product.status === 'Available'
      ? 'text-[#15803D] dark:text-[#4ADE80]'
      : product.status === 'Reserved'
        ? 'text-[#B45309] dark:text-[#FBBF24]'
        : 'text-[#5F6673] dark:text-[#9AA1AD]';

  return (
    <section className="py-12 md:py-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-[15px] font-medium text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back to shop</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/3] rounded-[16px] overflow-hidden border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] flex items-center justify-center">
              {activePhoto ? (
                <img
                  src={activePhoto.dataUrl}
                  alt={product.modelName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-[#5F6673] dark:text-[#9AA1AD]">
                  <Monitor className="w-10 h-10" strokeWidth={1.25} />
                  <span className="text-[14px]">No photo uploaded</span>
                </div>
              )}
            </div>

            {photos.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className={`aspect-[4/3] rounded-[12px] overflow-hidden border transition-colors ${
                      idx === activePhotoIndex
                        ? 'border-[#0B2D48] dark:border-[#7CC0F5] ring-2 ring-[#0B2D48]/20'
                        : 'border-[#E8EAEE] dark:border-[#232830] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo.dataUrl}
                      alt={`${product.modelName} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase / Enquiry Module */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-medium">
                <span className="text-[#5F6673] dark:text-[#9AA1AD]">
                  {product.category}
                </span>
                <span aria-hidden="true" className="text-[#CBD0D8] dark:text-[#323945]">
                  ·
                </span>
                <span className={statusTone}>{product.status}</span>
              </div>
              <h1 className="font-heading text-[28px] sm:text-[32px] leading-[1.18] tracking-[-0.02em] text-[#0F1115] dark:text-[#F4F5F7]">
                {product.modelName}
              </h1>
              {product.modelVersion && (
                <p className="text-[16px] text-[#5F6673] dark:text-[#9AA1AD]">
                  {product.modelVersion}
                </p>
              )}
            </div>

            <div className="py-5 border-y border-[#E8EAEE] dark:border-[#232830] flex items-baseline justify-between gap-4">
              <span className="font-heading text-[32px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] tabular-nums">
                ${product.priceUsd.toLocaleString('en-US')} USD
              </span>
              <span className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
                Condition: {product.condition}
              </span>
            </div>

            <p className="text-[16px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD] whitespace-pre-line">
              {product.description}
            </p>

            <div className="space-y-3 pt-2">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
                <span>Ask on WhatsApp</span>
              </a>

              <a
                href={`tel:${formatPhoneForTel(settings.phone)}`}
                className="w-full inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7] text-[15px] font-medium whitespace-nowrap transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4" strokeWidth={1.5} />
                <span>Call {settings.phone}</span>
              </a>
            </div>

            <div className="pt-4 border-t border-[#E8EAEE] dark:border-[#232830] flex items-start gap-3 text-[14px] text-[#5F6673] dark:text-[#9AA1AD]">
              <Truck className="w-5 h-5 shrink-0 mt-0.5 text-[#0B2D48] dark:text-[#7CC0F5]" strokeWidth={1.5} />
              <p>
                Free delivery in Masvingo after purchase, or collect in person
                at {settings.address}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
