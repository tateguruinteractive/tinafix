'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ClipboardCheck,
  Clock,
  Globe,
  Home,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Truck,
} from 'lucide-react';
import { useBusinessSettings } from './AppProviders';
import { Reveal } from './Reveal';
import { ProductCard } from './ProductCard';
import { fetchProducts, fetchPublicServices } from '@/lib/firestore-client';
import { buildWhatsAppUrl, formatPhoneForTel } from '@/lib/whatsapp';
import type { ProductItem, ServiceItem } from '@/lib/types';

const PROMISES = [
  {
    icon: ClipboardCheck,
    title: 'Free assessment',
    detail: 'Honest diagnostics and clear written quotes before any work starts.',
  },
  {
    icon: Truck,
    title: 'Free collection',
    detail: 'We collect faulty items or devices you want to sell across Masvingo.',
  },
  {
    icon: PackageCheck,
    title: 'Free delivery',
    detail: 'Safe return delivery once your repair or device purchase is ready.',
  },
  {
    icon: Home,
    title: 'Home service',
    detail: 'On-site visits for solar setups, air conditioners, inverters, and appliances.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Share the issue',
    body: 'Submit our short repair form with up to four photos, or bring your device straight to our workshop in Masvingo.',
  },
  {
    step: '02',
    title: 'Free assessment & quote',
    body: 'We inspect the fault carefully at no charge and send a transparent USD quotation you can approve or decline online.',
  },
  {
    step: '03',
    title: 'Precision repair & testing',
    body: 'Once approved, we carry out component-level repair and run load and safety checks before signing off.',
  },
  {
    step: '04',
    title: 'Collection or free delivery',
    body: 'You get notified the moment your item is ready. Collect at S Garage or let us deliver it to your door.',
  },
];

