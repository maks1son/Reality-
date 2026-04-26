import Anthropic from '@anthropic-ai/sdk';

export const ANTHROPIC_MODEL = 'claude-sonnet-4-20250514';

let _client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      'ANTHROPIC_API_KEY is not configured. Set it in .env to enable AI analysis.',
    );
  }
  _client = new Anthropic({ apiKey });
  return _client;
}

/**
 * Backwards-compatible export. Lazily resolves on first property access so
 * importing this module is side-effect-free at build time.
 */
export const anthropic = new Proxy({} as Anthropic, {
  get(_target, prop) {
    const real = getAnthropic() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(real) : value;
  },
});
