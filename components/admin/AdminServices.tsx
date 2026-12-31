'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  deleteServiceAdmin,
  saveServiceAdmin,
  seedDefaultServicesAdmin,
} from '@/lib/firestore-client';
import type { ServiceItem } from '@/lib/types';

interface AdminServicesProps {
  services: ServiceItem[];
  onRefresh: () => Promise<void>;
}

export function AdminServices({ services, onRefresh }: AdminServicesProps) {
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Home Entertainment');
  const [description, setDescription] = useState('');
  const [pricingType, setPricingType] = useState<'free_quote' | 'from_price'>(
    'free_quote',
  );
  const [fromPriceUsd, setFromPriceUsd] = useState('');
  const [homeServiceAvailable, setHomeServiceAvailable] = useState(true);
  const [visible, setVisible] = useState(true);
  const [sortOrder, setSortOrder] = useState('1');

  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setIsCreating(true);
    setName('');
    setCategory('Home Entertainment');
    setDescription('');
    setPricingType('free_quote');
    setFromPriceUsd('');
    setHomeServiceAvailable(true);
    setVisible(true);
    setSortOrder(String(services.length + 1));
    setError(null);
  };

  const openEdit = (service: ServiceItem) => {
    setEditing(service);
    setIsCreating(false);
    setName(service.name);
    setCategory(service.category);
    setDescription(service.description);
    setPricingType(service.pricingType);
    setFromPriceUsd(
      service.fromPriceUsd !== null ? String(service.fromPriceUsd) : '',
    );
    setHomeServiceAvailable(service.homeServiceAvailable);
    setVisible(service.visible);
    setSortOrder(String(service.sortOrder));
    setError(null);
  };

  const closeModal = () => {
    setEditing(null);
    setIsCreating(false);
    setError(null);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDefaultServicesAdmin();
      await onRefresh();
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter a service name.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please enter a clear service description.');
      return;
    }
    const parsedPrice =
      pricingType === 'from_price' ? Number(fromPriceUsd) : null;
    if (
      pricingType === 'from_price' &&
      (fromPriceUsd.trim() === '' ||
        Number.isNaN(parsedPrice) ||
        (parsedPrice ?? -1) < 0)
    ) {
      setError('Please enter a valid starting USD price.');
      return;
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'service';

    setSaving(true);
    try {
      await saveServiceAdmin(
        {
          name,
          slug,
          category,
          description,
          pricingType,
          fromPriceUsd: parsedPrice,
          homeServiceAvailable,
          visible,
          sortOrder: Number(sortOrder) || 1,
        },
        editing?.id,
      );
      await onRefresh();
      closeModal();
    } catch {
      setError('Could not save service. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (service: ServiceItem) => {
    await saveServiceAdmin(
      {
        name: service.name,
        slug: service.slug,
        category: service.category,
        description: service.description,
        pricingType: service.pricingType,
        fromPriceUsd: service.fromPriceUsd,
        homeServiceAvailable: service.homeServiceAvailable,
        visible: !service.visible,
        sortOrder: service.sortOrder,
      },
      service.id,
    );
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await deleteServiceAdmin(id);
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-[28px] sm:text-[32px] font-semibold">
            Services
          </h1>
          <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
            Control public repair services, starting prices or Free quote, home
            visits, and visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>Add service</span>
        </button>
      </div>

      {services.length === 0 ? (
        <div className="p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-4">
          <h2 className="font-heading text-[20px] font-semibold">
            Initialize editable services in Firestore
          </h2>
          <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD] max-w-2xl">
            The public website currently displays your 7 starter services priced
            as &ldquo;Free quote&rdquo;. Load them into Firestore now so you can
            edit descriptions, prices, or visibility anytime.
          </p>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium disabled:opacity-60"
          >
            {seeding && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Load 7 default services into database</span>
          </button>
        </div>
      ) : (
        <div className="rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EAEE] dark:border-[#232830] text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
                <th className="py-4 px-5">Service</th>
                <th className="py-4 px-5">Pricing</th>
                <th className="py-4 px-5">Home visit</th>
                <th className="py-4 px-5">Visibility</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAEE] dark:divide-[#232830] text-[15px]">
              {services.map((s) => (
                <tr key={s.id}>
                  <td className="py-4 px-5">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                      {s.category}
                    </p>
                  </td>
                  <td className="py-4 px-5 tabular-nums">
                    {s.pricingType === 'from_price' && s.fromPriceUsd !== null
                      ? `From $${s.fromPriceUsd}`
                      : 'Free quote'}
                  </td>
                  <td className="py-4 px-5 text-[#5F6673] dark:text-[#9AA1AD]">
                    {s.homeServiceAvailable ? 'Yes' : 'Workshop only'}
                  </td>
                  <td className="py-4 px-5">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(s)}
                      className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0B2D48] dark:text-[#7CC0F5]"
                    >
                      {s.visible ? (
                        <>
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-4 h-4 text-[#5F6673]" strokeWidth={1.5} />
                          <span className="text-[#5F6673]">Hidden</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] mr-2"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] text-[#B91C1C] dark:text-[#F87171]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(isCreating || editing) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-[640px] max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heading text-[22px] font-semibold">
                {editing ? 'Edit service' : 'Add service'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="w-10 h-10 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Service name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Solar Installations"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Solar & Power"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[14px] font-medium">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Pricing mode
                  </label>
                  <select
                    value={pricingType}
                    onChange={(e) =>
                      setPricingType(
                        e.target.value as 'free_quote' | 'from_price',
                      )
                    }
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  >
                    <option value="free_quote">Free quote</option>
                    <option value="from_price">From $X</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    From price (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={pricingType !== 'from_price'}
                    value={fromPriceUsd}
                    onChange={(e) => setFromPriceUsd(e.target.value)}
                    placeholder="e.g. 25"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] tabular-nums disabled:opacity-40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Display order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2.5 text-[15px]">
                  <input
                    type="checkbox"
                    checked={homeServiceAvailable}
                    onChange={(e) => setHomeServiceAvailable(e.target.checked)}
                    className="w-4 h-4 accent-[#0B2D48]"
                  />
                  <span>Home visit available</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-[15px]">
                  <input
                    type="checkbox"
                    checked={visible}
                    onChange={(e) => setVisible(e.target.checked)}
                    className="w-4 h-4 accent-[#0B2D48]"
                  />
                  <span>Visible on public website</span>
                </label>
              </div>

              {error && (
                <p role="alert" className="text-[14px] text-[#B91C1C] dark:text-[#F87171]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E8EAEE] dark:border-[#232830]">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-12 px-5 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] text-[15px] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save service</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
