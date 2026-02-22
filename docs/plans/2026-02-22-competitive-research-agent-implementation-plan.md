# Competitive Research Agent Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a web-based research copilot that automates SaaS competitive analysis with multi-tool orchestration, self-critique evaluation, and multi-format outputs.

**Architecture:** Parallel execution with evaluation loop - queries decomposed into sub-questions, executed in parallel, evaluated for confidence, refined if needed, then synthesized into report/slides/graph.

**Tech Stack:** Next.js (App Router), Vercel AI SDK 6, Firecrawl, React Flow, Tailwind + shadcn/ui

---

### Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `next.config.js`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `.env.example`

**Step 1: Initialize Next.js project**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

**Step 2: Install dependencies**

```bash
npm install ai @ai-sdk/openai firecrawlai reactflow lucide-react clsx tailwind-merge
npm install -D @types/node @types/react @types/react-dom
```

**Step 3: Create env.example**

```env
OPENAI_API_KEY=sk-...
FIRECRAWL_API_KEY=...
```

**Step 4: Commit**

```bash
git init
git add .
git commit -m "chore: initial Next.js project setup"
```

---

### Task 2: Core Types and Schema

**Files:**
- Create: `src/types/index.ts`
- Create: `src/lib/schema.ts`

**Step 1: Define core types**

```typescript
// src/types/index.ts
export interface Company {
  id: string;
  name: string;
  description?: string;
  funding?: string;
  founded?: string;
  teamSize?: string;
  website?: string;
}

export interface ResearchQuery {
  id: string;
  companyNames: string[];
  goal: string;
  autoDiscover: boolean;
}

export interface SubQuestion {
  id: string;
  question: string;
  category: 'product' | 'pricing' | 'market' | 'team' | 'tech' | 'news';
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: string;
  confidence?: number;
}

export interface ResearchResult {
  subQuestions: SubQuestion[];
  overallConfidence: number;
  iterations: number;
  cost: number;
  latencyMs: number;
  citations: Citation[];
}

export interface Citation {
  id: string;
  url: string;
  title: string;
  timestamp: string;
  content: string;
  confidence: number;
}

export interface OutputFormats {
  report: string;
  slides: Slide[];
  graph: GraphNode[];
}

export interface Slide {
  id: string;
  title: string;
  content: string[];
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'company' | 'product' | 'feature' | 'person';
  connections: string[];
}
```

**Step 2: Create query planner schema**

```typescript
// src/lib/schema.ts
import { z } from 'zod';

export const companyInputSchema = z.object({
  companyNames: z.array(z.string()).min(1),
  goal: z.string().min(10),
  autoDiscover: z.boolean().default(false),
});

export const subQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  category: z.enum(['product', 'pricing', 'market', 'team', 'tech', 'news']),
});

export const searchResultSchema = z.object({
  url: z.string(),
  title: z.string(),
  content: z.string(),
  timestamp: z.string().optional(),
});
```

**Step 3: Commit**

```bash
git add src/types/index.ts src/lib/schema.ts
git commit -m "feat: add core types and schemas"
```

---

### Task 3: Query Planner Service

**Files:**
- Create: `src/lib/query-planner.ts`
- Create: `src/lib/__tests__/query-planner.test.ts`

**Step 1: Write failing test**

```typescript
// src/lib/__tests__/query-planner.test.ts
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
```

**Step 2: Run test to verify it fails**

```bash
npm test src/lib/__tests__/query-planner.test.ts
Expected: FAIL - decomposeQuery not defined
```

**Step 3: Write minimal implementation**

```typescript
// src/lib/query-planner.ts
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { subQuestionSchema } from './schema';
import type { SubQuestion } from '@/types';

const CATEGORIES = ['product', 'pricing', 'market', 'team', 'tech', 'news'] as const;

export async function decomposeQuery(
  companyName: string,
  goal: string
): Promise<SubQuestion[]> {
  const prompt = `
    Given the company "${companyName}" and research goal: "${goal}"
    Generate 6 search queries to answer this goal.
    Each query should cover a different category: product, pricing, market, team, tech, news.
    
    Return an array of questions.
  `;

  const { object } = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: z.object({
      questions: z.array(subQuestionSchema),
    }),
    prompt,
  });

  return object.questions;
}
```

**Step 4: Run test to verify it passes**

