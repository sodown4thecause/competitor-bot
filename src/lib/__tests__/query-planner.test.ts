import { describe, it, expect } from 'vitest';
import { decomposeQuery } from '../query-planner';

describe('queryPlanner', () => {
  it('should decompose into 5-8 sub-questions', async () => {
    const result = await decomposeQuery('Acme Corp', 'Analyze their pricing and market position');
    expect(result.length).toBeGreaterThanOrEqual(5);
    expect(result.length).toBeLessThanOrEqual(8);
  });

  it('should cover all categories', async () => {
    const result = await decomposeQuery('Acme Corp', 'Full competitive analysis');
    const categories = new Set(result.map(r => r.category));
    expect(categories.has('product')).toBe(true);
    expect(categories.has('pricing')).toBe(true);
    expect(categories.has('market')).toBe(true);
  });
});
