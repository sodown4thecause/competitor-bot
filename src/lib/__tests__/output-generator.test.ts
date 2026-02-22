import { describe, it, expect } from 'vitest';
import { generateOutputs } from '../output-generator';

describe('outputGenerator', () => {
  it('should generate report, slides, and graph', async () => {
    const result = await generateOutputs({
      subQuestions: [{ id: '1', question: 'Pricing?', category: 'pricing', status: 'completed', result: '$99/mo' }],
      citations: [{ id: '1', url: 'http://test.com', title: 'Test', content: 'Pricing info', timestamp: '', confidence: 0.8 }],
      overallConfidence: 0.8,
      iterations: 1,
      cost: 0.01,
      latencyMs: 100,
    } as any);
    
    expect(result.report).toBeDefined();
    expect(result.slides.length).toBeGreaterThan(0);
    expect(result.graph.length).toBeGreaterThan(0);
  });
});