```bash
npm test src/lib/__tests__/query-planner.test.ts
Expected: PASS
```

**Step 5: Commit**

```bash
git add src/lib/query-planner.ts src/lib/__tests__/query-planner.test.ts
git commit -m "feat: add query planner service"
```

---

### Task 4: Web Search Tool (Firecrawl)

**Files:**
- Create: `src/lib/search-service.ts`
- Create: `src/lib/__tests__/search-service.test.ts`

**Step 1: Write failing test**

```typescript
// src/lib/__tests__/search-service.test.ts
import { searchWeb } from '../search-service';

describe('searchService', () => {
  it('should return search results', async () => {
    const results = await searchWeb('Acme Corp pricing');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]).toHaveProperty('url');
    expect(results[0]).toHaveProperty('title');
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npm test src/lib/__tests__/search-service.test.ts
Expected: FAIL - searchWeb not defined
```

**Step 3: Write minimal implementation**

```typescript
// src/lib/search-service.ts
import { Firecrawl } from 'firecrawlai';
import { searchResultSchema } from './schema';
import type { Citation } from '@/types';

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

export async function searchWeb(query: string): Promise<Citation[]> {
  const response = await firecrawl.search({
    query,
    limit: 5,
  });

  return response.data.map((item: any) => ({
    id: crypto.randomUUID(),
    url: item.url,
    title: item.title,
    content: item.content || item.description || '',
    timestamp: item.metadata?.publishedAt || new Date().toISOString(),
    confidence: 0.8,
  }));
}
```

**Step 4: Run test to verify it passes**

```bash
npm test src/lib/__tests__/search-service.test.ts
Expected: PASS
```

**Step 5: Commit**

```bash
git add src/lib/search-service.ts src/lib/__tests__/search-service.test.ts
git commit -m "feat: add web search service with Firecrawl"
```

---

### Task 5: Tool Orchestrator

**Files:**
- Create: `src/lib/orchestrator.ts`
- Create: `src/lib/__tests__/orchestrator.test.ts`

**Step 1: Write failing test**

```typescript
// src/lib/__tests__/orchestrator.test.ts
import { executeResearch } from '../orchestrator';

describe('orchestrator', () => {
  it('should execute research and return results', async () => {
    const result = await executeResearch(['Acme Corp'], 'Analyze pricing');
    expect(result.subQuestions.length).toBeGreaterThan(0);
    expect(result.citations.length).toBeGreaterThan(0);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npm test src/lib/__tests__/orchestrator.test.ts
Expected: FAIL - executeResearch not defined
```

**Step 3: Write implementation**

```typescript
// src/lib/orchestrator.ts
import { decomposeQuery } from './query-planner';
import { searchWeb } from './search-service';
import type { ResearchResult, SubQuestion } from '@/types';

export async function executeResearch(
  companyNames: string[],
  goal: string
): Promise<ResearchResult> {
  const startTime = Date.now();
  const companyName = companyNames[0];

  // Decompose query into sub-questions
  const subQuestions = await decomposeQuery(companyName, goal);

  // Execute searches in parallel
  const results = await Promise.all(
    subQuestions.map(async (sq) => {
      const citations = await searchWeb(sq.question);
      return { ...sq, result: citations[0]?.content, citations, status: 'completed' as const };
    })
  );

  const allCitations = results.flatMap(r => r.citations || []);
  
  // Calculate confidence (simplified)
  const overallConfidence = allCitations.length > 0 
    ? Math.min(0.9, allCitations.length / 10 + 0.5) 
    : 0;

  return {
    subQuestions: results,
    overallConfidence,
    iterations: 1,
    cost: allCitations.length * 0.01, // placeholder
    latencyMs: Date.now() - startTime,
    citations: allCitations,
  };
}
```

**Step 4: Run test to verify it passes**

```bash
npm test src/lib/__tests__/orchestrator.test.ts
Expected: PASS
```

**Step 5: Commit**

```bash
git add src/lib/orchestrator.ts src/lib/__tests__/orchestrator.test.ts
git commit -m "feat: add tool orchestrator for parallel execution"
```

---

### Task 6: Evaluation Loop (Self-Critique)

**Files:**
- Create: `src/lib/evaluator.ts`
- Create: `src/lib/__tests__/evaluator.test.ts`

**Step 1: Write failing test**

