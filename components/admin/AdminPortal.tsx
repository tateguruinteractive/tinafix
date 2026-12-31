'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import {
  ArrowLeft,
  BadgeDollarSign,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Package,
  RefreshCw,
  Settings,
  Sliders,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  useBusinessSettings,
  useFirebaseAuth,
  useTheme,
} from '../AppProviders';
import {
  fetchAllServicesAdmin,
  fetchNotificationLogsAdmin,
  fetchProducts,
  fetchRepairRequestsAdmin,
  fetchSellOffersAdmin,
} from '@/lib/firestore-client';
import type {
  NotificationLogItem,
  ProductItem,
  RepairRequestItem,
  SellOfferItem,
  ServiceItem,
} from '@/lib/types';
import { AdminLogin } from './AdminLogin';
import { AdminOverview } from './AdminOverview';
import { AdminRepairs } from './AdminRepairs';
import { AdminSellOffers } from './AdminSellOffers';
import { AdminProducts } from './AdminProducts';
import { AdminServices } from './AdminServices';
import { AdminSettings } from './AdminSettings';
import { AdminPassword } from './AdminPassword';
import { BrandLogo } from '../BrandLogo';

type AdminTab =
  | 'overview'
  | 'repairs'
  | 'sell'
  | 'products'
  | 'services'
  | 'settings'
  | 'password';

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'repairs', label: 'Repair jobs', icon: Wrench },
  { id: 'sell', label: 'Sell offers', icon: BadgeDollarSign },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'services', label: 'Services', icon: Sliders },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'password', label: 'Change password', icon: KeyRound },
];

export function AdminPortal() {
  const { user, authReady } = useFirebaseAuth();
  const { theme, toggleTheme } = useTheme();
  const { settings, refreshSettings } = useBusinessSettings();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [repairs, setRepairs] = useState<RepairRequestItem[]>([]);
  const [sellOffers, setSellOffers] = useState<SellOfferItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [logs, setLogs] = useState<NotificationLogItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const uid = user?.uid ?? null;

  const loadAllData = useCallback(async () => {
    if (!uid) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [repList, offerList, prodList, srvList, logList] = await Promise.all([
        fetchRepairRequestsAdmin(),
        fetchSellOffersAdmin(),
        fetchProducts(),
        fetchAllServicesAdmin(),
        fetchNotificationLogsAdmin(),
      ]);
      setRepairs(repList);
      setSellOffers(offerList);
      setProducts(prodList);
      setServices(srvList);
      setLogs(logList);
    } catch {
      setDataError(
        'Access denied or unable to load admin records. Ensure you are signed in with your authorized admin account (admin0707).',
      );
    } finally {
      setLoadingData(false);
    }
  }, [uid]);

  useEffect(() => {
    if (!authReady || !uid) return;
    let active = true;
    Promise.all([
      fetchRepairRequestsAdmin(),
      fetchSellOffersAdmin(),
      fetchProducts(),
      fetchAllServicesAdmin(),
      fetchNotificationLogsAdmin(),
    ])
      .then(([repList, offerList, prodList, srvList, logList]) => {
        if (!active) return;
        setRepairs(repList);
        setSellOffers(offerList);
        setProducts(prodList);
        setServices(srvList);
        setLogs(logList);
        setDataError(null);
      })
      .catch(() => {
        if (active) {
          setDataError(
            'Access denied or unable to load admin records. Ensure you are signed in with your authorized admin account (admin0707).',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [authReady, uid]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] dark:bg-[#0B0D10] text-[#5F6673] dark:text-[#9AA1AD]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F8FA] dark:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7]">
      {/* Mobile Header */}
      <header className="lg:hidden h-16 px-5 bg-[#FFFFFF] dark:bg-[#14171C] border-b border-[#E8EAEE] dark:border-[#232830] flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-2.5">
          <BrandLogo size="sm" priority />
          <span className="text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
            Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle admin menu"
            className="w-10 h-10 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 bg-[#FFFFFF] dark:bg-[#14171C] border-b lg:border-b-0 lg:border-r border-[#E8EAEE] dark:border-[#232830] p-5 justify-between no-print`}
      >
        <div className="space-y-8">
          <div className="hidden lg:flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BrandLogo size="sm" priority />
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>

          <nav aria-label="Admin sections" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full h-11 px-3.5 rounded-[10px] flex items-center gap-3 text-[15px] font-medium transition-colors ${
                    active
                      ? 'bg-[#F7F8FA] dark:bg-[#0B0D10] text-[#0B2D48] dark:text-[#7CC0F5]'
                      : 'text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7] hover:bg-[#F7F8FA]/60 dark:hover:bg-[#0B0D10]/60'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-[#E8EAEE] dark:border-[#232830] space-y-2">
          <p className="px-3 text-[12px] text-[#5F6673] dark:text-[#9AA1AD] truncate">
            {user.email}
          </p>
          <Link
            href="/"
            className="w-full h-10 px-3 rounded-[10px] flex items-center gap-2.5 text-[14px] font-medium text-[#5F6673] dark:text-[#9AA1AD] hover:text-[#0F1115] dark:hover:text-[#F4F5F7]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>View public site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full h-10 px-3 rounded-[10px] flex items-center gap-2.5 text-[14px] font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10]"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1280px] w-full mx-auto">
        <div className="mb-6 flex items-center justify-end no-print">
          <button
            type="button"
            disabled={loadingData}
            onClick={loadAllData}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px] font-medium hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] disabled:opacity-60"
          >
            <RefreshCw
              className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
            />
            <span>Refresh</span>
          </button>
        </div>

        {dataError && (
          <div
            role="alert"
            className="mb-6 p-5 rounded-[12px] border border-[#FCA5A5] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#2A1215] text-[14px] text-[#B91C1C] dark:text-[#FCA5A5] no-print"
          >
            {dataError}
          </div>
        )}

        {tab === 'overview' && (
          <AdminOverview
            repairs={repairs}
            sellOffers={sellOffers}
            products={products}
            onNavigate={(next) => setTab(next)}
          />
        )}
        {tab === 'repairs' && (
          <AdminRepairs
            repairs={repairs}
            logs={logs}
            settings={settings}
            onRefresh={loadAllData}
          />
        )}
        {tab === 'sell' && (
          <AdminSellOffers offers={sellOffers} onRefresh={loadAllData} />
        )}
        {tab === 'products' && (
          <AdminProducts products={products} onRefresh={loadAllData} />
        )}
        {tab === 'services' && (
          <AdminServices services={services} onRefresh={loadAllData} />
        )}
        {tab === 'settings' && (
          <AdminSettings
            key={settings.updatedAt || 'default'}
            settings={settings}
            onSaved={refreshSettings}
          />
        )}
        {tab === 'password' && <AdminPassword />}
      </main>
    </div>
  );
}
