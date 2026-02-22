import { describe, it, expect } from 'vitest';
import { searchWeb } from '../search-service';

describe('searchService', () => {
  it('should return search results', async () => {
    const results = await searchWeb('Acme Corp pricing');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]).toHaveProperty('url');
    expect(results[0]).toHaveProperty('title');
  });
});
