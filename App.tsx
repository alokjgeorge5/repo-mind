
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AgentProvider, useAgent } from './context/AgentContext';
import { ChatMessage, CompleteData, SystemDesign, AgentPhase, ProjectTask, Repository, VisionAnalysis } from './types';
import * as geminiService from './services/geminiService';
import * as architectService from './services/architect';
import * as visualizerService from './services/visualizer';
import * as builderService from './services/builder';
import * as simulatorService from './services/simulator';
import { searchGitHub } from './services/tools';
import { Github, Search, AlertCircle, Star, ExternalLink, Loader2, ArrowRight, Share2, Upload, X, Eye, Globe, Copy, Check } from 'lucide-react';

declare global {
    interface Window {
        mermaid: any;
    }
}

// --- UTILS ---
const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};

// --- VISUAL COMPONENTS ---

const CopyButton: React.FC<{ text: string, className?: string }> = ({ text, className = "" }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <button 
            onClick={handleCopy} 
            className={`flex items-center gap-1.5 text-[10px] font-medium transition-all hover:bg-white/5 px-2 py-1 rounded ${copied ? 'text-emerald-400' : 'text-gray-400 hover:text-white'} ${className}`}
            title="Copy to clipboard"
        >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied!' : 'Copy'}
        </button>
    );
};

const ImageUpload: React.FC = () => {
    const { state, setCurrentImage } = useAgent();
    const [isDragging, setIsDragging] = useState(false);
    const [pasteFeedback, setPasteFeedback] = useState(false);

    const handleFile = useCallback(async (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const base64 = await convertFileToBase64(file);
            setCurrentImage(base64);
            setPasteFeedback(true);
            setTimeout(() => setPasteFeedback(false), 2000);
        }
    }, [setCurrentImage]);

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    // Paste support
    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const blob = items[i].getAsFile();
                    if (blob) {
                        e.preventDefault(); // Stop default paste (e.g. into input)
                        handleFile(blob);
                        return;
                    }
                }
            }
        };
        
        document.addEventListener('paste', handlePaste);
        return () => document.removeEventListener('paste', handlePaste);
    }, [handleFile]);

    return (
        <div className="mb-6 w-full max-w-2xl mx-auto">
            {!state.currentImage ? (
                <div 
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={onDrop}
                    className={`
                        relative border-2 border-dashed rounded-xl p-8 transition-all text-center group
                        ${isDragging ? 'border-violet-500 bg-violet-500/10' : 'border-white/10 hover:border-violet-500/30 hover:bg-white/5'}
                    `}
                >
                    {pasteFeedback && (
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-black text-[10px] font-bold px-3 py-1 rounded-full animate-fade-in z-10 shadow-lg flex items-center gap-1">
                            <Check size={10} /> IMAGE PASTED
                        </div>
                    )}
                    <input 
                        type="file" 
                        accept="image/*"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={(e) => e.target.files && handleFile(e.target.files[0])}
                    />
                    <div className="flex flex-col items-center gap-3">
                        <div className={`p-3 bg-white/5 rounded-full text-gray-400 transition-colors ${pasteFeedback ? 'bg-emerald-500/20 text-emerald-500' : ''}`}>
                            <Upload size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-300">Analyze UI Sketch</p>
                            <p className="text-xs text-gray-500 mt-1">Drag & drop, paste (Ctrl+V) anywhere, or click to upload</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="relative group rounded-xl overflow-hidden border border-white/20 inline-block shadow-2xl">
                    <img src={state.currentImage} alt="Sketch" className="h-48 object-cover" />
                    <button 
                        onClick={() => setCurrentImage(null)}
                        className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 backdrop-blur-sm"
                    >
                        <X size={14} />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1.5 text-[10px] text-center text-white/80 font-mono backdrop-blur-sm">
                        VISION INPUT ACTIVE
                    </div>
                </div>
            )}
        </div>
    );
};

