import React from 'react';
import { AgentPhase } from '../types';

interface Props {
  phase: AgentPhase;
}

const AgentVisualizer: React.FC<Props> = ({ phase }) => {
  const steps = [
    { id: AgentPhase.ARCHITECTING, label: "ARCHITECT" },
    { id: AgentPhase.VISUALIZING, label: "VISUALIZE" },
    { id: AgentPhase.BUILDING, label: "BUILD" },
    { id: AgentPhase.SIMULATING, label: "SIMULATE" }
  ];

  const getStepStatus = (stepId: AgentPhase, currentPhase: AgentPhase) => {
    const phases = [AgentPhase.IDLE, AgentPhase.ARCHITECTING, AgentPhase.VISUALIZING, AgentPhase.BUILDING, AgentPhase.SIMULATING, AgentPhase.COMPLETED];
    const currentIndex = phases.indexOf(currentPhase);
    const stepIndex = phases.indexOf(stepId);
    
    if (currentIndex > stepIndex) return 'done';
    if (currentIndex === stepIndex) return 'active';
    return 'pending';
  };

  const progressWidth = () => {
    switch(phase) {
      case AgentPhase.IDLE: return '0%';
      case AgentPhase.ARCHITECTING: return '12%';
      case AgentPhase.VISUALIZING: return '37%';
      case AgentPhase.BUILDING: return '62%';
      case AgentPhase.SIMULATING: return '87%';
      case AgentPhase.COMPLETED: return '100%';
      default: return '0%';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto my-12">
      <div className="flex items-center justify-between relative px-8">
        {/* Lines */}
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/10 -z-10"></div>
        <div 
            className="absolute top-1/2 left-0 h-[1px] bg-violet-glow shadow-[0_0_10px_rgba(167,139,250,0.5)] -z-10 transition-all duration-1000"
            style={{ width: progressWidth() }}
        ></div>

        {steps.map((step) => {
            const status = getStepStatus(step.id, phase);
            const isActive = status === 'active';
            const isDone = status === 'done';
            
            return (
                <div key={step.id} className="flex flex-col items-center gap-3 relative">
                    <div className={`
                        w-3 h-3 rounded-full border transition-all duration-500 z-10
                        ${isActive ? 'bg-violet-glow border-violet-glow shadow-[0_0_20px_rgba(167,139,250,0.8)] scale-125' : 
                          isDone ? 'bg-background-dark border-violet-glow' : 'bg-background-dark border-white/20'}
                    `}></div>
                    <span className={`
                        text-[10px] font-mono tracking-[0.2em] absolute top-8 transition-all duration-500
                        ${isActive ? 'text-violet-glow opacity-100 translate-y-0' : 
                          isDone ? 'text-gray-500 opacity-60' : 'text-gray-700 opacity-40'}
                    `}>
                        {step.label}
                    </span>
                </div>
            )
        })}
      </div>
    </div>
  );
};

export default AgentVisualizer;
