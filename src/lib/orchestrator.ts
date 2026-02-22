import { decomposeQuery } from './query-planner';
import { searchWeb } from './search-service';
import type { ResearchResult } from '@/types';

export async function executeResearch(
  companyNames: string[],
  goal: string
): Promise<ResearchResult> {
  const startTime = Date.now();
  const companyName = companyNames[0];

  const subQuestions = await decomposeQuery(companyName, goal);

  const results = await Promise.all(
    subQuestions.map(async (sq) => {
      const citations = await searchWeb(sq.question);
      return { ...sq, result: citations[0]?.content, citations, status: 'completed' as const };
    })
  );

  const allCitations = results.flatMap(r => r.citations || []);
  
  const overallConfidence = allCitations.length > 0 
    ? Math.min(0.9, allCitations.length / 10 + 0.5) 
    : 0;

  return {
    subQuestions: results,
    overallConfidence,
    iterations: 1,
    cost: allCitations.length * 0.01,
    latencyMs: Date.now() - startTime,
    citations: allCitations,
  };
}
