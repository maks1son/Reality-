import { DiagnosticForm } from '@/components/diagnostic/DiagnosticForm';

export const metadata = {
  title: 'Новая диагностика — VEXUM',
};

export default function NewDiagnosticPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
        // новая диагностика
      </div>
      <h1 className="mt-2 font-serif text-bg-blue-deep text-[36px]">
        Введите данные
      </h1>
      <p className="mt-3 text-[14px] text-text-muted max-w-[60ch]">
        Чем точнее цифры — тем точнее диагноз. Все данные хранятся в зашифрованном
        виде и не передаются третьим лицам.
      </p>
      <div className="mt-10">
        <DiagnosticForm />
      </div>
    </div>
  );
}
