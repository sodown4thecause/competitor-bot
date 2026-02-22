import { executeResearch } from './orchestrator';
import { evaluateAndRefine } from './evaluator';
import { generateOutputs } from './output-generator';
import type { Company, OutputFormats, ResearchResult } from '@/types';

export async function runResearchFlow(input: Company[]): Promise<{
  result: ResearchResult;
  outputs: OutputFormats;
}> {
  let result = await executeResearch(
    input.map(c => c.name),
    'Full competitive analysis'
  );

  const evaluation = await evaluateAndRefine(result);
  
  if (evaluation.needsRefinement) {
    result.iterations += 1;
  }

  const outputs = await generateOutputs(result);

  return { result, outputs };
}
