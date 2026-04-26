import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { detectFormat, parseStatement } from '@/lib/parsers';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'invalid_form' }, { status: 400 });
  }
  const file = form.get('file');
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: 'no_file' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'file_too_large' }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const text = buffer.toString('utf8');
  const format = detectFormat(text);
  const parsed = parseStatement(buffer, format);

  return NextResponse.json({
    detectedFormat: parsed.detectedFormat,
    transactions: parsed.transactions.slice(0, 1000).map((t) => ({
      date: t.date.toISOString(),
      amount: t.amount,
      type: t.type,
      category: t.category,
      description: t.description.slice(0, 200),
    })),
    monthlyAggregates: parsed.monthlyAggregates,
    transactionCount: parsed.transactions.length,
  });
}
