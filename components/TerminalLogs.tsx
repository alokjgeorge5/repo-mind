
import React, { useEffect, useRef } from 'react';
import { AgentLog, AgentPhase } from '../types';

interface Props {
  logs: AgentLog[];
}

const TerminalLogs: React.FC<Props> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  if (logs.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 font-mono text-xs overflow-hidden">
      <div className="space-y-1.5 p-4 rounded-lg bg-black/20 border border-white/5">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-4 text-gray-500 animate-fade-in items-baseline">
            <span className="opacity-30 shrink-0 w-12 text-right">
              {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second:'2-digit' })}
            </span>
            <span className={
              log.phase === AgentPhase.ERROR ? 'text-red-400' :
              log.message.includes('>>') ? 'text-violet-glow/90 font-medium' : 'text-gray-400'
            }>
              {log.message.replace('>>', '')}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default TerminalLogs;
