'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  deletePhotoAdmin,
  deleteProductAdmin,
  fetchPhotosByIds,
  saveProductAdmin,
  uploadProductPhotoAdmin,
} from '@/lib/firestore-client';
import { PRODUCT_CATEGORIES, PRODUCT_CONDITIONS } from '@/lib/defaults';
import type { ProductItem, ProductStatus } from '@/lib/types';
import { PhotoUploader, type UploadedPhotoItem } from '../PhotoUploader';

interface AdminProductsProps {
  products: ProductItem[];
  onRefresh: () => Promise<void>;
}

export function AdminProducts({ products, onRefresh }: AdminProductsProps) {
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [modelName, setModelName] = useState('');
  const [modelVersion, setModelVersion] = useState('');
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [priceUsd, setPriceUsd] = useState('');
  const [status, setStatus] = useState<ProductStatus>('Available');
  const [condition, setCondition] = useState(PRODUCT_CONDITIONS[2]);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<UploadedPhotoItem[]>([]);
  const [originalPhotoIds, setOriginalPhotoIds] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setIsCreating(true);
    setModelName('');
    setModelVersion('');
    setCategory(PRODUCT_CATEGORIES[0]);
    setPriceUsd('');
    setStatus('Available');
    setCondition(PRODUCT_CONDITIONS[2]);
    setDescription('');
    setPhotos([]);
    setOriginalPhotoIds([]);
    setError(null);
  };

  const openEdit = async (product: ProductItem) => {
    setEditing(product);
    setIsCreating(false);
    setModelName(product.modelName);
    setModelVersion(product.modelVersion);
    setCategory(product.category);
    setPriceUsd(String(product.priceUsd));
    setStatus(product.status);
    setCondition(product.condition);
    setDescription(product.description);
    setOriginalPhotoIds(product.photoIds);
    setError(null);

    if (product.photoIds.length > 0) {
      const loaded = await fetchPhotosByIds(product.photoIds);
      const map = new Map(loaded.map((p) => [p.id, p]));
      const ordered: UploadedPhotoItem[] = product.photoIds
        .map((id) => map.get(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((p) => ({
          localId: p.id,
          existingPhotoId: p.id,
          dataUrl: p.dataUrl,
          mimeType: p.mimeType,
          sizeBytes: p.sizeBytes,
        }));
      setPhotos(ordered);
    } else {
      setPhotos([]);
    }
  };

  useEffect(() => {
    // Keep editing modal state clean if unmounted
  }, []);

  const closeModal = () => {
    setEditing(null);
    setIsCreating(false);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (modelName.trim().length < 2) {
      setError('Please enter the model name.');
      return;
    }
    const price = Number(priceUsd);
    if (priceUsd.trim() === '' || Number.isNaN(price) || price < 0) {
      setError('Please enter a valid price in USD.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please enter a brief product description.');
      return;
    }

    setSaving(true);
    try {
      const targetId =
        editing?.id ||
        `prd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

      // Upload newly added photos while preserving exact reordered sequence
      const nextPhotoIds: string[] = [];
      for (const item of photos) {
        if (item.existingPhotoId) {
          nextPhotoIds.push(item.existingPhotoId);
        } else {
          const uploadedId = await uploadProductPhotoAdmin(targetId, {
            dataUrl: item.dataUrl,
            mimeType: item.mimeType,
            sizeBytes: item.sizeBytes,
          });
          nextPhotoIds.push(uploadedId);
        }
      }

      // Remove photos deleted by admin
      const removedIds = originalPhotoIds.filter(
        (id) => !nextPhotoIds.includes(id),
      );
      for (const removedId of removedIds) {
        await deletePhotoAdmin(removedId).catch(() => {});
      }

      await saveProductAdmin(
        {
          modelName,
          modelVersion,
          category,
          priceUsd: price,
          status,
          condition,
          description,
          photoIds: nextPhotoIds,
        },
        editing ? editing.id : undefined,
        editing ? undefined : targetId,
      );

      await onRefresh();
      closeModal();
    } catch {
      setError('Could not save product. Please check your permissions and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (
    product: ProductItem,
    nextStatus: ProductStatus,
  ) => {
    try {
      await saveProductAdmin(
        {
          modelName: product.modelName,
          modelVersion: product.modelVersion,
          category: product.category,
          priceUsd: product.priceUsd,
          status: nextStatus,
          condition: product.condition,
          description: product.description,
          photoIds: product.photoIds,
        },
        product.id,
      );
      await onRefresh();
    } catch {
      // Handled by Firestore error wrapper
    }
  };

  const handleDelete = async (product: ProductItem) => {
    setDeletingId(product.id);
    try {
      await deleteProductAdmin(product);
      await onRefresh();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-[28px] sm:text-[32px] font-semibold">
            Shop products
          </h1>
          <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
            Add devices for sale, reorder gallery photos, and update stock
            status.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>Add product</span>
        </button>
      </div>

      {products.length === 0 ? (
        <div className="p-10 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-center space-y-4">
          <p className="text-[16px] font-medium">The shop is currently empty</p>
          <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
            Add your first inspected device with photos and USD pricing.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white text-[15px] font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Add first device</span>
          </button>
        </div>
      ) : (
        <div className="rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EAEE] dark:border-[#232830] text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
                <th className="py-4 px-5">Device</th>
                <th className="py-4 px-5">Category</th>
                <th className="py-4 px-5">Price (USD)</th>
                <th className="py-4 px-5">Photos</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAEE] dark:divide-[#232830] text-[15px]">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="py-4 px-5">
                    <p className="font-medium text-[#0F1115] dark:text-[#F4F5F7]">
                      {product.modelName}
                    </p>
                    {product.modelVersion && (
                      <p className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD]">
                        {product.modelVersion}
                      </p>
                    )}
                  </td>
                  <td className="py-4 px-5 text-[#5F6673] dark:text-[#9AA1AD]">
                    {product.category}
                  </td>
                  <td className="py-4 px-5 font-semibold tabular-nums">
                    ${product.priceUsd.toLocaleString('en-US')}
                  </td>
                  <td className="py-4 px-5 text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
                    {product.photoIds.length}
                  </td>
                  <td className="py-4 px-5">
                    <select
                      value={product.status}
                      onChange={(e) =>
                        handleQuickStatus(
                          product,
                          e.target.value as ProductStatus,
                        )
                      }
                      aria-label={`Status for ${product.modelName}`}
                      className="h-9 px-3 rounded-[8px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[14px]"
                    >
                      <option value="Available">Available</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Sold">Sold</option>
                    </select>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] mr-2"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === product.id}
                      onClick={() => handleDelete(product)}
                      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] text-[#B91C1C] dark:text-[#F87171] hover:bg-[#F7F8FA] dark:hover:bg-[#0B0D10] disabled:opacity-50"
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

      {/* Add / Edit Product Modal */}
      {(isCreating || editing) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-[740px] max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heading text-[22px] font-semibold">
                {editing ? 'Edit product' : 'Add product'}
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
                    Model name *
                  </label>
                  <input
                    type="text"
                    required
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    placeholder="e.g. Samsung 55-inch 4K Smart TV"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Model version
                  </label>
                  <input
                    type="text"
                    value={modelVersion}
                    onChange={(e) => setModelVersion(e.target.value)}
                    placeholder="e.g. UA55AU7000 · 2024"
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(e.target.value)}
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[14px] font-medium">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductStatus)}
                    className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                  >
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[14px] font-medium">
                  Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                >
                  {PRODUCT_CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[14px] font-medium">
                  Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key specs, bench test results, included accessories…"
                  className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
                />
              </div>

              <PhotoUploader
                photos={photos}
                onChange={setPhotos}
                maxPhotos={8}
                allowReorder
                label="Product photos (first photo is cover)"
                helperText="Upload up to 8 photos. Use left/right arrows to reorder. Compressed under 200 KB each."
              />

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
                  <span>{editing ? 'Save changes' : 'Create product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
