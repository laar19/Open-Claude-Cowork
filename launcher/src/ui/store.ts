import { create } from 'zustand';

export type ServiceStatus = 'stopped' | 'starting' | 'running' | 'error';

export interface LiteLLMConfig {
    port: number;
    host: string;
    model: string;
    dropParams: boolean;
    debug: boolean;
    apiKeys: {
        deepseek?: string;
        openai?: string;
        mistral?: string;
        anthropic?: string;
        gemini?: string;
    };
}

interface AppState {
    // View state
    activeTab: 'dashboard' | 'settings';
    setActiveTab: (tab: 'dashboard' | 'settings') => void;

    // LiteLLM state
    litellmStatus: ServiceStatus;
    litellmLogs: string[];
    litellmConfig: LiteLLMConfig;
    setLitellmStatus: (status: ServiceStatus) => void;
    addLitellmLog: (log: string) => void;
    clearLitellmLogs: () => void;
    setLitellmConfig: (config: Partial<LiteLLMConfig>) => void;

    // Claude-Cowork state
    claudeStatus: ServiceStatus;
    claudeUrl: string;
    setClaudeStatus: (status: ServiceStatus) => void;
    setClaudeUrl: (url: string) => void;

    // Show Claude-Cowork in main view
    showClaudeCowork: boolean;
    setShowClaudeCowork: (show: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
    // View state
    activeTab: 'dashboard',
    setActiveTab: (tab) => set({ activeTab: tab }),

    // LiteLLM state
    litellmStatus: 'stopped',
    litellmLogs: [],
    litellmConfig: {
        port: 4000,
        host: '0.0.0.0',
        model: 'deepseek/deepseek-chat',
        dropParams: true,
        debug: false,
        apiKeys: {}
    },
    setLitellmStatus: (status) => set({ litellmStatus: status }),
    addLitellmLog: (log) => set((state) => ({
        litellmLogs: [...state.litellmLogs.slice(-100), log]
    })),
    clearLitellmLogs: () => set({ litellmLogs: [] }),
    setLitellmConfig: (config) => set((state) => ({
        litellmConfig: { ...state.litellmConfig, ...config }
    })),

    // Claude-Cowork state
    claudeStatus: 'stopped',
    claudeUrl: 'http://localhost:5173',
    setClaudeStatus: (status) => set({ claudeStatus: status }),
    setClaudeUrl: (url) => set({ claudeUrl: url }),

    // Show Claude-Cowork
    showClaudeCowork: false,
    setShowClaudeCowork: (show) => set({ showClaudeCowork: show })
}));
