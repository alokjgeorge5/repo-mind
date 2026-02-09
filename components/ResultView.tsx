import React, { useEffect, useRef, useState } from 'react';
import { SystemDesign, GeneratedFile, SimulationResult } from '../types';
import { Copy, FileCode, Check, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

declare global {
  interface Window {
    mermaid: any;
  }
}

interface Props {
  design: SystemDesign;
  diagram: string | null;
  files: GeneratedFile[];
  simulation: SimulationResult | null;
}

const MermaidRenderer = ({ chart }: { chart: string }) => {
    const [svg, setSvg] = useState<string>('');

    useEffect(() => {
        if (window.mermaid && chart) {
            const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
            window.mermaid.render(id, chart).then((result: any) => {
                setSvg(result.svg);
            }).catch((err: any) => console.error("Mermaid Render Error:", err));
        }
    }, [chart]);

    if (!svg) {
        return (
            <div className="h-64 w-full flex flex-col items-center justify-center gap-4 bg-white/5 rounded-xl border border-white/5 animate-pulse relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 animate-[shimmer_2s_infinite]"></div>
                <Loader2 className="w-10 h-10 text-violet-glow animate-spin z-10" />
                <span className="text-xs font-mono text-violet-200/50 uppercase tracking-widest z-10">Rendering Blueprint...</span>
            </div>
        );
    }

    return (
        <div 
            className="w-full overflow-x-auto flex justify-center p-6 bg-white/5 rounded-xl border border-white/5"
            dangerouslySetInnerHTML={{ __html: svg }} 
        />
    );
};

const FileViewer = ({ files }: { files: GeneratedFile[] }) => {
    const [activeTab, setActiveTab] = useState(0);

    return (
        <div className="mt-8 border border-white/10 rounded-xl overflow-hidden bg-[#0a0a0f]">
            <div className="flex border-b border-white/5 overflow-x-auto">
                {files.map((file, idx) => (
                    <button
                        key={idx}
                        onClick={() => setActiveTab(idx)}
                        className={`px-4 py-3 text-xs font-mono flex items-center gap-2 border-r border-white/5 transition-colors
                            ${activeTab === idx ? 'bg-white/5 text-violet-glow' : 'text-gray-500 hover:text-gray-300'}
                        `}
                    >
                        <FileCode size={14} />
                        {file.name}
                    </button>
                ))}
            </div>
            <div className="p-4 overflow-x-auto max-h-[400px]">
                 <pre className="text-xs font-mono text-gray-300 leading-relaxed">
                     {files[activeTab].content}
                 </pre>
            </div>
        </div>
    )
}

const ResultView: React.FC<Props> = ({ design, diagram, files, simulation }) => {
  return (
    <div className="w-full max-w-4xl mx-auto mt-12 animate-fade-in pb-32 space-y-8">
      
      {/* 1. Architecture Card */}
      <div className="glass-card rounded-2xl p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-glow/5 rounded-full blur-[80px] pointer-events-none"></div>
        
        <h2 className="text-2xl font-serif text-white mb-2">System Architecture</h2>
        <p className="text-gray-400 font-light italic mb-8 border-l-2 border-violet-500/30 pl-4">
            {design.concept}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {design.components.map((comp, idx) => (
                <div key={idx} className="p-5 rounded-lg bg-white/5 border border-white/5 hover:border-violet-500/30 transition-all group">
                    <div className="text-xs text-violet-400 font-mono mb-2 uppercase tracking-wider">{comp.name}</div>
                    <div className="text-lg text-white font-medium mb-1">{comp.tool}</div>
                    <div className="text-sm text-gray-400 mb-4">{comp.reason}</div>
                    
                    {/* The Why Engine Details */}
                    {(comp.runnerUp || comp.rejectionReason) && (
                        <div className="mt-4 pt-4 border-t border-white/5 text-xs">
                             <div className="flex items-center gap-2 text-gray-500 mb-1">
                                <span className="text-[10px] uppercase tracking-wide opacity-50">Runner Up</span>
                                <span className="text-gray-400">{comp.runnerUp}</span>
                             </div>
                             <div className="text-gray-600 italic">
                                "{comp.rejectionReason}"
                             </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
      </div>

      {/* 2. Visualizer Card */}
      {diagram && (
          <div className="glass-card rounded-2xl p-4 md:p-8 border-violet-500/20">
              <div className="flex items-center justify-between mb-4 px-4">
                 <h2 className="text-xl font-serif text-violet-200">Blueprint</h2>
                 <span className="text-[10px] font-mono text-gray-600 border border-white/10 px-2 py-1 rounded">MERMAID.JS</span>
              </div>
              <MermaidRenderer chart={diagram} />
          </div>
      )}

      {/* 3. Chaos Engineering Simulator */}
      {simulation && (
          <div className="glass-card rounded-2xl p-8 border-red-500/20 bg-red-900/5 relative overflow-hidden">
             <div className="absolute -right-10 -top-10 text-red-500/5 text-9xl font-black rotate-12 select-none">CHAOS</div>
             
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-red-500/10 rounded-lg text-red-400">
                    <AlertTriangle size={20} />
                </div>
                <div>
                    <h2 className="text-lg font-serif text-red-200">Pre-Mortem Simulation</h2>
                    <p className="text-xs text-red-400/60 font-mono uppercase tracking-widest">{simulation.scenario}</p>
                </div>
             </div>

             <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-black/20 p-4 rounded-lg border border-red-500/10">
                    <h3 className="text-red-400 text-xs uppercase tracking-wide mb-2 font-mono">Critical Failure Point</h3>
                    <p className="text-gray-300 text-sm leading-relaxed">
                        {simulation.failurePoint}
                    </p>
                </div>
                <div className="bg-black/20 p-4 rounded-lg border border-green-500/10">
                    <div className="flex items-center gap-2 mb-2">
                        <ShieldCheck size={14} className="text-green-400" />
                        <h3 className="text-green-400 text-xs uppercase tracking-wide font-mono">Mitigation Strategy</h3>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">
                        {simulation.solution}
                    </p>
                </div>
             </div>
          </div>
      )}

      {/* 4. Builder Card */}
      {files.length > 0 && (
          <div className="glass-card rounded-2xl p-8 md:p-12">
             <h2 className="text-xl font-serif text-white mb-6">Starter Kit</h2>
             <FileViewer files={files} />
          </div>
      )}

    </div>
  );
};

export default ResultView;
