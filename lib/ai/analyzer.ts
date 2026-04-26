import { anthropic, ANTHROPIC_MODEL } from './client';
import { computeMetrics } from './metrics';
import { buildSystemPrompt, buildUserPrompt } from './prompts';
import {
  type DiagnosticInput,
  type DiagnosticReport,
  reportSchema,
} from './types';

export async function generateDiagnostic(
  input: DiagnosticInput,
): Promise<DiagnosticReport> {
  const metrics = computeMetrics(input);
  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt(input, metrics);

  const response = await anthropic.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: 4000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const text = response.content
    .filter((b): b is { type: 'text'; text: string; citations?: unknown } =>
      b.type === 'text',
    )
    .map((b) => b.text)
    .join('\n')
    .trim();

  const parsed = parseAndValidate(text);
  // Override metrics with deterministic computation regardless of what AI returned
  parsed.metrics = [
    {
      label: 'РЕНТАБЕЛЬНОСТЬ',
      value: metrics.profitability.value,
      unit: '%',
      status: metrics.profitability.status,
    },
    {
      label: 'ЗАПАС ПРОЧНОСТИ',
      value: metrics.runwayMonths.value,
      unit: 'мес',
      status: metrics.runwayMonths.status,
    },
    {
      label: 'ДОЛГОВАЯ НАГРУЗКА',
      value: metrics.debtBurden.value,
      unit: '%',
      status: metrics.debtBurden.status,
    },
    {
      label: 'ИНДЕКС РИСКА',
      value: metrics.riskIndex.value,
      unit: '/100',
      status: metrics.riskIndex.status,
    },
  ];
  return parsed;
}

function parseAndValidate(text: string): DiagnosticReport {
  // Strip code fences if present
  let raw = text.trim();
  if (raw.startsWith('```')) {
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  }
  // Find first '{' to ensure stripping any preamble
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI response did not contain JSON');
  }
  const jsonStr = raw.slice(start, end + 1);

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (e) {
    throw new Error(`AI response is not valid JSON: ${(e as Error).message}`);
  }

  const result = reportSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      `AI response failed schema validation: ${result.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ')}`,
    );
  }
  return result.data;
}
