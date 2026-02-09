import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ResearchResult } from '../types';
import { ExternalLink, Copy, Check } from 'lucide-react';

// Extend the Window interface to allow the mermaid property
declare global {
  interface Window {
    mermaid: any;
  }
}

interface Props {
  markdown: string;
  research: ResearchResult | null;
}

const MermaidChart = ({ chart }: { chart: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [svg, setSvg] = useState<string>('');

    useEffect(() => {
        if (window.mermaid) {
            const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
            window.mermaid.render(id, chart).then((result: any) => {
                setSvg(result.svg);
            }).catch((err: any) => console.error("Mermaid Render Error:", err));
        }
    }, [chart]);

    return (
        <div 
            className="my-8 flex justify-center p-4 rounded-xl bg-white/5 border border-white/10 overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: svg }} 
        />
    );
};

const ReportView: React.FC<Props> = ({ markdown, research }) => {
  return (
    <div className="w-full max-w-4xl mx-auto mt-12 animate-fade-in pb-20">
      
      {/* Main Glass Card */}
      <div className="glass-card rounded-2xl p-8 md:p-12 relative overflow-hidden">
        {/* Glow effect behind card */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-glow/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <article className="prose prose-invert prose-lg max-w-none">
          <ReactMarkdown
            components={{
              h1: ({node, ...props}) => <h1 className="text-4xl md:text-5xl font-serif font-medium text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-white to-violet-200 mb-8 pb-4 border-b border-white/10" {...props} />,
              h2: ({node, ...props}) => <h2 className="text-2xl font-serif text-violet-glow mt-12 mb-6 flex items-center gap-3" {...props} />,
              p: ({node, ...props}) => <p className="text-gray-300 leading-relaxed font-light mb-4" {...props} />,
              ul: ({node, ...props}) => <ul className="space-y-3 my-6 list-none ml-0" {...props} />,
              li: ({node, children, ...props}) => (
                <li className="flex gap-3 text-gray-300 font-light" {...props}>
                    <span className="text-violet-glow mt-1.5 text-xs">◆</span>
                    <span>{children}</span>
                </li>
              ),
              code: ({node, inline, className, children, ...props}: any) => {
                  const match = /language-(\w+)/.exec(className || '');
                  const isMermaid = match && match[1] === 'mermaid';
                  
                  if (isMermaid) {
                      return <MermaidChart chart={String(children).replace(/\n$/, '')} />;
                  }

                  return !inline ? (
                    <div className="my-6 rounded-lg overflow-hidden border border-white/10 bg-[#0a0a0f]">
                       <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/5">
                            <span className="text-xs text-gray-500 font-mono lowercase">{match ? match[1] : 'code'}</span>
                       </div>
                       <pre className="p-4 overflow-x-auto text-sm font-mono text-gray-300">
                         <code className={className} {...props}>{children}</code>
                       </pre>
                    </div>
                  ) : (
                    <code className="bg-white/10 px-1.5 py-0.5 rounded text-violet-200 font-mono text-sm border border-white/5" {...props}>{children}</code>
                  )
              },
              blockquote: ({node, ...props}) => <blockquote className="border-l-2 border-violet-glow/50 pl-6 py-2 italic text-gray-400 my-8" {...props} />
            }}
          >
            {markdown}
          </ReactMarkdown>
        </article>
      </div>

    </div>
  );
};

export default ReportView;