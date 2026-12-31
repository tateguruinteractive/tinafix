import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  firestoreCommit,
  generateDocId,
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

const sellOfferSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  whatsappNumber: z.string().trim().min(6).max(32),
  country: z.string().trim().min(2).max(80),
  deviceType: z.string().trim().min(2).max(80),
  brand: z.string().trim().min(1).max(80),
  modelName: z.string().trim().min(1).max(120),
  condition: z.string().trim().min(2).max(80),
  askingPriceUsd: z.number().min(0).max(1000000),
  description: z.string().trim().min(5).max(2000),
  collectionAddress: z.string().trim().min(3).max(300),
  preferredContact: z.enum(['WhatsApp', 'Call']),
  photos: z.array(photoSchema).max(4).optional().default([]),
  website: z.string().optional().default(''), // Honeypot
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limitCheck = checkRateLimit(`sell:${ip}`, 6, 10 * 60 * 1000);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions. Please wait ${limitCheck.retryAfterSec} seconds and try again.`,
        },
        { status: 429 },
      );
    }

    const body = await req.json();
    const parsed = sellOfferSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please check the required fields and try again.',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    if (data.website.trim().length > 0) {
      return NextResponse.json(
        { error: 'Submission could not be verified.' },
        { status: 400 },
      );
    }

    const offerId = generateDocId('sell');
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
          ownerCollection: 'sellOffers',
          parentId: offerId,
          isPublic: false,
        },
        serverTimeFields: ['createdAt'],
        exists: false,
      });
    }

    writes.push({
      collection: 'sellOffers',
      docId: offerId,
      fields: {
        customerName: data.customerName,
        whatsappNumber: data.whatsappNumber,
        country: data.country,
        deviceType: data.deviceType,
        brand: data.brand,
        modelName: data.modelName,
        condition: data.condition,
        askingPriceUsd: data.askingPriceUsd,
        description: data.description,
        collectionAddress: data.collectionAddress,
        preferredContact: data.preferredContact,
        photoIds,
        status: 'New',
        adminNotes: '',
      },
      serverTimeFields: ['createdAt', 'updatedAt'],
      exists: false,
    });

    await firestoreCommit(writes);

    return NextResponse.json({ offerId }, { status: 201 });
  } catch (err) {
    console.error('POST /api/sell-offers error:', err);
    return NextResponse.json(
      {
        error:
          'We could not submit your offer right now. Please try again or contact us on WhatsApp.',
      },
      { status: 500 },
    );
  }
}
