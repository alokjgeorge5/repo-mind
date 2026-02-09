
export enum AgentPhase {
  IDLE = 'IDLE',
  ANALYZING_IMAGE = 'ANALYZING_IMAGE',
  ARCHITECTING = 'ARCHITECTING',
  VISUALIZING = 'VISUALIZING',
  BUILDING = 'BUILDING',
  SIMULATING = 'SIMULATING',
  RESEARCHING = 'RESEARCHING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface Repository {
  name: string;
  description: string;
  stars: number;
  language: string;
  url: string;
}

// --- Service Types ---
export interface SystemComponent {
  name: string;
  tool: string;
  reason: string;
  runnerUp?: string;
  rejectionReason?: string;
}

export interface SystemDesign {
  concept: string;
  components: SystemComponent[];
}

export interface SimulationResult {
  scenario: string;
  failurePoint: string;
  solution: string;
}

export interface GeneratedFile {
  name: string;
  language: string;
  content: string;
  status?: 'generating' | 'verifying' | 'verified' | 'fixed';
}

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  result?: string;
  repositories?: Repository[]; 
  groundingUrls?: string[]; // Added for Grounding
}

export interface AgentLog {
  id: string;
  timestamp: number;
  message: string;
  phase?: AgentPhase;
}

export interface ResearchResult {
    tasks: ProjectTask[];
    summary?: string;
}

export interface VisionAnalysis {
    components: string[];
    userFlow: string;
    backendNeeds: string[];
    summary: string;
}

// --- UI Types ---
export interface Session {
    session_id: string;
    project_name: string;
}

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    type: 'text' | 'thought' | 'plan' | 'tool' | 'blueprint' | 'error' | 'research' | 'vision';
    metadata?: any;
}

export interface CompleteData {
    non_technical_summary: string;
    mermaid_diagram: string;
    components: { name: string; purpose: string; tech_stack: string }[];
    compatibility_analysis: string;
    next_steps_mvp: string[];
    token_usage_estimate: number;
    files?: GeneratedFile[];
    simulation?: SimulationResult;
    visionAnalysis?: VisionAnalysis;
    sketchImage?: string; // Base64 string
}

// --- Context Types ---
export interface AgentState {
    messages: ChatMessage[];
    logs: AgentLog[];
    isLoading: boolean;
    phase: AgentPhase;
    foundRepos: Repository[];
    currentImage: string | null; // Base64
}

export interface AgentContextType {
    state: AgentState;
    addMessage: (message: ChatMessage) => void;
    addLog: (message: string) => void;
    setLoading: (loading: boolean) => void;
    setPhase: (phase: AgentPhase) => void;
    addRepos: (repos: Repository[]) => void;
    setCurrentImage: (image: string | null) => void;
    clearState: () => void;
}
