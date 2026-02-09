import React, { useMemo } from 'react';
import ReactFlow, { Background, Controls, Handle, Position } from 'reactflow';
import { SystemDesign } from '../types';
import { Cpu } from 'lucide-react';

interface Props {
  design: SystemDesign;
}

// Custom Glass Node
const GlassNode = ({ data }: { data: { label: string, sub: string } }) => (
  <div className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 backdrop-blur-md shadow-xl min-w-[150px]">
    <Handle type="target" position={Position.Left} className="!bg-violet-500" />
    <div className="flex items-center gap-2 mb-1">
        <Cpu size={12} className="text-violet-400" />
        <div className="text-[10px] uppercase text-gray-500 font-mono tracking-wider">{data.label}</div>
    </div>
    <div className="text-xs text-white font-medium">{data.sub}</div>
    <Handle type="source" position={Position.Right} className="!bg-violet-500" />
  </div>
);

const nodeTypes = { glass: GlassNode };

const VisualCircuit: React.FC<Props> = ({ design }) => {
  const { nodes, edges } = useMemo(() => {
    const initialNodes = [
        {
            id: 'root',
            type: 'glass',
            position: { x: 50, y: 150 },
            data: { label: 'System Core', sub: 'Main App' },
        }
    ];

    const initialEdges = [];

    // Simple auto-layout math
    design.components.forEach((c, i) => {
        initialNodes.push({
            id: c.name,
            type: 'glass',
            position: { x: 300, y: 50 + (i * 100) },
            data: { label: c.name, sub: c.tool },
        });

        initialEdges.push({
            id: `e-root-${c.name}`,
            source: 'root',
            target: c.name,
            animated: true,
            style: { stroke: '#a78bfa', strokeWidth: 1 },
        });
    });

    return { nodes: initialNodes, edges: initialEdges };
  }, [design]);

  return (
    <div className="w-full h-96 bg-[#0a0a0f] rounded-xl overflow-hidden border border-white/5 relative">
         <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <h4 className="text-emerald-200 font-serif text-xs tracking-widest uppercase">Circuit View</h4>
        </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#333" gap={20} size={1} />
        <Controls className="bg-white/10 border border-white/10 text-white fill-white" />
      </ReactFlow>
    </div>
  );
};

export default VisualCircuit;
