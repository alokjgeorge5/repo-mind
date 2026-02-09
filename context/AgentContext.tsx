
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AgentState, AgentContextType, ChatMessage, AgentPhase, AgentLog, Repository } from '../types';

const initialState: AgentState = {
    messages: [],
    logs: [],
    isLoading: false,
    phase: AgentPhase.IDLE,
    foundRepos: [],
    currentImage: null
};

type Action = 
    | { type: 'ADD_MESSAGE'; payload: ChatMessage }
    | { type: 'ADD_LOG'; payload: string }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_PHASE'; payload: AgentPhase }
    | { type: 'ADD_REPOS'; payload: Repository[] }
    | { type: 'SET_IMAGE'; payload: string | null }
    | { type: 'CLEAR_STATE' };

const reducer = (state: AgentState, action: Action): AgentState => {
    switch (action.type) {
        case 'ADD_MESSAGE':
            return { ...state, messages: [...state.messages, action.payload] };
        case 'ADD_LOG':
            return { 
                ...state, 
                logs: [...state.logs, { 
                    id: crypto.randomUUID(), 
                    timestamp: Date.now(), 
                    message: action.payload,
                    phase: state.phase
                }] 
            };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_PHASE':
            return { ...state, phase: action.payload };
        case 'ADD_REPOS':
            const newRepos = action.payload.filter(
                newRepo => !state.foundRepos.some(existing => existing.url === newRepo.url)
            );
            return { ...state, foundRepos: [...state.foundRepos, ...newRepos] };
        case 'SET_IMAGE':
            return { ...state, currentImage: action.payload };
        case 'CLEAR_STATE':
            return { ...initialState, currentImage: state.currentImage }; // Keep image if present
        default:
            return state;
    }
};

const AgentContext = createContext<AgentContextType | undefined>(undefined);

export const AgentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(reducer, initialState);

    const addMessage = (message: ChatMessage) => dispatch({ type: 'ADD_MESSAGE', payload: message });
    const addLog = (message: string) => dispatch({ type: 'ADD_LOG', payload: message });
    const setLoading = (loading: boolean) => dispatch({ type: 'SET_LOADING', payload: loading });
    const setPhase = (phase: AgentPhase) => dispatch({ type: 'SET_PHASE', payload: phase });
    const addRepos = (repos: Repository[]) => dispatch({ type: 'ADD_REPOS', payload: repos });
    const setCurrentImage = (image: string | null) => dispatch({ type: 'SET_IMAGE', payload: image });
    const clearState = () => dispatch({ type: 'CLEAR_STATE' });

    return (
        <AgentContext.Provider value={{ state, addMessage, addLog, setLoading, setPhase, addRepos, setCurrentImage, clearState }}>
            {children}
        </AgentContext.Provider>
    );
};

export const useAgent = () => {
    const context = useContext(AgentContext);
    if (!context) {
        throw new Error('useAgent must be used within an AgentProvider');
    }
    return context;
};
