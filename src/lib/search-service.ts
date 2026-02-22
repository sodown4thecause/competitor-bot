import { FirecrawlAppV1 } from '@mendable/firecrawl-js';
import type { Citation } from '@/types';

const firecrawl = new FirecrawlAppV1({ apiKey: process.env.FIRECRAWL_API_KEY });

export async function searchWeb(query: string): Promise<Citation[]> {
  try {
    const response = await firecrawl.search(query, { limit: 5 });

    if (!response.success || !response.data) {
      return [];
    }

    return response.data.map((item: any) => ({
      id: crypto.randomUUID(),
      url: item.url || '',
      title: item.title || '',
      content: item.content || item.description || '',
      timestamp: item.metadata?.publishedAt || new Date().toISOString(),
      confidence: 0.8,
    }));
  } catch (error) {
    console.error('Search error:', error);
    return [];
  }
}
