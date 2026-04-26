import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const diag = await prisma.diagnostic.findUnique({
    where: { id: params.id },
  });
  if (!diag || diag.userId !== session.user.id) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  return NextResponse.json({
    id: diag.id,
    status: diag.status,
    companyName: diag.companyName,
    createdAt: diag.createdAt,
    report: diag.reportJson,
    errorMessage: diag.errorMessage,
  });
}
