'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { DEFAULT_SERVICES, DEFAULT_SETTINGS } from './defaults';
import type {
  CompressedPhotoInput,
  NotificationLogItem,
  PhotoDoc,
  ProductItem,
  PublicSettings,
  RepairRequestItem,
  SellOfferItem,
  ServiceItem,
  TrackingRecord,
} from './types';

function tsToIso(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return undefined;
}

export async function fetchPublicSettings(): Promise<PublicSettings> {
  const path = 'settings/public';
  try {
    const snap = await getDoc(doc(db, 'settings', 'public'));
    if (!snap.exists()) {
      return DEFAULT_SETTINGS;
    }
    const d = snap.data();
    return {
      businessName: d.businessName || DEFAULT_SETTINGS.businessName,
      phone: d.phone || DEFAULT_SETTINGS.phone,
      whatsapp: d.whatsapp || DEFAULT_SETTINGS.whatsapp,
      address: d.address || DEFAULT_SETTINGS.address,
      landmark: d.landmark ?? DEFAULT_SETTINGS.landmark,
      contactPerson: d.contactPerson ?? DEFAULT_SETTINGS.contactPerson,
      tagline: d.tagline || DEFAULT_SETTINGS.tagline,
      heroHeadline: d.heroHeadline || DEFAULT_SETTINGS.heroHeadline,
      heroSubheading: d.heroSubheading || DEFAULT_SETTINGS.heroSubheading,
      hours: d.hours || DEFAULT_SETTINGS.hours,
      internationalNote: d.internationalNote ?? DEFAULT_SETTINGS.internationalNote,
      warrantyNote: d.warrantyNote ?? '',
      faq: Array.isArray(d.faq) ? d.faq : DEFAULT_SETTINGS.faq,
      updatedAt: tsToIso(d.updatedAt),
    };
  } catch (err) {
    console.warn('Using default settings (Firestore read error):', err);
    return DEFAULT_SETTINGS;
  }
}

