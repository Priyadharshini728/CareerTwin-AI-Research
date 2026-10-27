/**
 * CareerTwin AI — AI / NLP Client Stub / Config Interface
 *
 * Provides a structured boundary for AI service integrations
 * (Google Gemini API, text embeddings, and evidence extraction pipelines).
 */

export interface AIServiceConfig {
  apiKey: string | undefined;
  model: string;
  embeddingsModel: string;
  isConfigured: boolean;
}

export function getAIServiceConfig(): AIServiceConfig {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const embeddingsModel = process.env.EMBEDDINGS_MODEL || 'text-embedding-004';

  return {
    apiKey,
    model,
    embeddingsModel,
    isConfigured: Boolean(apiKey && !apiKey.includes('your-')),
  };
}

/**
 * Validates that AI service credentials have been configured before initiating inference.
 */
export function ensureAIServiceConfigured(): void {
  const config = getAIServiceConfig();
  if (!config.isConfigured) {
    throw new Error(
      'AI service is not configured yet. Set GEMINI_API_KEY in .env.local.'
    );
  }
}
