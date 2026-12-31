import crypto from 'node:crypto';
import firebaseConfig from '@/firebase-applet-config.json';

const PROJECT_ID = firebaseConfig.projectId;
const DATABASE_ID = firebaseConfig.firestoreDatabaseId || '(default)';
const API_KEY = firebaseConfig.apiKey;

const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}`;
const DOCS_PREFIX = `projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;

// Sliding-window in-memory rate limiter per route+IP
const rateBucket = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = (rateBucket.get(key) || []).filter((ts) => ts > cutoff);
  if (existing.length >= maxRequests) {
    const oldest = existing[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBucket.set(key, existing);
    return { allowed: false, retryAfterSec };
  }
  existing.push(now);
  rateBucket.set(key, existing);
  if (rateBucket.size > 5000) {
    for (const [k, v] of rateBucket.entries()) {
      if (v.every((ts) => ts <= cutoff)) {
        rateBucket.delete(k);
      }
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return headers.get('x-real-ip')?.trim() || 'unknown';
}

export function generateTrackingCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(16);
  let body = '';
  for (let i = 0; i < 16; i++) {
    body += alphabet[bytes[i] % alphabet.length];
  }
  return `TFX-${body}`;
}

export function generateDocId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(10).toString('hex')}`;
}

type FirestoreValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { timestampValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields: Record<string, FirestoreValue> } };

export function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function toFirestoreFields(
  obj: Record<string, unknown>,
): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [k, v] of Object.entries(obj)) {
    fields[k] = toFirestoreValue(v);
  }
  return fields;
}

export function fromFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return null;
  if ('nullValue' in val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map((v) => fromFirestoreValue(v));
  }
  if ('mapValue' in val) {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      result[k] = fromFirestoreValue(v);
    }
    return result;
  }
  return null;
}

export function fromFirestoreDoc(docJson: {
  name?: string;
  fields?: Record<string, FirestoreValue>;
}): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(docJson.fields || {})) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

export function docPath(collection: string, docId: string): string {
  return `${DOCS_PREFIX}/${collection}/${docId}`;
}

export async function firestoreGetDoc(
  collection: string,
  docId: string,
  idToken?: string,
): Promise<Record<string, unknown> | null> {
  const url = `${FIRESTORE_BASE}/documents/${collection}/${encodeURIComponent(docId)}?key=${encodeURIComponent(API_KEY)}`;
  const headers: Record<string, string> = {};
  if (idToken) {
    headers['Authorization'] = `Bearer ${idToken}`;
  }
  const res = await fetch(url, { headers, cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Firestore GET failed (${res.status}): ${text}`);
  }
  const json = await res.json();
  return fromFirestoreDoc(json);
}

export interface CommitWriteOp {
  collection: string;
  docId: string;
  fields: Record<string, unknown>;
  serverTimeFields?: string[];
  updateMaskFields?: string[];
  exists?: boolean;
}

export async function firestoreCommit(
  writes: CommitWriteOp[],
  idToken?: string,
): Promise<void> {
  const url = `${FIRESTORE_BASE}/documents:commit?key=${encodeURIComponent(API_KEY)}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (idToken) {
    headers['Authorization'] = `Bearer ${idToken}`;
  }

  const body = {
    writes: writes.map((w) => {
      const writeObj: Record<string, unknown> = {
        update: {
          name: docPath(w.collection, w.docId),
          fields: toFirestoreFields(w.fields),
        },
      };
      if (w.updateMaskFields && w.updateMaskFields.length > 0) {
        writeObj.updateMask = { fieldPaths: w.updateMaskFields };
      }
      if (w.serverTimeFields && w.serverTimeFields.length > 0) {
        writeObj.updateTransforms = w.serverTimeFields.map((fieldPath) => ({
          fieldPath,
          setToServerValue: 'REQUEST_TIME',
        }));
      }
      if (typeof w.exists === 'boolean') {
        writeObj.currentDocument = { exists: w.exists };
      }
      return writeObj;
    }),
  };

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Firestore commit failed (${res.status}): ${text}`);
  }
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  providerIds: string[];
}

export async function verifyFirebaseIdToken(
  idToken: string,
): Promise<VerifiedFirebaseUser | null> {
  if (!idToken || idToken.length < 20) return null;
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const json = await res.json();
  const user = json?.users?.[0];
  if (!user?.localId) return null;

  const providerIds: string[] = Array.isArray(user.providerUserInfo)
    ? user.providerUserInfo.map((p: { providerId?: string }) => p.providerId || '')
    : [];
  if (user.passwordHash) {
    providerIds.push('password');
  }

  return {
    uid: user.localId,
    email: user.email || '',
    emailVerified: Boolean(user.emailVerified),
    providerIds,
  };
}

export async function verifyAdminCaller(
  idToken: string,
): Promise<VerifiedFirebaseUser | null> {
  const user = await verifyFirebaseIdToken(idToken);
  if (!user) return null;

  const isPasswordAdmin =
    user.email === 'admin0707@example.com' && user.providerIds.includes('password');
  const isVerifiedOwner =
    user.email === 'tateguruinteractive@gmail.com' && user.emailVerified;

  if (isPasswordAdmin || isVerifiedOwner) {
    return user;
  }

  // Fallback: check /admins/{uid} using the caller's own Bearer token
  try {
    const adminDoc = await firestoreGetDoc('admins', user.uid, idToken);
    if (adminDoc && adminDoc.role === 'admin') {
      return user;
    }
  } catch {
    return null;
  }

  return null;
}
