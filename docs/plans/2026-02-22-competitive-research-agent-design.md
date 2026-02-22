# Competitive Research Agent - Design Document

**Date:** 2026-02-22  
**Project:** Autonomous Research Agent for SaaS Competitive Analysis  
**Target Users:** Solo founders and small startup teams

## Problem Statement

Solo founders and small teams need a fast way to research competitors but lack the time and resources to manually gather, verify, and synthesize competitive intelligence. This tool automates the research process from query to actionable outputs.

## Core Features

1. **Query Decomposition** - Break research goals into 5-8 sub-questions covering product, pricing, market position, team, tech stack, and recent news
2. **Multi-Tool Execution** - Parallel web search (Firecrawl), data extraction, and fact validation
3. **Self-Critique Evaluation** - Iterative refinement loop that scores confidence and identifies gaps
4. **Multi-Format Output** - Structured report, slide deck, knowledge graph, and cited sources
5. **Input Flexibility** - Auto-discover competitors or manual list input
6. **Performance Tracking** - Cost, latency, and confidence metrics per query

## Architecture

```
User Query → Query Planner → Parallel Tool Execution → Evaluation Loop → Output Generation
```

### Components

| Component | Responsibility |
|-----------|----------------|
| Query Planner | Decompose user goal into search queries using function schema |
| Tool Orchestrator | Manage parallel/sequential execution, retries |
| Memory Store | Session-based context, avoid redundant research |
| Evaluator | Self-critique pass, confidence scoring |
| Cost Tracker | Log API spend and latency per query |
| Output Generator | Render report, slides, knowledge graph |

### Data Flow

1. Input company name(s) + research goal
2. Decompose into search queries
3. Execute in parallel, extract structured data
4. Evaluate confidence (0-100%), flag gaps
5. If confidence < 70%, refine and iterate
6. Synthesize into final outputs

## Outputs

- **Structured Report**: Markdown with key findings, sections
- **Slide Deck**: 5-7 slide auto-generated summary
- **Knowledge Graph**: Interactive node graph of company relationships
- **Citations**: URLs with timestamps and confidence scores

## Metrics

| Metric | Description |
|--------|-------------|
| Cost per query | Total API spend (Firecrawl, LLM) |
| Latency | Total time + per-step breakdown |
| Confidence score | Per-citation and overall report |
| Iterations | Refine cycles per query |

## Tech Stack

- **Framework**: Next.js (App Router)
- **AI**: Vercel AI SDK 6 with tool calling
- **Search**: Firecrawl, Perplexity/OpenAI
- **UI**: Tailwind + shadcn/ui
- **Knowledge Graph**: React Flow
- **Storage**: In-memory (session) or Redis

## Success Criteria

- [ ] User can input company name and receive full competitive analysis in < 2 minutes
- [ ] Report includes at least 5 sections with citations
- [ ] Confidence score displayed for each finding
- [ ] Cost and latency shown in dashboard after each query
- [ ] Knowledge graph visualizes at least 5 connected entities
- [ ] Slide deck generates automatically from findings
