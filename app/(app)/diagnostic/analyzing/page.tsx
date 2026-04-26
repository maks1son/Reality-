import { Suspense } from 'react';
import { AnalyzingClient } from './AnalyzingClient';

export const metadata = {
  title: 'Анализ — VEXUM',
};

export default function AnalyzingPage() {
  return (
    <Suspense fallback={null}>
      <AnalyzingClient />
    </Suspense>
  );
}