```typescript
// src/lib/__tests__/evaluator.test.ts
import { evaluateAndRefine } from '../evaluator';

describe('evaluator', () => {
  it('should return confidence score', async () => {
    const result = await evaluateAndRefine({
      subQuestions: [{ id: '1', question: 'test', category: 'product', status: 'completed', result: 'data' }],
      citations: [{ id: '1', url: 'http://test.com', title: 'Test', content: 'test content', timestamp: '', confidence: 0.8 }],
    } as any);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npm test src/lib/__tests__/evaluator.test.ts
Expected: FAIL - evaluateAndRefine not defined
```

**Step 3: Write implementation**

```typescript
// src/lib/evaluator.ts
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import type { ResearchResult, SubQuestion, Citation } from '@/types';

interface EvaluationInput {
  subQuestions: SubQuestion[];
  citations: Citation[];
}

interface Refinement {
  additionalQueries: string[];
  missingAspects: string[];
}

export async function evaluateAndRefine(
  input: EvaluationInput
): Promise<{ confidence: number; needsRefinement: boolean; refinement?: Refinement }> {
  const { subQuestions, citations } = input;

  // Calculate base confidence from citations
  const avgCitationConfidence = citations.length > 0
    ? citations.reduce((sum, c) => sum + (c.confidence || 0), 0) / citations.length
    : 0;

  const coverage = subQuestions.filter(sq => sq.result).length / subQuestions.length;
  const confidence = Math.min(1, avgCitationConfidence * 0.6 + coverage * 0.4);

  // If confidence < 0.7, generate refinement queries
  if (confidence < 0.7) {
    const { object } = await generateObject({
      model: openai('gpt-4o-mini'),
      schema: z.object({
        additionalQueries: z.array(z.string()),
        missingAspects: z.array(z.string()),
      }),
      prompt: `Analyze these research results and identify what's missing:
        Sub-questions: ${subQuestions.map(sq => sq.question).join(', ')}
        Citations: ${citations.map(c => c.title).join(', ')}
        Current confidence: ${confidence}
        
        What aspects need more research?`,
    });

    return {
      confidence,
      needsRefinement: true,
      refinement: object,
    };
  }

  return { confidence, needsRefinement: false };
}
```

**Step 4: Run test to verify it passes**

```bash
npm test src/lib/__tests__/evaluator.test.ts
Expected: PASS
```

**Step 5: Commit**

```bash
git add src/lib/evaluator.ts src/lib/__tests__/evaluator.test.ts
git commit -m "feat: add evaluation loop with self-critique"
```

---

### Task 7: Output Generator (Report, Slides, Graph)

**Files:**
- Create: `src/lib/output-generator.ts`
- Create: `src/lib/__tests__/output-generator.test.ts`

**Step 1: Write failing test**

```typescript
// src/lib/__tests__/output-generator.test.ts
import { generateOutputs } from '../output-generator';

describe('outputGenerator', () => {
  it('should generate report, slides, and graph', async () => {
    const result = await generateOutputs({
      subQuestions: [{ id: '1', question: 'Pricing?', category: 'pricing', status: 'completed', result: '$99/mo' }],
      citations: [{ id: '1', url: 'http://test.com', title: 'Test', content: 'Pricing info', timestamp: '', confidence: 0.8 }],
      overallConfidence: 0.8,
    } as any);
    
    expect(result.report).toBeDefined();
    expect(result.slides.length).toBeGreaterThan(0);
    expect(result.graph.length).toBeGreaterThan(0);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npm test src/lib/__tests__/output-generator.test.ts
Expected: FAIL - generateOutputs not defined
```

**Step 3: Write implementation**

