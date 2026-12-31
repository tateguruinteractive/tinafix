export type RepairStatus =
  | 'Received'
  | 'Assessing'
  | 'Quoted'
  | 'Approved'
  | 'Repairing'
  | 'Ready'
  | 'Delivered';

export const REPAIR_STATUSES: RepairStatus[] = [
  'Received',
  'Assessing',
  'Quoted',
  'Approved',
  'Repairing',
  'Ready',
  'Delivered',
];

export type ServiceMethod =
  | 'Drop-off'
  | 'Free collection'
  | 'Home service'
  | 'Shipping from abroad';

export const SERVICE_METHODS: ServiceMethod[] = [
  'Drop-off',
  'Free collection',
  'Home service',
  'Shipping from abroad',
];

export type PreferredContact = 'WhatsApp' | 'Call';
export type QuoteDecision = 'pending' | 'approved' | 'declined';
export type ProductStatus = 'Available' | 'Reserved' | 'Sold';
export type SellOfferStatus = 'New' | 'Reviewed' | 'Accepted' | 'Declined';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PublicSettings {
  businessName: string;
  phone: string;
  whatsapp: string;
  address: string;
  landmark: string;
  contactPerson: string;
  tagline: string;
  heroHeadline: string;
  heroSubheading: string;
  hours: string;
  internationalNote: string;
  warrantyNote: string;
  faq: FaqItem[];
  updatedAt?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  pricingType: 'free_quote' | 'from_price';
  fromPriceUsd: number | null;
  homeServiceAvailable: boolean;
  visible: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductItem {
  id: string;
  modelName: string;
  modelVersion: string;
  category: string;
  priceUsd: number;
  status: ProductStatus;
  condition: string;
  description: string;
  photoIds: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PhotoDoc {
  id: string;
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/webp' | 'image/png';
  sizeBytes: number;
  ownerCollection: 'products' | 'repairRequests' | 'sellOffers';
  parentId: string;
  isPublic: boolean;
  createdAt?: string;
}

export interface RepairRequestItem {
  id: string;
  trackingCode: string;
  customerName: string;
  whatsappNumber: string;
  country: string;
  deviceType: string;
  brand: string;
  modelNumber: string;
  problemDescription: string;
  photoIds: string[];
  preferredContact: PreferredContact;
  serviceMethod: ServiceMethod;
  collectionAddress: string;
  status: RepairStatus;
  quoteAmountUsd: number | null;
  quoteNote: string;
  quoteDecision: QuoteDecision;
  internalNotes: string;
  expectedDate: string;
  source: 'web' | 'walk_in';
  createdAt?: string;
  updatedAt?: string;
}

export interface TrackingRecord {
  trackingCode: string;
  deviceType: string;
  brand: string;
  modelNumber: string;
  serviceMethod: ServiceMethod;
  status: RepairStatus;
  quoteAmountUsd: number | null;
  quoteNote: string;
  quoteDecision: QuoteDecision;
  expectedDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SellOfferItem {
  id: string;
  customerName: string;
  whatsappNumber: string;
  country: string;
  deviceType: string;
  brand: string;
  modelName: string;
  condition: string;
  askingPriceUsd: number;
  description: string;
  collectionAddress: string;
  preferredContact: PreferredContact;
  photoIds: string[];
  status: SellOfferStatus;
  adminNotes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationLogItem {
  id: string;
  requestId: string;
  trackingCode: string;
  recipientNumber: string;
  channel: 'whatsapp_cloud_api' | 'wa_me_manual';
  status: 'sent' | 'failed' | 'manual_link_opened';
  templateName: string;
  providerMessageId: string;
  errorMessage: string;
  sentByEmail: string;
  createdAt?: string;
}

export interface CompressedPhotoInput {
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/webp' | 'image/png';
  sizeBytes: number;
}
