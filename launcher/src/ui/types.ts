import { LiteLLMConfig } from './store';

// Global Electron API types
declare global {
    interface Window {
        electronAPI: {
            // LiteLLM controls
            startLiteLLM: () => Promise<{ success: boolean; error?: string }>;
            stopLiteLLM: () => Promise<{ success: boolean }>;
            restartLiteLLM: () => Promise<{ success: boolean }>;
            getLiteLLMStatus: () => Promise<string>;
            getLiteLLMConfig: () => Promise<LiteLLMConfig>;
            setLiteLLMConfig: (config: Partial<LiteLLMConfig>) => Promise<{ success: boolean }>;

            // Claude-Cowork controls
            startClaudeCowork: () => Promise<{ success: boolean; error?: string }>;
            stopClaudeCowork: () => Promise<{ success: boolean }>;
            getClaudeCoworkStatus: () => Promise<string>;
            getClaudeCoworkUrl: () => Promise<string>;

            // Settings
            saveSettings: (settings: any) => Promise<{ success: boolean }>;
            loadSettings: () => Promise<any>;

            // Event listeners
            onLiteLLMLog: (callback: (log: string) => void) => void;
            onLiteLLMStatus: (callback: (status: string) => void) => void;
            onClaudeStatus: (callback: (status: string) => void) => void;
        };
    }
}

export { };
