import { PrismaClient, Plan } from '@prisma/client';

const prisma = new PrismaClient();

const sampleReports = [
  {
    companyName: 'ООО «Северный Хлеб»',
    industry: 'Производство',
    ageYears: 4,
    monthlyRevenue: 2_400_000,
    monthlyExpenses: 2_180_000,
    totalDebt: 3_900_000,
    revenueTrend: 'declining',
    hasCashGaps: true,
    description:
      'Пекарня с двумя точками. В последние полгода чувствуется давление сетей. Маржа падает, поставщики муки подняли цены, аренду индексируют.',
    report: {
      verdict: 'Бизнес теряет маржу быстрее, чем накапливает запас прочности — без коррекции расходов сценарий заканчивается дефолтом в течение года.',
      verdictSeverity: 'critical' as const,
      metrics: [
        { label: 'РЕНТАБЕЛЬНОСТЬ', value: 9.17, unit: '%', status: 'red' as const },
        { label: 'ЗАПАС ПРОЧНОСТИ', value: 1.8, unit: 'мес', status: 'red' as const },
        { label: 'ДОЛГОВАЯ НАГРУЗКА', value: 162.5, unit: '%', status: 'red' as const },
        { label: 'ИНДЕКС РИСКА', value: 78, unit: '/100', status: 'red' as const },
      ],
      pathologies: [
        { severity: 'КРИТИЧНО' as const, text: 'Долг превышает полуторагодовую выручку — обслуживание съедает всю чистую прибыль.' },
        { severity: 'ОПАСНО' as const, text: 'Кассовые разрывы при тренде падения выручки означают, что оборотный капитал тает.' },
        { severity: 'ОПАСНО' as const, text: 'Маржа 9% не выдерживает рост закупочных цен — следующая индексация уведёт в минус.' },
        { severity: 'ВНИМАНИЕ' as const, text: 'Концентрация на двух точках без диверсификации каналов сбыта.' },
      ],
      scenarios: {
        optimistic: {
          m3: 'Сокращение расходов на 12% и реструктуризация долга поднимают рентабельность к 14%.',
          m6: 'Запас прочности восстанавливается до 3 месяцев, кассовые разрывы исчезают.',
          m12: 'Бизнес выходит на устойчивую траекторию, начинается погашение тела долга.',
        },
        realistic: {
          m3: 'Без вмешательства — продолжается эрозия маржи, разрывы учащаются.',
          m6: 'Просрочки по аренде или поставщикам, запас прочности обнуляется.',
          m12: 'Технический дефолт по одному из обязательств, вынужденная реструктуризация.',
        },
        pessimistic: {
          m3: 'Поставщики переводят на предоплату, ликвидность схлопывается.',
          m6: 'Закрытие одной точки, попытка спасти основную.',
          m12: 'Банкротство либо продажа за долги.',
        },
      },
      prescriptions: [
        'В течение 30 дней провести аудит расходов по статьям и срезать минимум 12% — фокус на ФОТ непродуктивных смен и логистике.',
        'Запросить у банка реструктуризацию долга с переносом тела на 12 месяцев — текущая нагрузка несовместима с маржой.',
        'Добавить третий канал выручки (B2B-поставки в кафе или маркетплейс) до конца квартала, чтобы снизить зависимость от двух точек.',
      ],
    },
  },
  {
    companyName: 'ИП Соколов А.В. (студия дизайна)',
    industry: 'Услуги',
    ageYears: 2,
    monthlyRevenue: 850_000,
    monthlyExpenses: 620_000,
    totalDebt: 200_000,
    revenueTrend: 'growing',
    hasCashGaps: false,
    description:
      'Студия графического дизайна, работаю с командой из 4 человек на удалёнке. Клиенты в основном по сарафану, есть пара постоянных контрактов.',
    report: {
      verdict: 'Здоровая операционка с растущей выручкой — узкое место в зависимости от двух якорных клиентов.',
      verdictSeverity: 'stable' as const,
      metrics: [
        { label: 'РЕНТАБЕЛЬНОСТЬ', value: 27.06, unit: '%', status: 'green' as const },
        { label: 'ЗАПАС ПРОЧНОСТИ', value: 6.4, unit: 'мес', status: 'green' as const },
        { label: 'ДОЛГОВАЯ НАГРУЗКА', value: 23.5, unit: '%', status: 'green' as const },
        { label: 'ИНДЕКС РИСКА', value: 24, unit: '/100', status: 'green' as const },
      ],
      pathologies: [
        { severity: 'ВНИМАНИЕ' as const, text: 'Выручка концентрирована — потеря одного якорного клиента просадит до 35%.' },
        { severity: 'ВНИМАНИЕ' as const, text: 'Нет формализованного процесса продаж — рост уперётся в личные ресурсы основателя.' },
        { severity: 'ВНИМАНИЕ' as const, text: 'Команда удалённая, нет резервных подрядчиков — риск срыва дедлайна при выпадении исполнителя.' },
      ],
      scenarios: {
        optimistic: {
          m3: 'Подключение третьего якорного клиента, выручка +20%.',
          m6: 'Найм продажника, формирование пайплайна на квартал вперёд.',
          m12: 'Переход в формат агентства с устойчивыми 1.5М выручки в месяц.',
        },
        realistic: {
          m3: 'Сохранение текущей траектории, плавный рост за счёт сарафана.',
          m6: 'Накопление подушки в 3-4 месяца расходов.',
          m12: 'Выручка стабилизируется на 1.1-1.2М, задумка о расширении.',
        },
        pessimistic: {
          m3: 'Один из якорных клиентов уходит, выручка падает до 600К.',
          m6: 'Сокращение команды на одного человека, переход в режим экономии.',
          m12: 'Возврат к текущим объёмам через год при условии замены клиента.',
        },
      },
      prescriptions: [
        'Снизить концентрацию: за квартал довести долю топ-клиента до <25% выручки через активный аутрич.',
        'Зафиксировать процессы (бриф, ТЗ, сдача-приёмка) в шаблонах — это разгрузит основателя на 8-10 часов в неделю.',
        'Создать резерв подрядчиков: 2-3 проверенных фрилансера на каждое ключевое направление.',
      ],
    },
  },
  {
    companyName: 'ООО «ТехноСервис»',
    industry: 'Торговля',
    ageYears: 7,
    monthlyRevenue: 5_200_000,
    monthlyExpenses: 4_900_000,
    totalDebt: 8_500_000,
    revenueTrend: 'stable',
    hasCashGaps: false,
    description:
      'Торговля промышленным оборудованием. Стабильная база клиентов, но маржа сжимается из-за конкуренции и валютных колебаний на закупке.',
    report: {
      verdict: 'Объёмы держатся, но низкая маржа делает бизнес уязвимым к любому шоку — баланс между стабильностью и хрупкостью.',
      verdictSeverity: 'mixed' as const,
      metrics: [
        { label: 'РЕНТАБЕЛЬНОСТЬ', value: 5.77, unit: '%', status: 'amber' as const },
        { label: 'ЗАПАС ПРОЧНОСТИ', value: 2.1, unit: 'мес', status: 'amber' as const },
        { label: 'ДОЛГОВАЯ НАГРУЗКА', value: 163.5, unit: '%', status: 'red' as const },
        { label: 'ИНДЕКС РИСКА', value: 56, unit: '/100', status: 'amber' as const },
      ],
      pathologies: [
        { severity: 'ОПАСНО' as const, text: 'Маржа ниже 6% — индустриальный стандарт 12-15%, любой валютный скачок съедает прибыль.' },
        { severity: 'ОПАСНО' as const, text: 'Долг 1.6 годовой выручки при низкой маржинальности — обслуживание занимает >70% прибыли.' },
        { severity: 'ВНИМАНИЕ' as const, text: 'Стабильная выручка 7 лет может маскировать стагнацию — рынок мог уйти вперёд.' },
        { severity: 'ВНИМАНИЕ' as const, text: 'Зависимость от валютных закупок без хеджирования — открытая позиция.' },
      ],
      scenarios: {
        optimistic: {
          m3: 'Пересмотр условий с поставщиками, добавление сервиса в выручку (+3-4 п.п. маржи).',
          m6: 'Хеджирование валютных рисков, маржа стабилизируется на 9-10%.',
          m12: 'Долговая нагрузка снижается до 120% выручки за счёт прибыли и реструктуризации.',
        },
        realistic: {
          m3: 'Без изменений — рентабельность болтается в зоне 5-7%.',
          m6: 'Накопление просроченной дебиторки, давление на ликвидность.',
          m12: 'Необходимость продажи части активов или привлечения партнёра.',
        },
        pessimistic: {
          m3: 'Резкое ослабление рубля — маржа уходит в ноль.',
          m6: 'Невозможность обслуживать долг, технический дефолт.',
          m12: 'Принудительная реструктуризация или процедура наблюдения.',
        },
      },
      prescriptions: [
        'Добавить сервисную составляющую (монтаж, обслуживание) в продажи — это +5-8 п.п. маржи на тех же клиентах.',
        'Захеджировать валютные риски через форвардные контракты на 60% планового объёма закупок.',
        'Запросить рефинансирование долга в более длинный продукт со снижением ставки минимум на 2 п.п.',
      ],
    },
  },
];

async function main() {
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@vexum.local' },
    update: {},
    create: {
      email: 'demo@vexum.local',
      name: 'Demo User',
      plan: Plan.MONTHLY,
      emailVerified: new Date(),
    },
  });

  for (const sample of sampleReports) {
    const existing = await prisma.diagnostic.findFirst({
      where: { userId: demoUser.id, companyName: sample.companyName },
    });
    if (existing) continue;

    await prisma.diagnostic.create({
      data: {
        userId: demoUser.id,
        companyName: sample.companyName,
        industry: sample.industry,
        ageYears: sample.ageYears,
        monthlyRevenue: sample.monthlyRevenue,
        monthlyExpenses: sample.monthlyExpenses,
        totalDebt: sample.totalDebt,
        revenueTrend: sample.revenueTrend,
        hasCashGaps: sample.hasCashGaps,
        description: sample.description,
        reportJson: sample.report as unknown as object,
        status: 'completed',
      },
    });
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete: demo@vexum.local with', sampleReports.length, 'diagnostics.');
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
