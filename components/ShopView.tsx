'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Search, SlidersHorizontal } from 'lucide-react';
import { fetchProducts } from '@/lib/firestore-client';
import { PRODUCT_CATEGORIES } from '@/lib/defaults';
import { ProductCard } from './ProductCard';
import { useBusinessSettings } from './AppProviders';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import type { ProductItem, ProductStatus } from '@/lib/types';

type SortOrder = 'newest' | 'price_asc' | 'price_desc';

export function ShopView() {
  const { settings } = useBusinessSettings();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ProductStatus>('All');
  const [sortBy, setSortBy] = useState<SortOrder>('newest');

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((list) => {
        if (active) {
          setError(null);
          setProducts(list);
        }
      })
      .catch(() => {
        if (active) {
          setError('Could not load devices right now. Please try again shortly.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(PRODUCT_CATEGORIES);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (term) {
        const hay =
          `${p.modelName} ${p.modelVersion} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceUsd - b.priceUsd);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceUsd - a.priceUsd);
    }
    return list;
  }, [products, search, category, statusFilter, sortBy]);

  const hasActiveFilters =
    search.trim() !== '' || category !== 'All' || statusFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setStatusFilter('All');
    setSortBy('newest');
  };

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
        {/* Heading */}
        <div className="max-w-2xl space-y-4">
          <h1 className="font-heading text-[36px] md:text-[48px] leading-[1.1] tracking-[-0.025em] text-[#0F1115] dark:text-[#F4F5F7]">
            Shop devices
          </h1>
          <p className="text-[17px] leading-[1.7] text-[#5F6673] dark:text-[#9AA1AD]">
            Inspected electronics, audio systems, solar gear, and appliances
            available in Masvingo. Prices are in USD and include free local
            delivery after purchase.
          </p>
        </div>

        {/* Search, Category Filter & Sort Bar */}
        <div className="p-6 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <label htmlFor="shop-search" className="sr-only">
              Search devices
            </label>
            <Search
              className="w-4 h-4 text-[#5F6673] dark:text-[#9AA1AD] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              id="shop-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by model, version, or keyword"
              className="w-full h-12 pl-11 pr-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] text-[#0F1115] dark:text-[#F4F5F7] placeholder:text-[#5F6673] dark:placeholder:text-[#9AA1AD]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="shop-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="shop-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] text-[#0F1115] dark:text-[#F4F5F7]"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="shop-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="shop-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ProductStatus)
              }
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] text-[#0F1115] dark:text-[#F4F5F7]"
            >
              <option value="All">All statuses</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Sold">Sold</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="shop-sort" className="sr-only">
              Sort by price
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOrder)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] text-[#0F1115] dark:text-[#F4F5F7]"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>

        {/* States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[360px] rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] space-y-4">
            <p className="text-[16px] text-[#B91C1C] dark:text-[#F87171]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-12 px-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] font-medium"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] space-y-6">
            <div className="max-w-xl space-y-3">
              <h2 className="font-heading text-[24px] font-semibold text-[#0F1115] dark:text-[#F4F5F7]">
                No devices are listed right now
              </h2>
              <p className="text-[16px] leading-[1.65] text-[#5F6673] dark:text-[#9AA1AD]">
                We test every device on our bench before offering it for sale.
                Message us on WhatsApp if you are looking for a specific model,
                or offer us a gadget you want to sell.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  'Hello Tinafix Electronics & Electricals, what devices do you currently have or expect in stock?',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[12px] bg-[#1F8F4E] hover:bg-[#167940] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
                <span>Ask on WhatsApp</span>
              </a>
              <Link
                href="/sell"
                className="inline-flex items-center justify-center h-12 px-6 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7] text-[15px] font-medium whitespace-nowrap transition-colors"
              >
                Sell a device to us
              </Link>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C] space-y-4">
            <div className="flex items-center gap-2 text-[#5F6673] dark:text-[#9AA1AD]">
              <SlidersHorizontal className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-[15px] font-medium">No matching devices</span>
            </div>
            <p className="text-[16px] text-[#5F6673] dark:text-[#9AA1AD]">
              Try adjusting your search or clearing your active filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <p className="text-[14px] text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
              Showing {filtered.length}{' '}
              {filtered.length === 1 ? 'device' : 'devices'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
