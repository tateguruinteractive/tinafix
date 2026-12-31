'use client';

import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { compressImageUnder200KB } from '@/lib/image-compress';
import type { CompressedPhotoInput } from '@/lib/types';

export interface UploadedPhotoItem extends CompressedPhotoInput {
  localId: string;
  existingPhotoId?: string;
}

interface PhotoUploaderProps {
  photos: UploadedPhotoItem[];
  onChange: (next: UploadedPhotoItem[]) => void;
  maxPhotos: number;
  allowReorder?: boolean;
  label?: string;
  helperText?: string;
}

export function PhotoUploader({
  photos,
  onChange,
  maxPhotos,
  allowReorder = false,
  label = 'Photos',
  helperText = 'Up to 4 photos. Compressed automatically in your browser under 200 KB each for fast mobile upload.',
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const remaining = maxPhotos - photos.length;
    if (remaining <= 0) {
      setError(`You can attach up to ${maxPhotos} photos.`);
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    setCompressing(true);
    const added: UploadedPhotoItem[] = [];

    try {
      for (const file of files) {
        const compressed = await compressImageUnder200KB(file);
        added.push({
          ...compressed,
          localId: `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        });
      }
      onChange([...photos, ...added]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not process one of the selected photos.',
      );
    } finally {
      setCompressing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const removeAt = (index: number) => {
    const next = [...photos];
    next.splice(index, 1);
    onChange(next);
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <label className="block text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7]">
          {label}
        </label>
        <span className="text-[13px] text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
          {photos.length} / {maxPhotos}
        </span>
      </div>
      <p className="text-[14px] leading-[1.55] text-[#5F6673] dark:text-[#9AA1AD]">
        {helperText}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        className="sr-only"
        id="tinafix-photo-upload-input"
      />

      {photos.length < maxPhotos && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={compressing}
          className="w-full h-14 px-5 rounded-[12px] border border-dashed border-[#CBD0D8] dark:border-[#323945] bg-[#F7F8FA] dark:bg-[#14171C] hover:border-[#0B2D48] dark:hover:border-[#7CC0F5] text-[15px] font-medium text-[#0F1115] dark:text-[#F4F5F7] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
        >
          {compressing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.5} />
              <span>Compressing photos…</span>
            </>
          ) : (
            <>
              <ImagePlus className="w-5 h-5" strokeWidth={1.5} />
              <span>Add photos</span>
            </>
          )}
        </button>
      )}

      {error && (
        <p role="alert" className="text-[14px] text-[#B91C1C] dark:text-[#F87171]">
          {error}
        </p>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          {photos.map((photo, idx) => (
            <div
              key={photo.localId}
              className="rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] overflow-hidden"
            >
              <div className="aspect-[4/3] bg-[#F7F8FA] dark:bg-[#14171C] overflow-hidden">
                <img
                  src={photo.dataUrl}
                  alt={`Uploaded photo ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5 flex items-center justify-between gap-1">
                <span className="text-[12px] text-[#5F6673] dark:text-[#9AA1AD] tabular-nums">
                  {Math.max(1, Math.round(photo.sizeBytes / 1024))} KB
                </span>
                <div className="flex items-center gap-1">
                  {allowReorder && (
                    <>
                      <button
                        type="button"
                        onClick={() => movePhoto(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move photo left"
                        className="p-1.5 rounded-md text-[#5F6673] hover:text-[#0F1115] dark:text-[#9AA1AD] dark:hover:text-[#F4F5F7] disabled:opacity-30"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePhoto(idx, 1)}
                        disabled={idx === photos.length - 1}
                        aria-label="Move photo right"
                        className="p-1.5 rounded-md text-[#5F6673] hover:text-[#0F1115] dark:text-[#9AA1AD] dark:hover:text-[#F4F5F7] disabled:opacity-30"
                      >
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => removeAt(idx)}
                    aria-label="Remove photo"
                    className="p-1.5 rounded-md text-[#5F6673] hover:text-[#B91C1C] dark:text-[#9AA1AD] dark:hover:text-[#F87171]"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
