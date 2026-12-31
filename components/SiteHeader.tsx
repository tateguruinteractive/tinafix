'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from './AppProviders';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { href: '/shop', label: 'Shop' },
  { href: '/services', label: 'Services' },
  { href: '/sell', label: 'Sell to us' },
  { href: '/track', label: 'Track repair' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF] dark:bg-[#0B0D10] border-b border-[#E8EAEE] dark:border-[#232830] no-print">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Company logo */}
        <Link
          href="/"
          aria-label="Tinafix Electronics & Electricals — Home"
          className="inline-flex items-center whitespace-nowrap shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size="lg" priority />
        </Link>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'text-[#0B2D48] dark:text-[#7CC0F5]'
                    : 'text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + single primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="w-11 h-11 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center text-[#0F1115] dark:text-[#F4F5F7] hover:bg-[#F7F8FA] dark:hover:bg-[#14171C] transition-colors duration-150"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.5} />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.5} />
            )}
          </button>

          <Link
            href="/request-repair"
            className="hidden sm:inline-flex items-center justify-center h-12 px-5 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            Request a repair
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-11 h-11 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center text-[#0F1115] dark:text-[#F4F5F7] hover:bg-[#F7F8FA] dark:hover:bg-[#14171C] transition-colors duration-150"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] px-5 py-6"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== '/' && pathname?.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3 px-3 rounded-[12px] text-[17px] font-medium transition-colors ${
                    active
                      ? 'text-[#0B2D48] dark:text-[#7CC0F5] bg-[#F7F8FA] dark:bg-[#14171C]'
                      : 'text-[#0F1115] dark:text-[#F4F5F7] hover:bg-[#F7F8FA] dark:hover:bg-[#14171C]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-4 mt-2 border-t border-[#E8EAEE] dark:border-[#232830]">
              <Link
                href="/request-repair"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[16px] font-medium transition-colors"
              >
                Request a repair
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
