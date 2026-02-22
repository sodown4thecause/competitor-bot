import { describe, it, expect } from 'vitest';
import { evaluateAndRefine } from '../evaluator';

describe('evaluator', () => {
  it('should return confidence score', async () => {
    const result = await evaluateAndRefine({
      subQuestions: [{ id: '1', question: 'test', category: 'product', status: 'completed', result: 'data' }],
      citations: [{ id: '1', url: 'http://test.com', title: 'Test', content: 'test content', timestamp: '', confidence: 0.8 }],
    });
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
  });
});
