import { NextResponse } from 'next/server';
import { Plan } from '@prisma/client';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * ЮKassa webhook receiver.
 *
 * TODO(yookassa-integration):
 *   - Verify request signature / source IP per ЮKassa docs.
 *     See: https://yookassa.ru/developers/using-api/webhooks
 *   - Handle full event taxonomy: payment.succeeded, payment.canceled,
 *     payment.waiting_for_capture, refund.succeeded.
 *   - Idempotency: dedupe by event id.
 *
 * Expected event shape:
 *   {
 *     type: 'notification',
 *     event: 'payment.succeeded' | 'payment.canceled' | ...,
 *     object: { id, status, amount, metadata: { userId, plan } }
 *   }
 */
type YooKassaEvent = {
  event?: string;
  object?: {
    id?: string;
    status?: string;
    metadata?: Record<string, string>;
  };
};

export async function POST(request: Request) {
  let payload: YooKassaEvent;
  try {
    payload = (await request.json()) as YooKassaEvent;
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  // TODO(yookassa-integration): signature verification

  const event = payload.event;
  const obj = payload.object;
  if (!event || !obj?.id) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const userId = obj.metadata?.userId;
  const planRaw = obj.metadata?.plan as Plan | undefined;

  if (event === 'payment.succeeded' && userId && planRaw) {
    const startDate = new Date();
    const endDate = new Date(startDate);
    if (planRaw === 'YEARLY') endDate.setFullYear(endDate.getFullYear() + 1);
    else endDate.setMonth(endDate.getMonth() + 1);

    await prisma.$transaction([
      prisma.subscription.upsert({
        where: { id: obj.id },
        create: {
          id: obj.id,
          userId,
          plan: planRaw,
          status: 'active',
          startDate,
          endDate,
          yookassaPaymentId: obj.id,
        },
        update: { status: 'active', endDate },
      }),
      prisma.user.update({
        where: { id: userId },
        data: { plan: planRaw },
      }),
    ]);
  }

  if (event === 'payment.canceled' && userId) {
    await prisma.subscription.updateMany({
      where: { yookassaPaymentId: obj.id },
      data: { status: 'canceled' },
    });
  }

  return NextResponse.json({ ok: true });
}
