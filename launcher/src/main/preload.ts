const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // LiteLLM controls
    startLiteLLM: () => ipcRenderer.invoke('litellm:start'),
    stopLiteLLM: () => ipcRenderer.invoke('litellm:stop'),
    restartLiteLLM: () => ipcRenderer.invoke('litellm:restart'),
    getLiteLLMStatus: () => ipcRenderer.invoke('litellm:status'),
    getLiteLLMConfig: () => ipcRenderer.invoke('litellm:get-config'),
    setLiteLLMConfig: (config: any) => ipcRenderer.invoke('litellm:set-config', config),

    // Claude-Cowork controls
    startClaudeCowork: () => ipcRenderer.invoke('claude:start'),
    stopClaudeCowork: () => ipcRenderer.invoke('claude:stop'),
    getClaudeCoworkStatus: () => ipcRenderer.invoke('claude:status'),
    getClaudeCoworkUrl: () => ipcRenderer.invoke('claude:url'),

    // Settings
    saveSettings: (settings: any) => ipcRenderer.invoke('settings:save', settings),
    loadSettings: () => ipcRenderer.invoke('settings:load'),

    // Event listeners
    onLiteLLMLog: (callback: (log: string) => void) => {
        ipcRenderer.on('litellm:log', (_event: any, log: any) => callback(log));
    },
    onLiteLLMStatus: (callback: (status: string) => void) => {
        ipcRenderer.on('litellm:status-change', (_event: any, status: any) => callback(status));
    },
    onClaudeStatus: (callback: (status: string) => void) => {
        ipcRenderer.on('claude:status-change', (_event: any, status: any) => callback(status));
    }
});
