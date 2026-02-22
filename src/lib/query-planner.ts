import { generateObject } from 'ai';
import { openai, DEFAULT_MODEL } from '@/lib/openai-client';
import { z } from 'zod';
import { subQuestionSchema } from './schema';
import type { SubQuestion } from '@/types';

export async function decomposeQuery(
  companyName: string,
  goal: string
): Promise<SubQuestion[]> {
  const prompt = `
    Given the company "${companyName}" and research goal: "${goal}"
    Generate 6 search queries to answer this goal.
    Each query should cover a different category: product, pricing, market, team, tech, news.
    
    Return an array of questions.
  `;

  const { object } = await generateObject({
    model: openai(DEFAULT_MODEL),
    schema: z.object({
      questions: z.array(subQuestionSchema),
    }),
    prompt,
  });

  return object.questions.map(q => ({
    ...q,
    status: 'pending' as const,
  }));
}
