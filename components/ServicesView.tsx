'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Home } from 'lucide-react';
import { fetchPublicServices } from '@/lib/firestore-client';
import { Reveal } from './Reveal';
import type { ServiceItem } from '@/lib/types';

export function ServicesView() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicServices()
      .then((res) => {
        if (active) setServices(res.services);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="py-16 md:py-24 bg-[#FFFFFF] dark:bg-[#0B0D10]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-14">
          <div className="max-w-2xl space-y-4">
            <h1 className="font-heading text-[36px] md:text-[48px] leading-[1.1] tracking-[-0.025em] text-[#0F1115] dark:text-[#F4F5F7]">
              Services
            </h1>
            <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
              Every repair begins with a free assessment and a clear quote.
              Choose workshop drop-off, free collection in Masvingo, home
              service, or international shipping.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-56 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {services.map((service, idx) => (
                <Reveal key={service.id} delay={idx * 0.03}>
                  <div className="h-full flex flex-col justify-between p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] transition-shadow duration-200 hover:shadow-[0_12px_32px_-12px_rgba(15,17,21,0.08)] dark:hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-4 text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
                        <span>{service.category}</span>
                        {service.homeServiceAvailable && (
                          <span className="inline-flex items-center gap-1.5 text-[#0B2D48] dark:text-[#7CC0F5]">
                            <Home className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Home visit available</span>
                          </span>
                        )}
                      </div>

                      <h2 className="font-heading text-[22px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                        {service.name}
                      </h2>

                      <p className="text-[16px] leading-[1.68] text-[#5F6673] dark:text-[#9AA1AD]">
                        {service.description}
                      </p>
                    </div>

                    <div className="pt-6 mt-8 border-t border-[#E8EAEE] dark:border-[#232830] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="block text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                          Pricing
                        </span>
                        <span className="font-heading text-[18px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] tabular-nums">
                          {service.pricingType === 'from_price' &&
                          service.fromPriceUsd !== null
                            ? `From $${service.fromPriceUsd}`
                            : 'Free quote'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {service.homeServiceAvailable && (
                          <Link
                            href={`/request-repair?service=${encodeURIComponent(service.name)}&method=Home+service`}
                            className="inline-flex items-center justify-center h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] text-[14px] font-medium text-[#0F1115] dark:text-[#F4F5F7] whitespace-nowrap transition-colors"
                          >
                            Home visit
                          </Link>
                        )}
                        <Link
                          href={`/request-repair?service=${encodeURIComponent(service.name)}`}
                          className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
                        >
                          <span>Book</span>
                          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Solar & Home Service Editorial Feature */}
      <section className="py-16 md:py-[120px] bg-[#F7F8FA] dark:bg-[#14171C] border-t border-[#E8EAEE] dark:border-[#232830]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-heading text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#0F1115] dark:text-[#F4F5F7]">
              Home visits for solar, air conditioners &amp; large appliances
            </h2>
            <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
              Heavy installations should not require taking your whole system
              apart before a technician sees it. Request a home visit and we
              will inspect your solar array, inverter, AC unit, or domestic
              appliance on site in Masvingo.
            </p>
            <div className="pt-2">
              <Link
                href="/request-repair?method=Home+service"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                <span>Book a home visit</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-[16px] overflow-hidden border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10]">
              <img
                src="/images/solar-inverter.jpg"
                alt="Clean wall-mounted hybrid solar inverter and battery installation"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
