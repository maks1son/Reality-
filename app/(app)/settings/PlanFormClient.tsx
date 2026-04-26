'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

const PLAN_LABEL: Record<string, string> = {
  MONTHLY: 'Месячный',
  YEARLY: 'Годовой',
  PREMIUM: 'Премиум',
};

export function PlanFormClient({ plans }: { plans: string[] }) {
  const router = useRouter();
  const [plan, setPlan] = useState(plans[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubscribe() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/billing/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      router.refresh();
    } catch (e) {
      setError((e as Error).message || 'Ошибка');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-3">
        <select
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          className="border border-border bg-bg-card px-3 py-2.5 text-[13px] font-mono"
        >
          {plans.map((p) => (
            <option key={p} value={p}>
              {PLAN_LABEL[p] ?? p}
            </option>
          ))}
        </select>
        <Button
          type="button"
          onClick={handleSubscribe}
          disabled={submitting}
        >
          {submitting ? 'Оплата…' : 'Подключить →'}
        </Button>
      </div>
      <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted">
        // dev: оплата мгновенная и без ЮKassa
      </div>
      {error && (
        <div className="text-[11px] font-mono text-danger">{error}</div>
      )}
    </div>
  );
}
