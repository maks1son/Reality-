'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea, FieldLabel } from '@/components/ui/Input';
import { CardDivider } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

type Trend = 'growing' | 'stable' | 'declining' | 'crashing';

interface FormState {
  companyName: string;
  industry: string;
  ageYears: string;
  monthlyRevenue: string;
  monthlyExpenses: string;
  totalDebt: string;
  revenueTrend: Trend;
  hasCashGaps: boolean;
  description: string;
}

const INDUSTRIES = [
  'Торговля',
  'Услуги',
  'Производство',
  'Общепит',
  'IT / Софт',
  'Строительство',
  'Транспорт / Логистика',
  'Образование',
  'Медицина',
  'Другое',
];

const TRENDS: { value: Trend; label: string }[] = [
  { value: 'growing', label: 'РАСТЁТ' },
  { value: 'stable', label: 'СТАБИЛЬНА' },
  { value: 'declining', label: 'ПАДАЕТ' },
  { value: 'crashing', label: 'РУШИТСЯ' },
];

const INITIAL: FormState = {
  companyName: '',
  industry: 'Услуги',
  ageYears: '',
  monthlyRevenue: '',
  monthlyExpenses: '',
  totalDebt: '',
  revenueTrend: 'stable',
  hasCashGaps: false,
  description: '',
};

