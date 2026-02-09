import React from 'react';
import { ProjectTask, AgentPhase } from '../types';
import { CheckCircle2, CircleDashed, Loader2, ArrowRight } from 'lucide-react';

interface Props {
  tasks: ProjectTask[];
  phase: AgentPhase;
}

const TaskList: React.FC<Props> = ({ tasks, phase }) => {
  if (tasks.length === 0 && phase !== AgentPhase.ARCHITECTING) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mb-12 animate-fade-in">
      <div className="glass-card rounded-xl p-6 border-white/5 relative overflow-hidden">
        
        <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
          <div className="p-2 bg-violet-500/10 rounded-lg">
             <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse shadow-[0_0_10px_#a78bfa]"></div>
          </div>
          <h3 className="text-sm font-serif tracking-widest text-gray-400 uppercase">Orchestrator Plan</h3>
        </div>

        {tasks.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-gray-500 gap-3">
             <Loader2 className="animate-spin text-violet-glow" size={20} />
             <span className="font-mono text-xs">Analyzing requirements...</span>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task, idx) => (
              <div 
                key={task.id} 
                className={`
                  relative flex items-start gap-4 p-4 rounded-lg transition-all duration-500
                  ${task.status === 'active' ? 'bg-white/5 border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.1)]' : 'border border-transparent hover:bg-white/5'}
                `}
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="mt-1 shrink-0">
                  {task.status === 'completed' ? (
                    <CheckCircle2 className="text-green-400" size={18} />
                  ) : task.status === 'active' ? (
                    <Loader2 className="animate-spin text-violet-glow" size={18} />
                  ) : (
                    <CircleDashed className="text-gray-600" size={18} />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-medium font-sans ${task.status === 'active' ? 'text-white' : 'text-gray-400'}`}>
                    {task.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 font-light leading-relaxed">
                    {task.description}
                  </p>
                </div>

                {task.status === 'active' && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <span className="flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;