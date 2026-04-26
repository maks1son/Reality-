export const metadata = {
  title: 'О нас — VEXUM',
};

export default function AboutPage() {
  return (
    <section className="bg-bg-primary">
      <div className="mx-auto max-w-3xl px-6 py-20">
        <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
          // О VEXUM
        </div>
        <h1 className="mt-3 font-serif text-bg-blue-deep text-[36px] md:text-[52px]">
          Холодный взгляд на ваши цифры
        </h1>
        <div className="mt-10 space-y-6 text-[15px] leading-relaxed">
          <p>
            VEXUM — это инструмент финансовой диагностики для собственников
            малого бизнеса, которым некогда (или незачем) разбираться в
            управленке самостоятельно, и которым жалко 60 000 ₽ за разовую
            консультацию финансиста.
          </p>
          <p>
            Мы не учим вас «вести бухгалтерию правильно». Мы берём пять цифр и
            одно описание ситуации, считаем то, что можно посчитать
            детерминированно, а интерпретацию делаем через Claude Sonnet — без
            маркетинговой воды, без оговорок «проконсультируйтесь со
            специалистом».
          </p>
          <p>
            Это не замена финансовому директору в крупной компании. Это инструмент
            быстрой ориентации: где вы стоите сейчас, что сломано, и куда это
            ведёт через год.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-8 border-t border-border pt-10">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
              Принципы
            </div>
            <ul className="mt-3 space-y-2 text-[14px]">
              <li>— Никакой воды</li>
              <li>— Только конкретные цифры и действия</li>
              <li>— Полная конфиденциальность</li>
            </ul>
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
              Чего не делаем
            </div>
            <ul className="mt-3 space-y-2 text-[14px]">
              <li>— Не торгуем вашими данными</li>
              <li>— Не продаём «обучения»</li>
              <li>— Не лечим, не учим, не спасаем</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
