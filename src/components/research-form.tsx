'use client';

import { useState } from 'react';

export function ResearchForm() {
  const [companyNames, setCompanyNames] = useState('');
  const [goal, setGoal] = useState('');
  const [autoDiscover, setAutoDiscover] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);
    
    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyNames: companyNames.split(',').map(s => s.trim()),
          goal,
          autoDiscover,
        }),
      });
      
      const data = await response.json();
      
      if (!data.success) {
        setError(data.error || 'Unknown error');
        return;
      }
      
      setResults(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium mb-1">Company Names (comma-separated)</label>
          <input
            type="text"
            value={companyNames}
            onChange={(e) => setCompanyNames(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
            placeholder="Acme Corp, Competitor Inc"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Research Goal</label>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
            placeholder="Analyze their pricing and market position"
            required
          />
        </div>
        
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={autoDiscover}
            onChange={(e) => setAutoDiscover(e.target.checked)}
          />
          <span className="text-sm">Auto-discover competitors</span>
        </label>
        
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50"
        >
          {loading ? 'Researching...' : 'Start Research'}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {results && (
        <div className="space-y-8">
          {/* Metrics Dashboard */}
          <div className="grid grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="text-sm text-gray-600">Confidence</div>
              <div className="text-2xl font-bold">{Math.round(results.result.overallConfidence * 100)}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Iterations</div>
              <div className="text-2xl font-bold">{results.result.iterations}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Cost</div>
              <div className="text-2xl font-bold">${results.result.cost.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Latency</div>
              <div className="text-2xl font-bold">{results.result.latencyMs}ms</div>
            </div>
          </div>

          {/* Report */}
          <div>
            <h2 className="text-xl font-semibold mb-2">Report</h2>
            <div className="prose max-w-none whitespace-pre-wrap">{results.outputs.report}</div>
          </div>

          {/* Slides Preview */}
          {results.outputs.slides.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-2">Slides</h2>
              <div className="space-y-4">
                {results.outputs.slides.map((slide: any, i: number) => (
                  <div key={i} className="p-4 border rounded-lg">
                    <h3 className="font-medium">{slide.title}</h3>
                    <ul className="mt-2 list-disc list-inside">
                      {slide.content.map((item: string, j: number) => (
                        <li key={j} className="text-sm text-gray-600">{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Knowledge Graph */}
          {results.outputs.graph.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-2">Knowledge Graph</h2>
              <div className="p-4 border rounded-lg">
                <pre className="text-sm overflow-auto">
                  {JSON.stringify(results.outputs.graph, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* Citations */}
          <div>
            <h2 className="text-xl font-semibold mb-2">Citations</h2>
            <ul className="space-y-2">
              {results.result.citations.map((c: any, i: number) => (
                <li key={i} className="flex items-center gap-2">
                  <a href={c.url} className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                    {c.title}
                  </a>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {Math.round(c.confidence * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