const VisionAnalysisCard: React.FC<{ analysis: VisionAnalysis, image: string }> = ({ analysis, image }) => (
    <div className="bg-[#0a0a0f] border border-violet-500/20 rounded-xl overflow-hidden animate-fade-in flex flex-col md:flex-row">
        <div className="w-full md:w-1/3 relative border-r border-white/5 bg-black/20">
            <img src={image} className="w-full h-full object-contain min-h-[200px]" alt="Analyzed Sketch" />
            <div className="absolute top-2 left-2 bg-violet-600/90 text-white text-[10px] font-bold px-2 py-1 rounded backdrop-blur-md flex items-center gap-1">
                <Eye size={10} /> VISION ANALYSIS
            </div>
        </div>
        <div className="p-6 flex-1">
             <h3 className="text-violet-200 font-serif text-sm mb-4 tracking-wide border-b border-white/5 pb-2">Detected Elements</h3>
             <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                 <div>
                     <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2">Components</span>
                     <ul className="space-y-1">
                         {analysis.components.map((c, i) => (
                             <li key={i} className="text-xs text-gray-300 flex items-center gap-2">
                                 <span className="w-1 h-1 bg-violet-500 rounded-full"></span> {c}
                             </li>
                         ))}
                     </ul>
                 </div>
                 <div>
                     <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2">Backend Needs</span>
                     <ul className="space-y-1">
                         {analysis.backendNeeds.map((c, i) => (
                             <li key={i} className="text-xs text-gray-300 flex items-center gap-2">
                                 <span className="w-1 h-1 bg-blue-500 rounded-full"></span> {c}
                             </li>
                         ))}
                     </ul>
                 </div>
             </div>
             <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-start">
                 <p className="text-xs text-gray-400 italic">"{analysis.summary}"</p>
                 <CopyButton text={JSON.stringify(analysis, null, 2)} />
             </div>
        </div>
    </div>
);

const RepoCard: React.FC<{ repo: Repository }> = ({ repo }) => (
    <a 
        href={repo.url} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="group block bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 hover:border-violet-500/30 transition-all duration-300 animate-fade-in"
    >
        <div className="flex justify-between items-start mb-2">
            <h5 className="font-mono text-violet-300 text-sm font-semibold truncate group-hover:text-violet-200 transition-colors flex-1 pr-2">
                {repo.name}
            </h5>
            <ExternalLink size={12} className="text-gray-600 group-hover:text-violet-400 opacity-0 group-hover:opacity-100 transition-all" />
        </div>
        
        <p className="text-[11px] text-gray-400 mb-4 line-clamp-2 h-8 leading-relaxed">
            {repo.description || "No description provided."}
        </p>
        
        <div className="flex items-center gap-4 text-[10px] text-gray-500 font-mono border-t border-white/5 pt-3">
            <div className="flex items-center gap-1.5 text-yellow-500/80">
                <Star size={10} fill="currentColor" />
                <span>{(repo.stars || 0).toLocaleString()}</span>
            </div>
            {repo.language && (
                <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400/80"></span>
                    <span>{repo.language}</span>
                </div>
            )}
        </div>
    </a>
);

const MermaidDiagram: React.FC<{ code: string }> = ({ code }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [svg, setSvg] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (window.mermaid && code && ref.current) {
            setLoading(true);
            try {
                const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
                window.mermaid.render(id, code).then((result: any) => {
                    setSvg(result.svg);
                    setLoading(false);
                }).catch((e: any) => {
                    setSvg(`<div class="text-gray-500 text-[10px] p-4 text-center italic">Diagram rendering...</div>`);
                    setLoading(false);
                });
            } catch (e) {
                setLoading(false);
            }
        }
    }, [code]);

    return (
        <div className="relative w-full min-h-[300px] flex justify-center bg-white/[0.02] rounded-xl border border-white/5 shadow-inner overflow-hidden">
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-20 backdrop-blur-sm">
                    <Loader2 className="animate-spin text-violet-500 mb-2" />
                    <span className="text-xs text-violet-200 font-mono tracking-widest animate-pulse">RENDERING BLUEPRINT</span>
                </div>
            )}
            <div 
                ref={ref} 
                className="w-full overflow-x-auto py-8 px-4 flex justify-center"
                dangerouslySetInnerHTML={{ __html: svg }}
            />
        </div>
    );
};

