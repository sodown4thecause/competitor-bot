import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

const baseURL = process.env.AI_GATEWAY_URL || 'https://ai-gateway.vercel.sh/v1';

export const openai = createOpenAICompatible({
  name: 'ai-gateway',
  apiKey: process.env.AI_GATEWAY_API_KEY,
  baseURL,
});

export const DEFAULT_MODEL = 'minimax/minimax-m2.5';
