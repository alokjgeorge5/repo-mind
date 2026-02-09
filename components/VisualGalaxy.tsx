import React, { useMemo } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import { SystemDesign } from '../types';

interface Props {
  design: SystemDesign;
}

const VisualGalaxy: React.FC<Props> = ({ design }) => {
  const data = useMemo(() => {
    const nodes = [
      { id: 'root', name: design.concept.slice(0, 20) + '...', val: 30, color: '#a78bfa', group: 'core' },
      ...design.components.map(c => ({
        id: c.name,
        name: c.tool,
        val: 15,
        color: '#ffffff',
        group: 'component'
      }))
    ];

    const links = design.components.map(c => ({
      source: 'root',
      target: c.name
    }));

    return { nodes, links };
  }, [design]);

  return (
    <div className="w-full h-96 bg-black rounded-xl overflow-hidden relative">
        <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <h4 className="text-violet-200 font-serif text-xs tracking-widest uppercase">Galaxy View</h4>
        </div>
        <ForceGraph3D
            graphData={data}
            nodeLabel="name"
            nodeColor="color"
            nodeVal="val"
            backgroundColor="#00000000" // Transparent
            linkColor={() => '#a78bfa33'}
            linkOpacity={0.3}
            linkWidth={1}
            enableNodeDrag={false}
            showNavInfo={false}
        />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black via-transparent to-transparent"></div>
    </div>
  );
};

export default VisualGalaxy;
