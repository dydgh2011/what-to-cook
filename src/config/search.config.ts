import { registerAs } from '@nestjs/config';

export type SearchMode = 'sample' | 'live';

const LIVE_SETTINGS = [
  'OPENAI_API_KEY',
  'GOOGLE_SEARCH_API_KEY',
  'GOOGLE_SEARCH_ENGINE_ID',
];

export function readSearchConfig(env: NodeJS.ProcessEnv) {
  const mode = env.SEARCH_MODE || 'sample';
  if (mode !== 'sample' && mode !== 'live') {
    throw new Error('SEARCH_MODE must be "sample" or "live"');
  }
  if (mode === 'live') {
    const missing = LIVE_SETTINGS.filter(
      (name) => !env[name] || env[name] === 'unconfigured',
    );
    if (missing.length) {
      throw new Error(`SEARCH_MODE=live also needs ${missing.join(', ')}`);
    }
  }
  return {
    mode: mode as SearchMode,
    openAIKey: env.OPENAI_API_KEY,
    googleKey: env.GOOGLE_SEARCH_API_KEY,
    googleEngineId: env.GOOGLE_SEARCH_ENGINE_ID,
  };
}

export default registerAs('search', () => readSearchConfig(process.env));
