import { describe, it, expect } from 'vitest';
import { executeResearch } from '../orchestrator';

describe('orchestrator', () => {
  it('should execute research and return results', async () => {
    const result = await executeResearch(['Acme Corp'], 'Analyze pricing');
    expect(result.subQuestions.length).toBeGreaterThan(0);
    expect(result.citations.length).toBeGreaterThan(0);
  });
});
