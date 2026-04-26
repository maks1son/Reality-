import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AppNav } from '@/components/app/AppNav';
import { SessionProvider } from '@/components/SessionProvider';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login?callbackUrl=/dashboard');
  }
  return (
    <SessionProvider session={session}>
      <div className="min-h-screen flex flex-col">
        <AppNav email={session.user.email} plan={session.user.plan} />
        <main className="flex-1">{children}</main>
      </div>
    </SessionProvider>
  );
}
