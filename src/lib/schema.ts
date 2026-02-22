import { z } from 'zod';

export const companyInputSchema = z.object({
  companyNames: z.array(z.string()).min(1),
  goal: z.string().min(10),
  autoDiscover: z.boolean().default(false),
});

export const subQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  category: z.enum(['product', 'pricing', 'market', 'team', 'tech', 'news']),
});

export const searchResultSchema = z.object({
  url: z.string(),
  title: z.string(),
  content: z.string(),
  timestamp: z.string().optional(),
});
