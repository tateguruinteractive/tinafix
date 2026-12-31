'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import type {
  ProductItem,
  RepairRequestItem,
  SellOfferItem,
} from '@/lib/types';

interface AdminOverviewProps {
  repairs: RepairRequestItem[];
  sellOffers: SellOfferItem[];
  products: ProductItem[];
  onNavigate: (tab: 'repairs' | 'sell' | 'products') => void;
}

export function AdminOverview({
  repairs,
  sellOffers,
  products,
  onNavigate,
}: AdminOverviewProps) {
  const newRequests = repairs.filter((r) => r.status === 'Received').length;
  const pendingJobs = repairs.filter((r) =>
    ['Assessing', 'Quoted', 'Approved', 'Repairing'].includes(r.status),
  ).length;
  const readyForPickup = repairs.filter((r) => r.status === 'Ready').length;
  const devicesForSale = products.filter((p) => p.status === 'Available').length;
  const newOffers = sellOffers.filter((s) => s.status === 'New').length;

  const stats = [
    {
      label: 'New requests',
      value: newRequests,
      tab: 'repairs' as const,
      note: 'Awaiting assessment',
    },
    {
      label: 'Pending jobs',
      value: pendingJobs,
      tab: 'repairs' as const,
      note: 'Assessing, quoted, or repairing',
    },
    {
      label: 'Ready for pickup',
      value: readyForPickup,
      tab: 'repairs' as const,
      note: 'Ready for collection or delivery',
    },
    {
      label: 'Devices for sale',
      value: devicesForSale,
      tab: 'products' as const,
      note: `${products.length} total in shop`,
    },
  ];

  return (
    <div className="space-y-10">
      <div className="space-y-1">
        <h1 className="font-heading text-[28px] sm:text-[32px] font-semibold">
          Dashboard
        </h1>
        <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
          Workshop summary across repair jobs, sell offers, and shop inventory.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onNavigate(s.tab)}
            className="text-left p-6 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] hover:border-[#0B2D48] dark:hover:border-[#7CC0F5] transition-colors space-y-2"
          >
            <span className="block text-[14px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
              {s.label}
            </span>
            <span className="block font-heading text-[36px] leading-none font-semibold text-[#0F1115] dark:text-[#F4F5F7] tabular-nums">
              {s.value}
            </span>
            <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
              {s.note}
            </span>
          </button>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Repair Jobs */}
        <div className="p-6 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-[19px] font-semibold">
              Latest repair jobs
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('repairs')}
              className="inline-flex items-center gap-1 text-[14px] font-medium text-[#0B2D48] dark:text-[#7CC0F5] hover:underline"
            >
              <span>Manage all</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {repairs.length === 0 ? (
            <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD] py-4">
              No repair jobs yet. Customer requests and walk-in jobs will appear
              here.
            </p>
          ) : (
            <ul className="divide-y divide-[#E8EAEE] dark:divide-[#232830]">
              {repairs.slice(0, 5).map((job) => (
                <li
                  key={job.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium truncate">
                      {job.customerName} · {job.brand} {job.deviceType}
                    </p>
                    <p className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD] font-mono">
                      {job.trackingCode}
                    </p>
                  </div>
                  <span className="text-[13px] font-medium text-[#0B2D48] dark:text-[#7CC0F5] whitespace-nowrap shrink-0">
                    {job.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Sell Offers */}
        <div className="p-6 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-[19px] font-semibold">
              Sell offers{newOffers > 0 ? ` (${newOffers} new)` : ''}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('sell')}
              className="inline-flex items-center gap-1 text-[14px] font-medium text-[#0B2D48] dark:text-[#7CC0F5] hover:underline"
            >
              <span>Review all</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {sellOffers.length === 0 ? (
            <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD] py-4">
              No sell offers received yet.
            </p>
          ) : (
            <ul className="divide-y divide-[#E8EAEE] dark:divide-[#232830]">
              {sellOffers.slice(0, 5).map((offer) => (
                <li
                  key={offer.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium truncate">
                      {offer.brand} {offer.modelName}
                    </p>
                    <p className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
                      {offer.customerName} · ${offer.askingPriceUsd} USD
                    </p>
                  </div>
                  <span className="text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD] whitespace-nowrap shrink-0">
                    {offer.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
