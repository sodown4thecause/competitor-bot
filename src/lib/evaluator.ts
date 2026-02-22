import { generateObject } from 'ai';
import { openai, DEFAULT_MODEL } from '@/lib/openai-client';
import { z } from 'zod';
import type { SubQuestion, Citation } from '@/types';

interface EvaluationInput {
  subQuestions: SubQuestion[];
  citations: Citation[];
}

interface Refinement {
  additionalQueries: string[];
  missingAspects: string[];
}

export async function evaluateAndRefine(
  input: EvaluationInput
): Promise<{ confidence: number; needsRefinement: boolean; refinement?: Refinement }> {
  const { subQuestions, citations } = input;

  const avgCitationConfidence = citations.length > 0
    ? citations.reduce((sum, c) => sum + (c.confidence || 0), 0) / citations.length
    : 0;

  const coverage = subQuestions.filter(sq => sq.result).length / subQuestions.length;
  const confidence = Math.min(1, avgCitationConfidence * 0.6 + coverage * 0.4);

  if (confidence < 0.7) {
    const { object } = await generateObject({
      model: openai(DEFAULT_MODEL),
      schema: z.object({
        additionalQueries: z.array(z.string()),
        missingAspects: z.array(z.string()),
      }),
      prompt: `Analyze these research results and identify what's missing:
        Sub-questions: ${subQuestions.map(sq => sq.question).join(', ')}
        Citations: ${citations.map(c => c.title).join(', ')}
        Current confidence: ${confidence}
        
        What aspects need more research?`,
    });

    return {
      confidence,
      needsRefinement: true,
      refinement: object,
    };
  }

  return { confidence, needsRefinement: false };
}
