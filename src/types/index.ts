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
