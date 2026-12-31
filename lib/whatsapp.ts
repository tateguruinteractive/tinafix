export function normalizePhoneForWhatsApp(raw: string): string {
  const cleaned = raw.trim().replace(/[^\d+]/g, '');
  if (!cleaned) return '263779506561';
  if (cleaned.startsWith('+')) {
    return cleaned.slice(1).replace(/\D/g, '');
  }
  if (cleaned.startsWith('00')) {
    return cleaned.slice(2).replace(/\D/g, '');
  }
  if (cleaned.startsWith('0') && cleaned.length >= 9 && cleaned.length <= 10) {
    return `263${cleaned.slice(1)}`;
  }
  return cleaned.replace(/\D/g, '');
}

export function formatPhoneForTel(raw: string): string {
  const digits = normalizePhoneForWhatsApp(raw);
  return `+${digits}`;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = normalizePhoneForWhatsApp(phone);
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildDeviceInquiryMessage(
  modelName: string,
  modelVersion: string,
  priceUsd: number,
): string {
  const title = modelVersion ? `${modelName} (${modelVersion})` : modelName;
  return `Hello Tinafix Electronics & Electricals, I would like to ask about the ${title} listed at $${priceUsd.toLocaleString('en-US')} USD.`;
}

export function buildTrackingShareMessage(
  trackingCode: string,
  deviceLabel: string,
): string {
  return `Hello Tinafix Electronics & Electricals, I just submitted a repair request for my ${deviceLabel}. My tracking code is ${trackingCode}.`;
}

export function buildReadyNotificationMessage(
  customerName: string,
  deviceLabel: string,
  trackingCode: string,
  address: string,
  quoteAmountUsd: number | null,
): string {
  const quoteLine =
    quoteAmountUsd !== null && quoteAmountUsd > 0
      ? ` Approved repair total: $${quoteAmountUsd.toFixed(2)} USD.`
      : '';
  return `Hello ${customerName}, your ${deviceLabel} (Tracking code: ${trackingCode}) is now Ready at Tinafix Electronics & Electricals.${quoteLine} You can collect at ${address} or reply here to arrange free delivery.`;
}