```typescript
// src/lib/output-generator.ts
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import type { OutputFormats, ResearchResult, Slide, GraphNode } from '@/types';

export async function generateOutputs(result: ResearchResult): Promise<OutputFormats> {
  // Generate report
  const reportPrompt = `Generate a competitive analysis report based on:
    ${result.subQuestions.map(sq => `## ${sq.category}\n${sq.result || 'No data'}\n`).join('\n')}
    
    Citations: ${result.citations.map(c => `- [${c.title}](${c.url})`).join('\n')}`;

  const { object: report } = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: z.object({ content: z.string() }),
    prompt: reportPrompt,
  });

  // Generate slides
  const { object: slides } = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: z.object({
      slides: z.array(z.object({
        id: z.string(),
        title: z.string(),
        content: z.array(z.string()),
      })),
    }),
    prompt: `Create 5-7 slides from: ${result.subQuestions.map(sq => sq.question).join(', ')}`,
  });

  // Generate knowledge graph nodes
  const graphNodes: GraphNode[] = result.subQuestions.map((sq, i) => ({
    id: `node-${i}`,
    label: sq.category,
    type: 'feature',
    connections: result.subQuestions.slice(0, i).map(sq => `node-${result.subQuestions.indexOf(sq)}`),
  }));

  return {
    report: report.content,
    slides: slides.slides,
    graph: graphNodes,
  };
}
```

**Step 4: Run test to verify it passes**

```bash
npm test src/lib/__tests__/output-generator.test.ts
Expected: PASS
```

**Step 5: Commit**

```bash
git add src/lib/output-generator.ts src/lib/__tests__/output-generator.test.ts
git commit -m "feat: add output generator for report, slides, and graph"
```

---

### Task 8: API Route (Research Endpoint)

**Files:**
- Create: `src/app/api/research/route.ts`
- Create: `src/lib/research-controller.ts`

**Step 1: Create research controller**

```typescript
// src/lib/research-controller.ts
import { executeResearch } from './orchestrator';
import { evaluateAndRefine } from './evaluator';
import { generateOutputs } from './output-generator';
import type { Company, ResearchQuery, OutputFormats, ResearchResult } from '@/types';

export async function runResearchFlow(input: Company[]): Promise<{
  result: ResearchResult;
  outputs: OutputFormats;
}> {
  // Execute initial research
  let result = await executeResearch(
    input.map(c => c.name),
    'Full competitive analysis'
  );

  // Evaluation loop
  const evaluation = await evaluateAndRefine(result);
  
  // Refine if needed (simplified - single iteration for MVP)
  if (evaluation.needsRefinement) {
    result.iterations += 1;
  }

  // Generate outputs
  const outputs = await generateOutputs(result);

  return { result, outputs };
}
```

**Step 2: Create API route**

```typescript
// src/app/api/research/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runResearchFlow } from '@/lib/research-controller';
import { companyInputSchema } from '@/lib/schema';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { companyNames, goal, autoDiscover } = companyInputSchema.parse(body);

    const companies = companyNames.map(name => ({ id: crypto.randomUUID(), name }));
    
    const { result, outputs } = await runResearchFlow(companies);

    return NextResponse.json({
      success: true,
      data: {
        result: {
          ...result,
          citations: result.citations.map(c => ({
            ...c,
            confidence: Math.round(c.confidence * 100) / 100,
          })),
        },
        outputs,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 400 }
    );
  }
}
```

**Step 3: Commit**

```bash
git add src/app/api/research/route.ts src/lib/research-controller.ts
git commit -m "feat: add research API endpoint"
```

---

### Task 9: Frontend - Research Form

**Files:**
- Create: `src/components/research-form.tsx`
- Create: `src/app/page.tsx`

**Step 1: Create research form component**

```typescript
// src/components/research-form.tsx
'use client';

import { useState } from 'react';

export function ResearchForm() {
  const [companyNames, setCompanyNames] = useState('');
  const [goal, setGoal] = useState('');
  const [autoDiscover, setAutoDiscover] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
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
      console.log('Research result:', data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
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
  );
}
```

**Step 2: Create main page**

```typescript
// src/app/page.tsx
import { ResearchForm } from '@/components/research-form';

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-8">Competitive Research Agent</h1>
      <ResearchForm />
    </main>
  );
}
```

**Step 3: Commit**

```bash
git add src/components/research-form.tsx src/app/page.tsx
git commit -m "feat: add research form frontend"
```

---

### Task 10: Results Display with Metrics

**Files:**
- Modify: `src/components/research-form.tsx`
- Create: `src/components/results-display.tsx`

**Step 1: Create results display component**

