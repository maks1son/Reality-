import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { generateDiagnostic } from '@/lib/ai/analyzer';
import type { DiagnosticInput } from '@/lib/ai/types';
import { summarizeStatement } from '@/lib/parsers';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const inputSchema = z.object({
  companyName: z.string().min(1).max(200),
  industry: z.string().min(1).max(100),
  ageYears: z.number().int().min(0).max(200),
  monthlyRevenue: z.number().min(0),
  monthlyExpenses: z.number().min(0),
  totalDebt: z.number().min(0),
  revenueTrend: z.enum(['growing', 'stable', 'declining', 'crashing']),
  hasCashGaps: z.boolean(),
  description: z.string().min(20).max(5000),
  bankStatementJson: z.unknown().optional(),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 });
  }
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_input', issues: parsed.error.issues },
      { status: 422 },
    );
  }
  const input = parsed.data;

  // FREE plan: 1 diagnostic per calendar month
  if (session.user.plan === 'FREE') {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const used = await prisma.diagnostic.count({
      where: {
        userId: session.user.id,
        createdAt: { gte: startOfMonth },
      },
    });
    if (used >= 1) {
      return NextResponse.json(
        {
          error: 'plan_limit',
          message:
            'На бесплатном тарифе доступна 1 диагностика в месяц. Перейдите на платный тариф.',
        },
        { status: 402 },
      );
    }
  }

  const diagnostic = await prisma.diagnostic.create({
    data: {
      userId: session.user.id,
      companyName: input.companyName,
      industry: input.industry,
      ageYears: input.ageYears,
      monthlyRevenue: input.monthlyRevenue,
      monthlyExpenses: input.monthlyExpenses,
      totalDebt: input.totalDebt,
      revenueTrend: input.revenueTrend,
      hasCashGaps: input.hasCashGaps,
      description: input.description,
      bankStatementJson:
        (input.bankStatementJson as object | undefined) ?? undefined,
      status: 'processing',
    },
  });

  // Kick off AI generation in the background. Next.js node runtime keeps the
  // function alive for max 60s — long enough for one Claude call.
  void runAnalysis(diagnostic.id, input).catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error('analysis error', e);
    await prisma.diagnostic
      .update({
        where: { id: diagnostic.id },
        data: { status: 'failed', errorMessage: (e as Error).message.slice(0, 500) },
      })
      .catch(() => undefined);
  });

  return NextResponse.json({ id: diagnostic.id });
}

async function runAnalysis(diagnosticId: string, input: z.infer<typeof inputSchema>) {
  let bankSummary: string | undefined;
  if (input.bankStatementJson && typeof input.bankStatementJson === 'object') {
    try {
      bankSummary = summarizeStatement(input.bankStatementJson as Parameters<typeof summarizeStatement>[0]);
    } catch {
      bankSummary = undefined;
    }
  }

  const aiInput: DiagnosticInput = {
    companyName: input.companyName,
    industry: input.industry,
    ageYears: input.ageYears,
    monthlyRevenue: input.monthlyRevenue,
    monthlyExpenses: input.monthlyExpenses,
    totalDebt: input.totalDebt,
    revenueTrend: input.revenueTrend,
    hasCashGaps: input.hasCashGaps,
    description: input.description,
    bankStatementSummary: bankSummary,
  };

  const report = await generateDiagnostic(aiInput);

  await prisma.diagnostic.update({
    where: { id: diagnosticId },
    data: {
      reportJson: report as unknown as object,
      status: 'completed',
    },
  });
}