export function HomeView() {
  const { settings } = useBusinessSettings();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicServices(), fetchProducts().catch(() => [])])
      .then(([srvRes, prodList]) => {
        if (!active) return;
        setServices(srvRes.services.slice(0, 6));
        setProducts(prodList.slice(0, 3));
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
      {/* 1. Spacious Hero */}
      <section className="py-16 md:py-[120px] bg-[#FFFFFF] dark:bg-[#0B0D10]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[14px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
                Masvingo, Zimbabwe · Electronics Repair &amp; Solar
              </p>
              <h1 className="font-heading text-[36px] sm:text-[46px] lg:text-[56px] leading-[1.08] tracking-[-0.025em] text-[#0F1115] dark:text-[#F4F5F7]">
                {settings.heroHeadline}
              </h1>
              <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD] max-w-[54ch]">
                {settings.heroSubheading}
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  href="/request-repair"
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[16px] font-medium whitespace-nowrap transition-colors duration-150"
                >
                  <span>Request a repair</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center h-12 px-7 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] hover:bg-[#F7F8FA] dark:hover:bg-[#14171C] text-[#0F1115] dark:text-[#F4F5F7] text-[16px] font-medium whitespace-nowrap transition-colors duration-150"
                >
                  Shop devices
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[16px] overflow-hidden border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] aspect-[16/11]">
                <img
                  src="/images/hero-workshop.jpg"
                  alt="Tinafix electronics diagnostic workbench in natural light"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 2. Calm Value Strip */}
          <div className="mt-16 md:mt-20 pt-12 border-t border-[#E8EAEE] dark:border-[#232830] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PROMISES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-3">
                  <Icon
                    className="w-6 h-6 text-[#0B2D48] dark:text-[#7CC0F5]"
                    strokeWidth={1.5}
                  />
                  <h2 className="font-heading text-[18px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                    {item.title}
                  </h2>
                  <p className="text-[15px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Services Preview */}
      <section className="py-16 md:py-[120px] bg-[#F7F8FA] dark:bg-[#14171C] border-y border-[#E8EAEE] dark:border-[#232830]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl space-y-3">
                <h2 className="font-heading text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#0F1115] dark:text-[#F4F5F7]">
                  Repairs &amp; solar installations
                </h2>
                <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
                  From home audio and televisions to inverters, air conditioners,
                  and full solar setups — assessed free before you commit.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-[15px] font-medium text-[#0B2D48] dark:text-[#7CC0F5] hover:underline whitespace-nowrap shrink-0"
              >
                <span>View all services</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-52 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service, idx) => (
                <Reveal key={service.id} delay={idx * 0.03}>
                  <div className="h-full flex flex-col justify-between p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] transition-shadow duration-200 hover:shadow-[0_12px_32px_-12px_rgba(15,17,21,0.08)] dark:hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]">
                    <div className="space-y-3">
                      <p className="text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
                        {service.category}
                        {service.homeServiceAvailable ? ' · Home visit available' : ''}
                      </p>
                      <h3 className="font-heading text-[20px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                        {service.name}
                      </h3>
                      <p className="text-[15px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
                        {service.description}
                      </p>
                    </div>
                    <div className="pt-6 mt-6 border-t border-[#E8EAEE] dark:border-[#232830] flex items-center justify-between gap-4">
                      <span className="text-[15px] font-semibold text-[#0F1115] dark:text-[#F4F5F7] tabular-nums">
                        {service.pricingType === 'from_price' &&
                        service.fromPriceUsd !== null
                          ? `From $${service.fromPriceUsd}`
                          : 'Free quote'}
                      </span>
                      <Link
                        href={`/request-repair?service=${encodeURIComponent(service.name)}`}
                        className="text-[15px] font-medium text-[#0B2D48] dark:text-[#7CC0F5] hover:underline whitespace-nowrap"
                      >
                        Book
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Latest Devices */}
      <section className="py-16 md:py-[120px] bg-[#FFFFFF] dark:bg-[#0B0D10]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl space-y-3">
                <h2 className="font-heading text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#0F1115] dark:text-[#F4F5F7]">
                  Latest devices in the shop
                </h2>
                <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
                  Every gadget we sell is tested on our bench before listing and
                  includes free delivery in Masvingo.
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-[15px] font-medium text-[#0B2D48] dark:text-[#7CC0F5] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Browse shop</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] animate-pulse"
                />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="p-8 sm:p-12 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-2 max-w-xl">
                <h3 className="font-heading text-[22px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                  Fresh stock is added as units pass bench inspection
                </h3>
                <p className="text-[16px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
                  There are no devices listed in the shop right now. Looking for
                  something specific, or want to sell a working or faulty gadget?
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link
                  href="/sell"
                  className="inline-flex items-center justify-center h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
                >
                  Sell a device to us
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. How It Works (4 Steps) */}
      <section className="py-16 md:py-[120px] bg-[#F7F8FA] dark:bg-[#14171C] border-y border-[#E8EAEE] dark:border-[#232830]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="max-w-2xl space-y-3 mb-14">
              <h2 className="font-heading text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#0F1115] dark:text-[#F4F5F7]">
                How a repair works
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
                Simple, transparent steps from first contact to tested return,
                with live progress tracking along the way.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.04}>
                <div className="h-full p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] space-y-4">
                  <span className="font-heading text-[14px] font-semibold text-[#0B2D48] dark:text-[#7CC0F5] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-heading text-[19px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6">
            <Link
              href="/request-repair"
              className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
            >
              <span>Start a repair request</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
            <Link
              href="/track"
              className="text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7] hover:text-[#0B2D48] dark:hover:text-[#7CC0F5] transition-colors"
            >
              Already have a code? Track your repair
            </Link>
          </div>
        </div>
      </section>

      {/* 6. International Repairs */}
      <section className="py-16 md:py-[120px] bg-[#FFFFFF] dark:bg-[#0B0D10]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <div className="rounded-[16px] overflow-hidden border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] aspect-[4/3]">
                  <img
                    src="/images/precision-repair.jpg"
                    alt="Precision oscilloscope diagnostics and anti-static travel case for international repairs"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
                <div className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0B2D48] dark:text-[#7CC0F5]">
                  <Globe className="w-4 h-4" strokeWidth={1.5} />
                  <span>International &amp; cross-border repairs</span>
                </div>
                <h2 className="font-heading text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#0F1115] dark:text-[#F4F5F7]">
                  Ship your device from anywhere for careful repair
                </h2>
                <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
                  {settings.internationalNote}
                </p>
                <div className="pt-2">
                  <Link
                    href="/request-repair?method=Shipping+from+abroad"
                    className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
                  >
                    <span>Book an international repair</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Location & Direct Contact */}
      <section className="py-16 md:py-[120px] bg-[#F7F8FA] dark:bg-[#14171C] border-t border-[#E8EAEE] dark:border-[#232830]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <h2 className="font-heading text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#0F1115] dark:text-[#F4F5F7]">
                  Visit us in Masvingo or message directly
                </h2>
                <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
                  Bring your item in person for a free assessment, or reach us
                  by phone or WhatsApp to schedule free collection or a home
                  visit.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsapp,
                      'Hello Tinafix Electronics & Electricals, I would like to ask about a repair.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
                    <span>Message on WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${formatPhoneForTel(settings.phone)}`}
                    className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] hover:bg-[#F7F8FA] dark:hover:bg-[#14171C] text-[#0F1115] dark:text-[#F4F5F7] text-[15px] font-medium whitespace-nowrap transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4" strokeWidth={1.5} />
                    <span>Call {settings.phone}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin
                    className="w-5 h-5 text-[#0B2D48] dark:text-[#7CC0F5] mt-1 shrink-0"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="font-heading text-[16px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                      Workshop address
                    </h3>
                    <p className="text-[15px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD] mt-1">
                      {settings.address}
                    </p>
                    {settings.landmark && (
                      <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] mt-1">
                        {settings.landmark}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E8EAEE] dark:border-[#232830] flex items-start gap-4">
                  <Clock
                    className="w-5 h-5 text-[#0B2D48] dark:text-[#7CC0F5] mt-1 shrink-0"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="font-heading text-[16px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                      Opening hours
                    </h3>
                    <p className="text-[15px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD] mt-1">
                      {settings.hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