export function DiagnosticForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>(INITIAL);
  const [bankFile, setBankFile] = useState<File | null>(null);
  const [bankPreview, setBankPreview] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((s) => ({ ...s, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!state.companyName.trim()) e.companyName = 'Укажите название';
    const age = Number(state.ageYears);
    if (!Number.isFinite(age) || age < 0 || age > 200) {
      e.ageYears = 'Возраст в годах, число 0–200';
    }
    const rev = Number(state.monthlyRevenue);
    if (!Number.isFinite(rev) || rev < 0) e.monthlyRevenue = 'Число ≥ 0';
    const exp = Number(state.monthlyExpenses);
    if (!Number.isFinite(exp) || exp < 0) e.monthlyExpenses = 'Число ≥ 0';
    const debt = Number(state.totalDebt);
    if (!Number.isFinite(debt) || debt < 0) e.totalDebt = 'Число ≥ 0';
    if (!state.description.trim() || state.description.trim().length < 20) {
      e.description = 'Опишите ситуацию подробнее (минимум 20 символов)';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setSubmitError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      let bankStatementJson: unknown = undefined;
      if (bankFile) {
        const fd = new FormData();
        fd.append('file', bankFile);
        const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
        if (!upRes.ok) {
          const text = await upRes.text();
          throw new Error(`Не удалось разобрать выписку: ${text}`);
        }
        bankStatementJson = await upRes.json();
      }
      const payload = {
        companyName: state.companyName.trim(),
        industry: state.industry,
        ageYears: Number(state.ageYears),
        monthlyRevenue: Number(state.monthlyRevenue),
        monthlyExpenses: Number(state.monthlyExpenses),
        totalDebt: Number(state.totalDebt),
        revenueTrend: state.revenueTrend,
        hasCashGaps: state.hasCashGaps,
        description: state.description.trim(),
        bankStatementJson,
      };
      const res = await fetch('/api/diagnostic/create', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Не удалось создать диагностику');
      }
      const data = (await res.json()) as { id: string };
      router.push(`/diagnostic/analyzing?id=${data.id}`);
    } catch (err) {
      setSubmitError((err as Error).message);
      setSubmitting(false);
    }
  }

  async function handleBankFile(file: File | null) {
    setBankFile(file);
    if (!file) {
      setBankPreview(null);
      return;
    }
    const text = await file.text();
    const firstLines = text.split(/\r?\n/).slice(0, 4).join('\n');
    setBankPreview(firstLines);
  }

  return (
    <form onSubmit={handleSubmit} className="bg-bg-card border border-border">
      <Section title="О компании" subtitle="01">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <Input
              label="Название"
              name="companyName"
              value={state.companyName}
              onChange={(e) => update('companyName', e.target.value)}
              error={errors.companyName}
              placeholder="ООО «Северный Хлеб»"
            />
          </div>
          <Select
            label="Сфера"
            name="industry"
            value={state.industry}
            onChange={(e) => update('industry', e.target.value)}
          >
            {INDUSTRIES.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </Select>
          <Input
            label="Возраст в годах"
            name="ageYears"
            type="number"
            inputMode="numeric"
            min={0}
            max={200}
            value={state.ageYears}
            onChange={(e) => update('ageYears', e.target.value)}
            error={errors.ageYears}
            placeholder="3"
          />
        </div>
      </Section>
      <CardDivider />
      <Section title="Финансы" subtitle="02">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Средняя выручка / мес, ₽"
            name="monthlyRevenue"
            type="number"
            inputMode="numeric"
            min={0}
            step="1000"
            value={state.monthlyRevenue}
            onChange={(e) => update('monthlyRevenue', e.target.value)}
            error={errors.monthlyRevenue}
            placeholder="2400000"
          />
          <Input
            label="Средние расходы / мес, ₽"
            name="monthlyExpenses"
            type="number"
            inputMode="numeric"
            min={0}
            step="1000"
            value={state.monthlyExpenses}
            onChange={(e) => update('monthlyExpenses', e.target.value)}
            error={errors.monthlyExpenses}
            placeholder="2100000"
          />
          <Input
            label="Текущий долг, ₽"
            name="totalDebt"
            type="number"
            inputMode="numeric"
            min={0}
            step="1000"
            value={state.totalDebt}
            onChange={(e) => update('totalDebt', e.target.value)}
            error={errors.totalDebt}
            placeholder="3500000"
          />
        </div>
      </Section>
      <CardDivider />
      <Section title="Динамика" subtitle="03">
        <div className="space-y-6">
          <div>
            <FieldLabel>Тренд выручки за 6 месяцев</FieldLabel>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border">
              {TRENDS.map((t) => (
                <button
                  type="button"
                  key={t.value}
                  onClick={() => update('revenueTrend', t.value)}
                  className={cn(
                    'py-3 text-[11px] font-mono uppercase tracking-[0.12em] transition-colors',
                    state.revenueTrend === t.value
                      ? 'bg-bg-blue-deep text-text-on-blue'
                      : 'bg-bg-card text-text-secondary hover:bg-bg-blue-subtle',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel>Кассовые разрывы за последние 3 месяца</FieldLabel>
            <div className="inline-flex border border-border">
              {[
                { v: false, l: 'НЕТ' },
                { v: true, l: 'ДА' },
              ].map((opt) => (
                <button
                  type="button"
                  key={String(opt.v)}
                  onClick={() => update('hasCashGaps', opt.v)}
                  className={cn(
                    'px-6 py-2.5 text-[11px] font-mono uppercase tracking-[0.12em] transition-colors',
                    state.hasCashGaps === opt.v
                      ? 'bg-bg-blue-deep text-text-on-blue'
                      : 'bg-bg-card text-text-secondary hover:bg-bg-blue-subtle',
                  )}
                >
                  {opt.l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>
      <CardDivider />
      <Section title="Контекст" subtitle="04">
        <Textarea
          label="Опишите ситуацию"
          name="description"
          value={state.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Опишите ситуацию своими словами — ИИ читает между строк"
          rows={6}
          error={errors.description}
        />
      </Section>
      <CardDivider />

      <Section title="Расширенный анализ" subtitle="05" optional>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-secondary hover:text-bg-blue-deep border border-border px-3 py-2"
        >
          {showAdvanced ? 'Скрыть' : 'Развернуть'} →
        </button>

        {showAdvanced && (
          <div className="mt-6">
            <FieldLabel>Банковская выписка (CSV: Тинькофф / Сбер / Альфа)</FieldLabel>
            <label
              htmlFor="bank-csv"
              className="block border border-dashed border-bg-blue bg-bg-blue-subtle p-8 text-center cursor-pointer hover:bg-bg-blue-light transition-colors"
            >
              <div className="text-[12px] font-mono uppercase tracking-[0.12em] text-bg-blue-deep">
                {bankFile ? bankFile.name : 'Перетащите файл или нажмите для выбора'}
              </div>
              <div className="mt-2 text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
                {bankFile
                  ? `${(bankFile.size / 1024).toFixed(1)} KB`
                  : 'CSV до 10 MB'}
              </div>
              <input
                id="bank-csv"
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => handleBankFile(e.target.files?.[0] ?? null)}
              />
            </label>
            {bankPreview && (
              <pre className="mt-4 bg-bg-blue-subtle border border-border p-4 text-[11px] font-mono text-text-primary overflow-x-auto whitespace-pre">
                {bankPreview}
              </pre>
            )}
          </div>
        )}
      </Section>

      <div className="border-t border-border p-6 bg-bg-blue-subtle">
        {submitError && (
          <p className="mb-4 text-[12px] font-mono text-danger">{submitError}</p>
        )}
        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? 'Запуск…' : 'Запустить диагностику →'}
        </Button>
        <p className="mt-3 text-center text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
          // обычно занимает 20–40 секунд
        </p>
      </div>
    </form>
  );
}

function Section({
  title,
  subtitle,
  optional,
  children,
}: {
  title: string;
  subtitle: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="p-6 md:p-8">
      <div className="flex items-baseline justify-between mb-6">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue">
            // {subtitle}
          </div>
          <h3 className="mt-1 font-serif text-bg-blue-deep text-[22px]">
            {title}
          </h3>
        </div>
        {optional && (
          <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted">
            опционально
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
