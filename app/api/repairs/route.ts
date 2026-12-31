import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  firestoreCommit,
  generateDocId,
  generateTrackingCode,
  getClientIp,
  type CommitWriteOp,
} from '@/lib/server/firestore-rest';

const photoSchema = z.object({
  dataUrl: z
    .string()
    .min(20)
    .max(300000)
    .regex(/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/),
  mimeType: z.enum(['image/jpeg', 'image/webp', 'image/png']),
  sizeBytes: z.number().int().positive().max(204800),
});

const repairSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  whatsappNumber: z.string().trim().min(6).max(32),
  country: z.string().trim().min(2).max(80),
  deviceType: z.string().trim().min(2).max(80),
  brand: z.string().trim().min(1).max(80),
  modelNumber: z.string().trim().max(100).optional().default(''),
  problemDescription: z.string().trim().min(5).max(2000),
  preferredContact: z.enum(['WhatsApp', 'Call']),
  serviceMethod: z.enum([
    'Drop-off',
    'Free collection',
    'Home service',
    'Shipping from abroad',
  ]),
  collectionAddress: z.string().trim().max(300).optional().default(''),
  photos: z.array(photoSchema).max(4).optional().default([]),
  website: z.string().optional().default(''), // Honeypot field
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limitCheck = checkRateLimit(`repairs:${ip}`, 6, 10 * 60 * 1000);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${limitCheck.retryAfterSec} seconds and try again.`,
        },
        { status: 429 },
      );
    }

    const body = await req.json();
    const parsed = repairSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please check the highlighted form fields and try again.',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;

    // Honeypot check: silently reject automated spam bots
    if (data.website.trim().length > 0) {
      return NextResponse.json(
        { error: 'Submission could not be verified.' },
        { status: 400 },
      );
    }

    if (
      (data.serviceMethod === 'Free collection' ||
        data.serviceMethod === 'Home service') &&
      data.collectionAddress.trim().length < 3
    ) {
      return NextResponse.json(
        { error: 'Please provide your address for collection or home service.' },
        { status: 400 },
      );
    }

    const requestId = generateDocId('rep');
    const trackingCode = generateTrackingCode();
    const photoIds: string[] = [];
    const writes: CommitWriteOp[] = [];

    for (const photo of data.photos) {
      const photoId = generateDocId('pho');
      photoIds.push(photoId);
      writes.push({
        collection: 'photos',
        docId: photoId,
        fields: {
          dataUrl: photo.dataUrl,
          mimeType: photo.mimeType,
          sizeBytes: photo.sizeBytes,
          ownerCollection: 'repairRequests',
          parentId: requestId,
          isPublic: false,
        },
        serverTimeFields: ['createdAt'],
        exists: false,
      });
    }

    // Create PII-free tracking record first in the same atomic commit
    writes.push({
      collection: 'tracking',
      docId: trackingCode,
      fields: {
        trackingCode,
        deviceType: data.deviceType,
        brand: data.brand,
        modelNumber: data.modelNumber,
        serviceMethod: data.serviceMethod,
        status: 'Received',
        quoteAmountUsd: null,
        quoteNote: '',
        quoteDecision: 'pending',
        expectedDate: '',
      },
      serverTimeFields: ['createdAt', 'updatedAt'],
      exists: false,
    });

    // Create private repair request record containing customer PII
    writes.push({
      collection: 'repairRequests',
      docId: requestId,
      fields: {
        trackingCode,
        customerName: data.customerName,
        whatsappNumber: data.whatsappNumber,
        country: data.country,
        deviceType: data.deviceType,
        brand: data.brand,
        modelNumber: data.modelNumber,
        problemDescription: data.problemDescription,
        photoIds,
        preferredContact: data.preferredContact,
        serviceMethod: data.serviceMethod,
        collectionAddress: data.collectionAddress,
        status: 'Received',
        quoteAmountUsd: null,
        quoteNote: '',
        quoteDecision: 'pending',
        internalNotes: '',
        expectedDate: '',
        source: 'web',
      },
      serverTimeFields: ['createdAt', 'updatedAt'],
      exists: false,
    });

    await firestoreCommit(writes);

    return NextResponse.json(
      {
        requestId,
        trackingCode,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('POST /api/repairs error:', err);
    return NextResponse.json(
      {
        error:
          'We could not save your repair request right now. Please try again or reach us on WhatsApp.',
      },
      { status: 500 },
    );
  }
}
