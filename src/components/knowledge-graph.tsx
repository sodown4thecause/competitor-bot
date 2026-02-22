'use client';

import { useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
} from 'reactflow';
import 'reactflow/dist/style.css';

interface KnowledgeGraphProps {
  nodes: Array<{ id: string; label: string; type: string }>;
}

export function KnowledgeGraph({ nodes }: KnowledgeGraphProps) {
  const initialNodes: Node[] = useMemo(() => 
    nodes.map((n, i) => ({
      id: n.id,
      data: { label: n.label },
      position: { x: (i % 3) * 200, y: Math.floor(i / 3) * 150 },
    })), [nodes]
  );

  const initialEdges: Edge[] = useMemo(() => 
    nodes.flatMap((n, i) =>
      nodes.slice(0, i).map(target => ({
        id: `${n.id}-${target.id}`,
        source: n.id,
        target: target.id,
        type: 'smoothstep',
      }))
    ), [nodes]
  );

  return (
    <div className="h-96 border rounded-lg overflow-hidden">
      <ReactFlow
        nodes={initialNodes}
        edges={initialEdges}
      >
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}