const BlueprintCard: React.FC<{ data: CompleteData }> = ({ data }) => {
  return (
    <div className="space-y-6 font-sans animate-fade-in w-full">
        {/* Sketch vs Blueprint Compare */}
        {data.visionAnalysis && data.sketchImage && (
             <VisionAnalysisCard analysis={data.visionAnalysis} image={data.sketchImage} />
        )}

        {/* Vision Header */}
        <div className="bg-gradient-to-r from-violet-500/5 to-transparent border-l-2 border-violet-500/30 p-6 rounded-r-xl relative overflow-hidden group">
            <h4 className="text-violet-200 font-serif mb-3 tracking-[0.2em] text-xs uppercase opacity-80">The Vision</h4>
            <p className="text-sm text-gray-300 leading-relaxed font-light italic">"{data.non_technical_summary}"</p>
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <CopyButton text={data.non_technical_summary} />
            </div>
        </div>

        {/* Blueprint Visualizer */}
        <div className="glass-panel p-1 rounded-xl border border-white/5">
            <div className="flex gap-1 mb-2 p-2 border-b border-white/5 justify-between items-center">
                <div className="flex items-center gap-2 text-xs font-medium text-violet-200 px-3 py-1">
                    <Share2 size={12} /> 
                    <span>Architectural Blueprint</span>
                </div>
                <CopyButton text={data.mermaid_diagram} />
            </div>

            <div className="bg-[#18181b]/50 rounded-lg p-2 min-h-[400px]">
                 <MermaidDiagram code={data.mermaid_diagram} />
            </div>
        </div>

        {/* Generated Files */}
        {data.files && data.files.length > 0 && (
             <div className="bg-emerald-900/5 border border-emerald-500/10 p-6 rounded-xl">
                 <h4 className="text-emerald-400 font-serif text-[10px] uppercase mb-4 tracking-wider flex items-center gap-2">
                     <Loader2 size={12} className={data.files.some(f => f.status !== 'verified') ? "animate-spin" : "hidden"} />
                     Marathon Agent Output
                 </h4>
                 <div className="space-y-2">
                     {data.files.map((file, i) => (
                         <div key={i} className="flex flex-col bg-black/20 rounded border border-white/5 overflow-hidden transition-all hover:border-white/10">
                             <div className="flex items-center justify-between p-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-mono text-emerald-200">{file.name}</span>
                                    <span className="text-[10px] text-gray-500 bg-white/5 px-2 py-0.5 rounded">{file.language}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    {file.status === 'verified' ? (
                                        <span className="text-[10px] text-emerald-500 flex items-center gap-1">Verified <Star size={8} fill="currentColor" /></span>
                                    ) : (
                                        <span className="text-[10px] text-yellow-500 flex items-center gap-1">Fixing... <Loader2 size={8} className="animate-spin" /></span>
                                    )}
                                    <div className="h-4 w-[1px] bg-white/10 mx-1"></div>
                                    <CopyButton text={file.content} />
                                </div>
                             </div>
                             {/* Mini Preview */}
                             <div className="px-3 pb-3 pt-0 opacity-50 max-h-0 hover:max-h-64 overflow-hidden transition-all duration-500 ease-in-out">
                                <pre className="text-[9px] font-mono text-gray-500 bg-black/40 p-2 rounded border border-white/5 overflow-x-auto">
                                    {file.content.slice(0, 300)}...
                                </pre>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
        )}
    </div>
  );
};

const ResearchCard: React.FC<{ tasks: ProjectTask[], onOpenHunter: () => void }> = ({ tasks, onOpenHunter }) => {
    // Collect all repos from tasks
    const allRepos = tasks.flatMap(t => t.repositories || []);
    const uniqueRepos = Array.from(new Map(allRepos.map(repo => [repo.url, repo])).values());

    return (
        <div className="space-y-6 font-sans animate-fade-in">
             <div className="bg-blue-900/10 border-l-2 border-blue-500/30 p-4 rounded-r-xl">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="text-blue-200 font-serif tracking-[0.2em] text-xs uppercase opacity-80 flex items-center gap-2">
                        <Search size={14} /> Research Findings
                    </h4>
                    {uniqueRepos.length > 0 && (
                        <button 
                            onClick={onOpenHunter}
                            className="text-[10px] bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 px-3 py-1 rounded-full flex items-center gap-1 transition-all"
                        >
                            Open Repo Hunter <ArrowRight size={10} />
                        </button>
                    )}
                </div>
                
                <div className="space-y-6">
                    {tasks.map((task, i) => (
                        <div key={i} className="animate-fade-in">
                            <div className="text-xs text-blue-100 font-medium mb-1 flex items-center gap-2">
                                <span className="w-1 h-1 bg-blue-400 rounded-full"></span>
                                {task.title}
                            </div>
                            <p className="text-[10px] text-gray-500 font-mono mb-3 ml-3 border-l border-white/5 pl-2">
                                {task.description}
                            </p>
                            
                            {/* Grounding URLs */}
                            {task.groundingUrls && task.groundingUrls.length > 0 && (
                                <div className="ml-3 mb-2 flex flex-wrap gap-2">
                                    {task.groundingUrls.map((url, idx) => (
                                        <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[9px] text-blue-400/60 hover:text-blue-300 bg-blue-900/20 px-2 py-0.5 rounded transition-colors">
                                            <Globe size={8} /> {new URL(url).hostname}
                                        </a>
                                    ))}
                                </div>
                            )}

                            {/* Render Found Repos Grid */}
                            {task.repositories && task.repositories.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-2">
                                    {task.repositories.map((repo, idx) => (
                                        <RepoCard key={idx} repo={repo} />
                                    ))}
                                </div>
                            ) : !task.groundingUrls && (
                                <div className="text-[10px] text-gray-600 italic pl-3">
                                    {task.result?.slice(0, 100) || "Processing..."}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

// ... (NeuralConsole, RepoHunter, LiveRepoStream remain largely similar, updated styles)
const NeuralConsole: React.FC = () => {
    const { state } = useAgent();
    const bottomRef = useRef<HTMLDivElement>(null);
    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [state.logs]);
    if (state.logs.length === 0) return null;
    return (
        <div className="w-full max-w-4xl mx-auto mb-6 animate-fade-in">
            <div className="bg-black/40 border border-violet-500/20 rounded-lg p-4 font-mono text-[10px] text-violet-300/80 shadow-inner overflow-hidden">
                <div className="flex items-center gap-2 mb-2 border-b border-violet-500/10 pb-2">
                    <span className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-pulse"></span>
                    <span className="uppercase tracking-widest opacity-50">Neural Stream // {state.phase}</span>
                </div>
                <div className="max-h-32 overflow-y-auto space-y-1 scrollbar-hide">
                    {state.logs.map((log) => (
                        <div key={log.id} className="whitespace-pre-wrap leading-tight">
                            <span className="opacity-30 mr-2">[{new Date(log.timestamp).toLocaleTimeString().split(' ')[0]}]</span>
                            {log.message.includes('>>') ? <span className="text-blue-400 font-semibold">{log.message}</span> : log.message}
                        </div>
                    ))}
                    <div ref={bottomRef} />
                </div>
            </div>
        </div>
    );
};

// ... RepoHunter (Existing implementation is fine) ... 
const RepoHunter: React.FC = () => {
    const { state } = useAgent();
    const [query, setQuery] = useState('');
    const [language, setLanguage] = useState('');
    const [results, setResults] = useState<Repository[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (state.foundRepos.length > 0 && results.length === 0) setResults(state.foundRepos);
    }, [state.foundRepos]);

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true); setResults([]);
        try {
            const data = await searchGitHub(query, language);
            if (Array.isArray(data)) setResults(data);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-12 animate-fade-in pb-32">
             <div className="text-center mb-12">
                <h2 className="font-serif text-2xl text-violet-200 mb-2">Repo Hunter</h2>
                <p className="text-gray-500 font-light text-sm">Direct access to the GitHub Knowledge Graph.</p>
                {state.foundRepos.length > 0 && (
                    <div className="mt-2 text-xs text-emerald-400/80 bg-emerald-900/10 inline-block px-3 py-1 rounded-full border border-emerald-500/10">
                        {state.foundRepos.length} discovered assets
                    </div>
                )}
            </div>
            <div className="glass-card p-2 rounded-xl flex gap-2 mb-8">
                <input 
                    className="flex-1 bg-black/20 rounded-lg px-4 border border-white/5 text-white text-sm h-10 focus:outline-none"
                    placeholder="Search tools..." value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button onClick={handleSearch} disabled={loading} className="bg-violet-600 hover:bg-violet-500 text-white px-6 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
                    {loading ? <Loader2 className="animate-spin" size={16} /> : 'Search'}
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map((repo, idx) => <RepoCard key={`${repo.url}-${idx}`} repo={repo} />)}
            </div>
        </div>
    );
};

const AgentApp = () => {
    const { state, addMessage, addLog, setLoading, setPhase, addRepos, clearState } = useAgent();
    const [input, setInput] = useState('');
    const [tab, setTab] = useState<'dream' | 'hunter'>('dream');
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [state.messages, state.logs]);

    const handleSend = async () => {
        if (!input.trim() && !state.currentImage) return;
        if (state.isLoading) return;
        
        // 1. Setup
        addMessage({ role: 'user', content: input, type: 'text' });
        setLoading(true);
        setInput('');
        
        let visionData: VisionAnalysis | undefined;

        try {
            // 2. VISION PHASE
            if (state.currentImage) {
                setPhase(AgentPhase.ANALYZING_IMAGE);
                addLog("Gemini Vision: Scanning wireframe pixels...");
                // Simulate scan delay for dramatic effect
                await new Promise(r => setTimeout(r, 1500)); 
                visionData = await geminiService.analyzeSketch(state.currentImage);
                addLog(`Detected ${visionData.components.length} components.`);
                addLog(`Context: ${visionData.summary}`);
                
                addMessage({
                    role: 'assistant',
                    content: 'Vision Analysis Complete',
                    type: 'vision',
                    metadata: { analysis: visionData }
                });
            }

            // 3. RESEARCH PHASE
            setPhase(AgentPhase.RESEARCHING);
            addLog("Orchestrator: Creating Research Plan...");
            const tasks = await geminiService.orchestratePlan(input || "Build this visual concept", visionData);
            
            addMessage({ 
                role: 'assistant', 
                content: 'Plan Created', 
                type: 'plan', 
                metadata: { steps: tasks.map(t => ({ purpose: t.title })) } 
            });

            const completedTasks: ProjectTask[] = [];
            for (const task of tasks) {
                // Marathon Delay
                await new Promise(r => setTimeout(r, 800)); 
                addLog(`Agent: Executing "${task.title}"...`);
                
                const completedTask = await geminiService.executeTask(task, (msg) => addLog(msg));
                if (completedTask.repositories?.length) addRepos(completedTask.repositories);
                completedTasks.push(completedTask);
            }

            // 4. ARCHITECTURE PHASE
            setPhase(AgentPhase.ARCHITECTING);
            addLog("Architect: Synthesizing blueprint...");
            const design: SystemDesign = await architectService.architectSolution(
                input || visionData?.summary || "App", 
                completedTasks.map(t => t.result).join('\n')
            );

            setPhase(AgentPhase.VISUALIZING);
            const diagram = await visualizerService.visualizeArchitecture(design);

            // 5. MARATHON BUILDER PHASE (Autonomous Code Gen)
            setPhase(AgentPhase.BUILDING);
            addLog("Marathon Agent: Generating Starter Kit...");
            
            // This service now has the internal verification loop
            const files = await builderService.buildStarterKit(design, (msg) => addLog(msg));

            setPhase(AgentPhase.COMPLETED);
            addLog("Mission Complete.");

            const completeData: CompleteData = {
                non_technical_summary: design.concept,
                mermaid_diagram: diagram,
                components: design.components.map(c => ({ name: c.name, purpose: c.reason, tech_stack: c.tool })),
                compatibility_analysis: "Verified",
                next_steps_mvp: ["npm install", "npm run dev"],
                token_usage_estimate: 2000,
                files: files,
                visionAnalysis: visionData,
                sketchImage: state.currentImage || undefined
            };

            addMessage({ role: 'assistant', content: 'Blueprint Ready', type: 'blueprint', metadata: completeData });

        } catch (err: any) {
            console.error(err);
            setPhase(AgentPhase.ERROR);
            addMessage({ role: 'system', content: `Error: ${err.message}`, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen w-full bg-background-dark text-gray-300 relative overflow-hidden font-sans">
             {/* Background Effects */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[80vw] h-[80vw] bg-violet-900/5 rounded-full blur-[150px] animate-float opacity-40"></div>
            </div>

            <main className="flex-1 flex flex-col relative z-20">
                <header className="h-16 flex items-center justify-between px-8 bg-transparent relative z-50">
                    <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${state.phase === AgentPhase.ERROR ? 'bg-red-500' : 'bg-emerald-500'} shadow-[0_0_10px_rgba(16,185,129,0.5)]`}></div>
                        <span className="text-[10px] font-mono tracking-wider text-emerald-500/80">REPO MIND: {state.phase}</span>
                    </div>

                    <div className="flex bg-white/5 rounded-full p-1 border border-white/5 backdrop-blur-md">
                        <button onClick={() => setTab('dream')} className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all ${tab === 'dream' ? 'bg-violet-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>Dream Weaver</button>
                        <button onClick={() => setTab('hunter')} className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all ${tab === 'hunter' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>Repo Hunter</button>
                    </div>
                </header>

                {tab === 'hunter' ? <div className="flex-1 overflow-y-auto"><RepoHunter /></div> : (
                    <>
                    <div className="flex-1 overflow-y-auto p-4 md:p-12 scroll-smooth" ref={scrollRef}>
                        <div className="max-w-4xl mx-auto space-y-12 pb-40">
                            {state.messages.length === 0 && (
                                <div className="h-[60vh] flex flex-col items-center justify-center text-gray-600 animate-fade-in">
                                    <h2 className="font-serif text-xl text-gray-400 mb-3 tracking-widest font-light">Repo Mind</h2>
                                    <p className="font-sans font-light text-sm text-gray-600 max-w-sm text-center leading-loose mb-8">
                                        Autonomous OSS Integration Agent.
                                    </p>
                                    <ImageUpload />
                                </div>
                            )}

                            {state.messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                    <div className={`relative max-w-[95%] md:max-w-[85%] p-8 rounded-xl ${msg.role === 'user' ? 'bg-white/[0.02] border border-white/5' : 'glass-card shadow-2xl'}`}>
                                        {msg.role !== 'user' && (
                                            <div className="flex items-center gap-2 mb-6 text-[9px] font-serif uppercase tracking-[0.2em] text-violet-400/40 border-b border-white/5 pb-2">
                                                {msg.type} PHASE
                                            </div>
                                        )}
                                        <div className="text-sm leading-loose font-light w-full">
                                            {msg.type === 'plan' ? (
                                                <ul className="space-y-2">
                                                    {msg.metadata?.steps?.map((s: any, i: number) => (
                                                        <li key={i} className="flex gap-2 items-center opacity-80"><span className="w-1 h-1 bg-violet-500 rounded-full"></span> {s.purpose}</li>
                                                    ))}
                                                </ul>
                                            ) : msg.type === 'research' ? (
                                                <ResearchCard tasks={msg.metadata.tasks} onOpenHunter={() => setTab('hunter')} />
                                            ) : msg.type === 'blueprint' ? (
                                                <BlueprintCard data={msg.metadata} />
                                            ) : msg.type === 'vision' ? (
                                                <div className="text-xs text-violet-300">Analysis complete. See Blueprint for details.</div>
                                            ) : (
                                                msg.content
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {state.isLoading && <NeuralConsole />}
                        </div>
                    </div>

                    <div className="p-6 md:p-10 bg-gradient-to-t from-background-dark via-background-dark/95 to-transparent relative z-30">
                        <div className="max-w-3xl mx-auto relative group">
                            {!state.messages.length && state.currentImage && (
                                <div className="absolute -top-12 left-0 right-0 flex justify-center">
                                    <span className="text-xs text-violet-300 bg-violet-900/20 px-3 py-1 rounded-full border border-violet-500/20 animate-pulse">
                                        Image ready for analysis
                                    </span>
                                </div>
                            )}
                            <div className="glass-card rounded-full p-2 pl-8 flex items-center shadow-2xl border border-white/5 relative bg-[#0a0a0c]">
                                <input 
                                    className="bg-transparent border-none text-white text-sm font-light flex-1 h-12 px-2 focus:outline-none placeholder-gray-700 tracking-wide font-serif"
                                    placeholder={state.currentImage ? "Add context to your sketch..." : "Describe your project..."}
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                                    disabled={state.isLoading}
                                />
                                <button onClick={handleSend} disabled={state.isLoading} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-gray-500 hover:text-violet-200 flex items-center justify-center transition-all">
                                    <ArrowRight size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                    </>
                )}
            </main>
        </div>
    );
};

const App = () => (
    <AgentProvider>
        <AgentApp />
    </AgentProvider>
);

export default App;
