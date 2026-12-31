import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  firestoreCommit,
  firestoreGetDoc,
  getClientIp,
} from '@/lib/server/firestore-rest';

const quoteResponseSchema = z.object({
  trackingCode: z
    .string()
    .trim()
    .min(16)
    .max(32)
    .regex(/^[A-Z0-9-]+$/),
  decision: z.enum(['approved', 'declined']),
  website: z.string().optional().default(''), // Honeypot
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limitCheck = checkRateLimit(`quote:${ip}`, 10, 10 * 60 * 1000);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${limitCheck.retryAfterSec} seconds and try again.`,
        },
        { status: 429 },
      );
    }

    const body = await req.json();
    const parsed = quoteResponseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid tracking code or quote decision.' },
        { status: 400 },
      );
    }

    const { trackingCode, decision, website } = parsed.data;
    if (website.trim().length > 0) {
      return NextResponse.json(
        { error: 'Request could not be verified.' },
        { status: 400 },
      );
    }

    const existing = await firestoreGetDoc('tracking', trackingCode);
    if (!existing) {
      return NextResponse.json(
        { error: 'Repair tracking record not found.' },
        { status: 404 },
      );
    }

    if (existing.status !== 'Quoted' || existing.quoteDecision !== 'pending') {
      return NextResponse.json(
        {
          error:
            'This quote is no longer awaiting a response. Please contact Tinafix on WhatsApp if you need to make a change.',
        },
        { status: 409 },
      );
    }

    const nextStatus = decision === 'approved' ? 'Approved' : 'Quoted';

    await firestoreCommit([
      {
        collection: 'tracking',
        docId: trackingCode,
        fields: {
          status: nextStatus,
          quoteDecision: decision,
        },
        updateMaskFields: ['status', 'quoteDecision'],
        serverTimeFields: ['updatedAt'],
        exists: true,
      },
    ]);

    return NextResponse.json({
      ok: true,
      trackingCode,
      status: nextStatus,
      quoteDecision: decision,
    });
  } catch (err) {
    console.error('POST /api/track/quote-response error:', err);
    return NextResponse.json(
      { error: 'Could not record your quote decision right now. Please try again.' },
      { status: 500 },
    );
  }
}
