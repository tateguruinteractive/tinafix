/**
 * Phase 0 Security Rules Test Suite for Tinafix Electronics & Electricals.
 * Verifies the "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED
 * against firestore.rules when run with the Firebase Rules Unit Testing harness.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean; provider?: string } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Public cannot read customer PII in repairRequests',
    operation: 'get',
    path: '/repairRequests/req_001',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Public cannot list sellOffers PII',
    operation: 'list',
    path: '/sellOffers',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Public cannot enumerate tracking records',
    operation: 'list',
    path: '/tracking',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Public cannot read private customer photos',
    operation: 'get',
    path: '/photos/customer_photo_private',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Public cannot create public product photos',
    operation: 'create',
    path: '/photos/injected_prod_photo',
    auth: null,
    payload: {
      dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      mimeType: 'image/jpeg',
      sizeBytes: 1200,
      ownerCollection: 'products',
      parentId: 'prod_1',
      isPublic: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized photo rejected above 200KB limit',
    operation: 'create',
    path: '/photos/oversized_photo',
    auth: null,
    payload: {
      dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      mimeType: 'image/jpeg',
      sizeBytes: 350000,
      ownerCollection: 'repairRequests',
      parentId: 'req_1',
      isPublic: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow field injection rejected on repairRequests create',
    operation: 'create',
    path: '/repairRequests/req_shadow',
    auth: null,
    payload: {
      trackingCode: 'TFX-ABCDEF1234567890',
      customerName: 'Test User',
      whatsappNumber: '+263771234567',
      country: 'Zimbabwe',
      deviceType: 'TV',
      brand: 'Samsung',
      modelNumber: 'UA43T',
      problemDescription: 'No backlight when powering on.',
      photoIds: [],
      preferredContact: 'WhatsApp',
      serviceMethod: 'Drop-off',
      collectionAddress: '',
      status: 'Received',
      quoteAmountUsd: null,
      quoteNote: '',
      quoteDecision: 'pending',
      internalNotes: '',
      expectedDate: '',
      source: 'web',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'State shortcutting rejected on repairRequests create',
    operation: 'create',
    path: '/repairRequests/req_shortcut',
    auth: null,
    payload: {
      trackingCode: 'TFX-ABCDEF1234567891',
      status: 'Ready',
      quoteAmountUsd: 0,
      source: 'walk_in',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Orphaned repairRequest without matching tracking record rejected',
    operation: 'create',
    path: '/repairRequests/req_orphan',
    auth: null,
    payload: {
      trackingCode: 'TFX-ORPHAN1234567890',
      status: 'Received',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Non-admin cannot tamper with quoteAmountUsd on tracking update',
    operation: 'update',
    path: '/tracking/TFX-ABCDEF1234567890',
    auth: null,
    payload: {
      status: 'Approved',
      quoteDecision: 'approved',
      quoteAmountUsd: 1,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unverified spoofed email cannot write products',
    operation: 'create',
    path: '/products/spoof_prod',
    auth: {
      uid: 'attacker-uid',
      email: 'tateguruinteractive@gmail.com',
      email_verified: false,
      provider: 'google.com',
    },
    payload: {
      modelName: 'Spoofed TV',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Notification logs cannot be deleted even by admin',
    operation: 'delete',
    path: '/notificationLogs/log_001',
    auth: {
      uid: 'admin-uid',
      email: 'admin0707@example.com',
      email_verified: false,
      provider: 'password',
    },
    expected: 'PERMISSION_DENIED',
  },
];