export async function savePublicSettings(settings: PublicSettings): Promise<void> {
  const path = 'settings/public';
  try {
    await setDoc(doc(db, 'settings', 'public'), {
      businessName: settings.businessName.trim().slice(0, 120),
      phone: settings.phone.trim().slice(0, 32),
      whatsapp: settings.whatsapp.trim().slice(0, 32),
      address: settings.address.trim().slice(0, 240),
      landmark: settings.landmark.trim().slice(0, 160),
      contactPerson: settings.contactPerson.trim().slice(0, 100),
      tagline: settings.tagline.trim().slice(0, 200),
      heroHeadline: settings.heroHeadline.trim().slice(0, 160),
      heroSubheading: settings.heroSubheading.trim().slice(0, 360),
      hours: settings.hours.trim().slice(0, 240),
      internationalNote: settings.internationalNote.trim().slice(0, 600),
      warrantyNote: settings.warrantyNote.trim().slice(0, 600),
      faq: settings.faq.slice(0, 20).map((f) => ({
        question: f.question.trim().slice(0, 240),
        answer: f.answer.trim().slice(0, 1000),
      })),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchPublicServices(): Promise<{
  services: ServiceItem[];
  fromDatabase: boolean;
}> {
  const path = 'services';
  try {
    const q = query(
      collection(db, path),
      where('visible', '==', true),
      limit(50),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { services: DEFAULT_SERVICES, fromDatabase: false };
    }
    const items: ServiceItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        slug: data.slug,
        category: data.category,
        description: data.description,
        pricingType: data.pricingType,
        fromPriceUsd: data.fromPriceUsd ?? null,
        homeServiceAvailable: Boolean(data.homeServiceAvailable),
        visible: Boolean(data.visible),
        sortOrder: Number(data.sortOrder ?? 0),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    return { services: items, fromDatabase: true };
  } catch (err) {
    console.warn('Falling back to default services:', err);
    return { services: DEFAULT_SERVICES, fromDatabase: false };
  }
}

export async function fetchAllServicesAdmin(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items: ServiceItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        slug: data.slug,
        category: data.category,
        description: data.description,
        pricingType: data.pricingType,
        fromPriceUsd: data.fromPriceUsd ?? null,
        homeServiceAvailable: Boolean(data.homeServiceAvailable),
        visible: Boolean(data.visible),
        sortOrder: Number(data.sortOrder ?? 0),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function seedDefaultServicesAdmin(): Promise<void> {
  const path = 'services';
  try {
    const batch = writeBatch(db);
    for (const s of DEFAULT_SERVICES) {
      const ref = doc(db, path, s.id);
      batch.set(ref, {
        name: s.name,
        slug: s.slug,
        category: s.category,
        description: s.description,
        pricingType: s.pricingType,
        fromPriceUsd: s.fromPriceUsd,
        homeServiceAvailable: s.homeServiceAvailable,
        visible: s.visible,
        sortOrder: s.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveServiceAdmin(
  service: Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const path = 'services';
  const id = existingId || `srv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const ref = doc(db, path, id);
  try {
    if (existingId) {
      await updateDoc(ref, {
        name: service.name.trim().slice(0, 100),
        slug: service.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 100),
        category: service.category.trim().slice(0, 60),
        description: service.description.trim().slice(0, 600),
        pricingType: service.pricingType,
        fromPriceUsd: service.pricingType === 'from_price' ? Number(service.fromPriceUsd ?? 0) : null,
        homeServiceAvailable: Boolean(service.homeServiceAvailable),
        visible: Boolean(service.visible),
        sortOrder: Number(service.sortOrder ?? 1),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        name: service.name.trim().slice(0, 100),
        slug: service.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 100),
        category: service.category.trim().slice(0, 60),
        description: service.description.trim().slice(0, 600),
        pricingType: service.pricingType,
        fromPriceUsd: service.pricingType === 'from_price' ? Number(service.fromPriceUsd ?? 0) : null,
        homeServiceAvailable: Boolean(service.homeServiceAvailable),
        visible: Boolean(service.visible),
        sortOrder: Number(service.sortOrder ?? 1),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, `${path}/${id}`);
  }
}

export async function deleteServiceAdmin(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchProducts(): Promise<ProductItem[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', ['Available', 'Reserved', 'Sold']),
      limit(100),
    );
    const snap = await getDocs(q);
    const list: ProductItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        modelName: data.modelName,
        modelVersion: data.modelVersion || '',
        category: data.category,
        priceUsd: Number(data.priceUsd ?? 0),
        status: data.status,
        condition: data.condition,
        description: data.description,
        photoIds: Array.isArray(data.photoIds) ? data.photoIds : [],
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
    list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchProductById(productId: string): Promise<ProductItem | null> {
  const path = `products/${productId}`;
  try {
    const snap = await getDoc(doc(db, 'products', productId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      modelName: data.modelName,
      modelVersion: data.modelVersion || '',
      category: data.category,
      priceUsd: Number(data.priceUsd ?? 0),
      status: data.status,
      condition: data.condition,
      description: data.description,
      photoIds: Array.isArray(data.photoIds) ? data.photoIds : [],
      createdAt: tsToIso(data.createdAt),
      updatedAt: tsToIso(data.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

const photoMemoryCache = new Map<string, PhotoDoc>();

export async function fetchPhotosByIds(photoIds: string[]): Promise<PhotoDoc[]> {
  if (!photoIds || photoIds.length === 0) return [];
  const results = await Promise.all(
    photoIds.map(async (id) => {
      if (photoMemoryCache.has(id)) {
        return photoMemoryCache.get(id)!;
      }
      try {
        const snap = await getDoc(doc(db, 'photos', id));
        if (!snap.exists()) return null;
        const d = snap.data();
        const item: PhotoDoc = {
          id: snap.id,
          dataUrl: d.dataUrl,
          mimeType: d.mimeType,
          sizeBytes: Number(d.sizeBytes),
          ownerCollection: d.ownerCollection,
          parentId: d.parentId,
          isPublic: Boolean(d.isPublic),
          createdAt: tsToIso(d.createdAt),
        };
        photoMemoryCache.set(id, item);
        return item;
      } catch (err) {
        console.warn(`Could not load photo ${id}:`, err);
        return null;
      }
    }),
  );
  return results.filter((p): p is PhotoDoc => p !== null);
}

export async function uploadProductPhotoAdmin(
  productId: string,
  photo: CompressedPhotoInput,
): Promise<string> {
  const photoId = `pho_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `photos/${photoId}`;
  try {
    await setDoc(doc(db, 'photos', photoId), {
      dataUrl: photo.dataUrl,
      mimeType: photo.mimeType,
      sizeBytes: photo.sizeBytes,
      ownerCollection: 'products',
      parentId: productId,
      isPublic: true,
      createdAt: serverTimestamp(),
    });
    return photoId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deletePhotoAdmin(photoId: string): Promise<void> {
  const path = `photos/${photoId}`;
  try {
    await deleteDoc(doc(db, 'photos', photoId));
    photoMemoryCache.delete(photoId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveProductAdmin(
  product: Omit<ProductItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
  newDocId?: string,
): Promise<string> {
  const id = existingId || newDocId || `prd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `products/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'products', id), {
        modelName: product.modelName.trim().slice(0, 120),
        modelVersion: product.modelVersion.trim().slice(0, 120),
        category: product.category.trim().slice(0, 60),
        priceUsd: Number(product.priceUsd),
        status: product.status,
        condition: product.condition.trim().slice(0, 80),
        description: product.description.trim().slice(0, 2000),
        photoIds: product.photoIds.slice(0, 8),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'products', id), {
        modelName: product.modelName.trim().slice(0, 120),
        modelVersion: product.modelVersion.trim().slice(0, 120),
        category: product.category.trim().slice(0, 60),
        priceUsd: Number(product.priceUsd),
        status: product.status,
        condition: product.condition.trim().slice(0, 80),
        description: product.description.trim().slice(0, 2000),
        photoIds: product.photoIds.slice(0, 8),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProductAdmin(product: ProductItem): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'products', product.id));
    for (const pid of product.photoIds) {
      batch.delete(doc(db, 'photos', pid));
      photoMemoryCache.delete(pid);
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchTrackingRecord(
  rawCode: string,
): Promise<TrackingRecord | null> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9-]{16,32}$/.test(code)) {
    return null;
  }
  const path = `tracking/${code}`;
  try {
    const snap = await getDoc(doc(db, 'tracking', code));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      trackingCode: d.trackingCode,
      deviceType: d.deviceType,
      brand: d.brand,
      modelNumber: d.modelNumber || '',
      serviceMethod: d.serviceMethod,
      status: d.status,
      quoteAmountUsd: d.quoteAmountUsd ?? null,
      quoteNote: d.quoteNote || '',
      quoteDecision: d.quoteDecision || 'pending',
      expectedDate: d.expectedDate || '',
      createdAt: tsToIso(d.createdAt),
      updatedAt: tsToIso(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchRepairRequestsAdmin(): Promise<RepairRequestItem[]> {
  const path = 'repairRequests';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(150),
    );
    const snap = await getDocs(q);
    const trackingSnap = await getDocs(query(collection(db, 'tracking'), limit(150)));
    const trackingMap = new Map<string, Record<string, unknown>>();
    for (const td of trackingSnap.docs) {
      trackingMap.set(td.id, td.data());
    }

    return snap.docs.map((d) => {
      const data = d.data();
      const liveTracking = trackingMap.get(data.trackingCode);
      // Reflect customer's server-submitted quote response from /tracking if ahead of repairRequests
      let status = data.status;
      let quoteDecision = data.quoteDecision || 'pending';
      if (
        liveTracking &&
        quoteDecision === 'pending' &&
        (liveTracking.quoteDecision === 'approved' ||
          liveTracking.quoteDecision === 'declined')
      ) {
        quoteDecision = liveTracking.quoteDecision as 'approved' | 'declined';
        if (liveTracking.quoteDecision === 'approved' && status === 'Quoted') {
          status = 'Approved';
        }
      }

      return {
        id: d.id,
        trackingCode: data.trackingCode,
        customerName: data.customerName,
        whatsappNumber: data.whatsappNumber,
        country: data.country,
        deviceType: data.deviceType,
        brand: data.brand,
        modelNumber: data.modelNumber || '',
        problemDescription: data.problemDescription,
        photoIds: Array.isArray(data.photoIds) ? data.photoIds : [],
        preferredContact: data.preferredContact,
        serviceMethod: data.serviceMethod,
        collectionAddress: data.collectionAddress || '',
        status,
        quoteAmountUsd: data.quoteAmountUsd ?? null,
        quoteNote: data.quoteNote || '',
        quoteDecision,
        internalNotes: data.internalNotes || '',
        expectedDate: data.expectedDate || '',
        source: data.source || 'web',
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

function generateClientTrackingCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  let body = '';
  for (let i = 0; i < 16; i++) {
    body += alphabet[arr[i] % alphabet.length];
  }
  return `TFX-${body}`;
}

export interface WalkInJobInput {
  customerName: string;
  whatsappNumber: string;
  country: string;
  deviceType: string;
  brand: string;
  modelNumber: string;
  problemDescription: string;
  preferredContact: 'WhatsApp' | 'Call';
  serviceMethod: 'Drop-off' | 'Free collection' | 'Home service' | 'Shipping from abroad';
  collectionAddress: string;
  expectedDate: string;
  internalNotes: string;
}

export async function createWalkInJobsAdmin(
  jobs: WalkInJobInput[],
): Promise<{ id: string; trackingCode: string }[]> {
  const path = 'repairRequests';
  try {
    const batch = writeBatch(db);
    const created: { id: string; trackingCode: string }[] = [];

    for (const job of jobs) {
      const id = `rep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      const trackingCode = generateClientTrackingCode();
      created.push({ id, trackingCode });

      batch.set(doc(db, 'tracking', trackingCode), {
        trackingCode,
        deviceType: job.deviceType.trim().slice(0, 80),
        brand: job.brand.trim().slice(0, 80),
        modelNumber: job.modelNumber.trim().slice(0, 100),
        serviceMethod: job.serviceMethod,
        status: 'Received',
        quoteAmountUsd: null,
        quoteNote: '',
        quoteDecision: 'pending',
        expectedDate: job.expectedDate.trim().slice(0, 40),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'repairRequests', id), {
        trackingCode,
        customerName: job.customerName.trim().slice(0, 120),
        whatsappNumber: job.whatsappNumber.trim().slice(0, 32),
        country: (job.country || 'Zimbabwe').trim().slice(0, 80),
        deviceType: job.deviceType.trim().slice(0, 80),
        brand: job.brand.trim().slice(0, 80),
        modelNumber: job.modelNumber.trim().slice(0, 100),
        problemDescription: job.problemDescription.trim().slice(0, 2000),
        photoIds: [],
        preferredContact: job.preferredContact,
        serviceMethod: job.serviceMethod,
        collectionAddress: job.collectionAddress.trim().slice(0, 300),
        status: 'Received',
        quoteAmountUsd: null,
        quoteNote: '',
        quoteDecision: 'pending',
        internalNotes: job.internalNotes.trim().slice(0, 2000),
        expectedDate: job.expectedDate.trim().slice(0, 40),
        source: 'walk_in',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateRepairJobAdmin(
  job: RepairRequestItem,
  updates: {
    status: RepairRequestItem['status'];
    quoteAmountUsd: number | null;
    quoteNote: string;
    quoteDecision: RepairRequestItem['quoteDecision'];
    internalNotes: string;
    expectedDate: string;
  },
): Promise<void> {
  const path = `repairRequests/${job.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'repairRequests', job.id), {
      status: updates.status,
      quoteAmountUsd: updates.quoteAmountUsd,
      quoteNote: updates.quoteNote.trim().slice(0, 500),
      quoteDecision: updates.quoteDecision,
      internalNotes: updates.internalNotes.trim().slice(0, 2000),
      expectedDate: updates.expectedDate.trim().slice(0, 40),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'tracking', job.trackingCode), {
      status: updates.status,
      quoteAmountUsd: updates.quoteAmountUsd,
      quoteNote: updates.quoteNote.trim().slice(0, 500),
      quoteDecision: updates.quoteDecision,
      expectedDate: updates.expectedDate.trim().slice(0, 40),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchSellOffersAdmin(): Promise<SellOfferItem[]> {
  const path = 'sellOffers';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(150),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        customerName: data.customerName,
        whatsappNumber: data.whatsappNumber,
        country: data.country,
        deviceType: data.deviceType,
        brand: data.brand,
        modelName: data.modelName,
        condition: data.condition,
        askingPriceUsd: Number(data.askingPriceUsd ?? 0),
        description: data.description,
        collectionAddress: data.collectionAddress,
        preferredContact: data.preferredContact,
        photoIds: Array.isArray(data.photoIds) ? data.photoIds : [],
        status: data.status,
        adminNotes: data.adminNotes || '',
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateSellOfferAdmin(
  offerId: string,
  status: SellOfferItem['status'],
  adminNotes: string,
): Promise<void> {
  const path = `sellOffers/${offerId}`;
  try {
    await updateDoc(doc(db, 'sellOffers', offerId), {
      status,
      adminNotes: adminNotes.trim().slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchNotificationLogsAdmin(): Promise<NotificationLogItem[]> {
  const path = 'notificationLogs';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        requestId: data.requestId,
        trackingCode: data.trackingCode,
        recipientNumber: data.recipientNumber,
        channel: data.channel,
        status: data.status,
        templateName: data.templateName || '',
        providerMessageId: data.providerMessageId || '',
        errorMessage: data.errorMessage || '',
        sentByEmail: data.sentByEmail || '',
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function logManualWhatsAppOpenAdmin(params: {
  requestId: string;
  trackingCode: string;
  recipientNumber: string;
  sentByEmail: string;
}): Promise<void> {
  const logId = `nlog_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `notificationLogs/${logId}`;
  try {
    await setDoc(doc(db, 'notificationLogs', logId), {
      requestId: params.requestId,
      trackingCode: params.trackingCode,
      recipientNumber: params.recipientNumber.trim().slice(0, 32),
      channel: 'wa_me_manual',
      status: 'manual_link_opened',
      templateName: '',
      providerMessageId: '',
      errorMessage: '',
      sentByEmail: params.sentByEmail.slice(0, 120),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