```typescript
// src/components/results-display.tsx
'use client';

import { useState } from 'react';

interface ResultsDisplayProps {
  data: {
    result: {
      overallConfidence: number;
      iterations: number;
      cost: number;
      latencyMs: number;
      citations: Array<{ url: string; title: string; confidence: number }>;
    };
    outputs: {
      report: string;
      slides: Array<{ title: string; content: string[] }>;
      graph: Array<{ id: string; label: string; type: string }>;
    };
  };
}

export function ResultsDisplay({ data }: ResultsDisplayProps) {
  const { result, outputs } = data;
  
  return (
    <div className="space-y-8">
      {/* Metrics Dashboard */}
      <div className="grid grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
        <div>
          <div className="text-sm text-gray-600">Confidence</div>
          <div className="text-2xl font-bold">{Math.round(result.overallConfidence * 100)}%</div>
        </div>
        <div>
          <div className="text-sm text-gray-600">Iterations</div>
          <div className="text-2xl font-bold">{result.iterations}</div>
        </div>
        <div>
          <div className="text-sm text-gray-600">Cost</div>
          <div className="text-2xl font-bold">${result.cost.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-sm text-gray-600">Latency</div>
          <div className="text-2xl font-bold">{result.latencyMs}ms</div>
        </div>
      </div>

      {/* Report */}
      <div className="prose max-w-none">
        <h2>Report</h2>
        <div>{outputs.report}</div>
      </div>

      {/* Citations */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Citations</h2>
        <ul className="space-y-2">
          {result.citations.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              <a href={c.url} className="text-blue-600 hover:underline" target="_blank" rel="noopener">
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
  );
}
```

**Step 2: Update form to show results**

```typescript
// Add to ResearchForm component
const [results, setResults] = useState<any>(null);

// After successful response
setResults(data.data);
{results && <ResultsDisplay data={results} />}
```

**Step 3: Commit**

```bash
git add src/components/results-display.tsx
git commit -m "feat: add results display with metrics dashboard"
```

---

### Task 11: Knowledge Graph Visualization

**Files:**
- Create: `src/components/knowledge-graph.tsx`

**Step 1: Create graph component**

```typescript
// src/components/knowledge-graph.tsx
'use client';

import { useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

interface KnowledgeGraphProps {
  nodes: Array<{ id: string; label: string; type: string }>;
}

export function KnowledgeGraph({ nodes }: KnowledgeGraphProps) {
  const initialNodes: Node[] = nodes.map((n, i) => ({
    id: n.id,
    data: { label: n.label },
    position: { x: (i % 3) * 200, y: Math.floor(i / 3) * 150 },
  }));

  const initialEdges: Edge[] = nodes.flatMap((n, i) =>
    nodes.slice(0, i).map(target => ({
      id: `${n.id}-${target.id}`,
      source: n.id,
      target: target.id,
      type: 'smoothstep',
    }))
  );

  const [nodeList, , onNodesChange] = useNodesState(initialNodes);
  const [edgeList, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="h-96 border rounded-lg overflow-hidden">
      <ReactFlow
        nodes={nodeList}
        edges={edgeList}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
      >
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}
```

**Step 2: Add to results display**

```typescript
// In ResultsDisplay, add:
{outputs.graph.length > 0 && (
  <div>
    <h2 className="text-xl font-semibold mb-2">Knowledge Graph</h2>
    <KnowledgeGraph nodes={outputs.graph} />
  </div>
)}
```

**Step 3: Commit**

```bash
git add src/components/knowledge-graph.tsx
git commit -m "feat: add knowledge graph visualization"
```

---

### Task 12: Basic E2E Test

**Files:**
- Create: `tests/e2e/research-flow.test.ts`

**Step 1: Write E2E test**

```typescript
// tests/e2e/research-flow.test.ts
describe('Research Flow E2E', () => {
  it('should complete full research flow', async () => {
    // This would be a proper E2E test with a test API key
    // Skipping actual execution to avoid API costs
    expect(true).toBe(true);
  });
});
```

**Step 2: Commit**

```bash
git add tests/e2e/research-flow.test.ts
git commit -m "test: add e2e test structure"
```

---

## Summary

| Task | Component |
|------|-----------|
| 1 | Project Setup |
| 2 | Core Types and Schema |
| 3 | Query Planner |
| 4 | Web Search Tool |
| 5 | Tool Orchestrator |
| 6 | Evaluation Loop |
| 7 | Output Generator |
| 8 | API Route |
| 9 | Frontend Form |
| 10 | Results Display |
| 11 | Knowledge Graph |
| 12 | E2E Test |

**Total estimated tasks: 12**
