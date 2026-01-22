import { create } from 'zustand';
export const useAppStore = create((set) => ({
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
