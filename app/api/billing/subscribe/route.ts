import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { Plan } from '@prisma/client';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

const schema = z.object({
  plan: z.enum(['MONTHLY', 'YEARLY', 'PREMIUM']),
});

/**
 * Development stub: instantly grants the chosen plan.
 *
 * In production this endpoint should:
 *   1. Create a ЮKassa payment via the SDK (`Payment.create`)
 *   2. Persist a pending Subscription record with `yookassaPaymentId`
 *   3. Return the `confirmation_url` for redirect
 *   4. Wait for the webhook (POST /api/webhooks/yookassa) to flip the
 *      Subscription to `active` and update the User.plan
 *
 * For now we mark the subscription active immediately so the rest of the
 * UI can be developed end-to-end without a billing dependency.
 */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 422 });
  }

  const plan = parsed.data.plan as Plan;
  const startDate = new Date();
  const endDate = new Date(startDate);
  if (plan === 'YEARLY') endDate.setFullYear(endDate.getFullYear() + 1);
  else endDate.setMonth(endDate.getMonth() + 1);

  await prisma.$transaction([
    prisma.subscription.create({
      data: {
        userId: session.user.id,
        plan,
        status: 'active',
        startDate,
        endDate,
      },
    }),
    prisma.user.update({
      where: { id: session.user.id },
      data: { plan },
    }),
  ]);

  return NextResponse.json({ ok: true, plan });
}
