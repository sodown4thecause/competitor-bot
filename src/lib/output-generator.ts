import { generateObject } from 'ai';
import { openai, DEFAULT_MODEL } from '@/lib/openai-client';
import { z } from 'zod';
import type { OutputFormats, ResearchResult, GraphNode } from '@/types';

export async function generateOutputs(result: ResearchResult): Promise<OutputFormats> {
  const reportPrompt = `Generate a competitive analysis report based on:
    ${result.subQuestions.map(sq => `## ${sq.category}\n${sq.result || 'No data'}\n`).join('\n')}
    
    Citations: ${result.citations.map(c => `- [${c.title}](${c.url})`).join('\n')}`;

  const { object: report } = await generateObject({
    model: openai(DEFAULT_MODEL),
    schema: z.object({ content: z.string() }),
    prompt: reportPrompt,
  });

  const { object: slides } = await generateObject({
    model: openai(DEFAULT_MODEL),
    schema: z.object({
      slides: z.array(z.object({
        id: z.string(),
        title: z.string(),
        content: z.array(z.string()),
      })),
    }),
    prompt: `Create 5-7 slides from: ${result.subQuestions.map(sq => sq.question).join(', ')}`,
  });

  const graphNodes: GraphNode[] = result.subQuestions.map((sq, i) => ({
    id: `node-${i}`,
    label: sq.category,
    type: 'feature',
    connections: result.subQuestions.slice(0, i).map((_, idx) => `node-${idx}`),
  }));

  return {
    report: report.content,
    slides: slides.slides,
    graph: graphNodes,
  };
}
