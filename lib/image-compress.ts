'use client';

import type { CompressedPhotoInput } from './types';

const MAX_BYTES = 195 * 1024; // Strictly under 200 KB (204,800 bytes)
const MAX_DATA_URL_LENGTH = 285000;

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

export async function compressImageUnder200KB(
  file: File,
): Promise<CompressedPhotoInput> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser could not process this image.');
  }

  const maxDimensions = [1280, 1024, 840, 680, 520];
  const qualities = [0.82, 0.72, 0.62, 0.52, 0.42, 0.34];

  for (const maxDim of maxDimensions) {
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    canvas.width = width;
    canvas.height = height;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of qualities) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const sizeBytes = estimateBase64Bytes(dataUrl);
      if (sizeBytes <= MAX_BYTES && dataUrl.length <= MAX_DATA_URL_LENGTH) {
        return {
          dataUrl,
          mimeType: 'image/jpeg',
          sizeBytes,
        };
      }
    }
  }

  throw new Error(
    'This image is still over 200 KB after compression. Please try a smaller or cropped photo.',
  );
}
