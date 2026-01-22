/**
 * Open Claude Cowork - Unified Launcher
 * Main Electron entry point
 */

// Type imports
import type { BrowserWindow as BrowserWindowType } from 'electron';
import type { ChildProcess } from 'child_process';

// Runtime imports (CommonJS)
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { LiteLLMManager } = require('./litellm-manager');

// Type definitions
interface LiteLLMConfig {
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

let mainWindow: BrowserWindowType | null = null;
let litellmManager: any;
let claudeProcess: ChildProcess | null = null;
let claudeStatus: 'stopped' | 'starting' | 'running' | 'error' = 'stopped';
let claudeCoworkUrl = 'http://localhost:5173';

// Paths
const isDev = process.env.NODE_ENV === 'development';
const resourcesPath = isDev
    ? path.join(__dirname, '..', '..', 'resources')
    : path.join(process.resourcesPath);

const settingsPath = path.join(app.getPath('userData'), 'settings.json');

// Default settings
interface AppSettings {
    litellm: LiteLLMConfig;
    claudeCowork: {
        enabled: boolean;
        port: number;
    };
}

const defaultSettings: AppSettings = {
    litellm: {
        port: 4000,
        host: '0.0.0.0',
        model: 'deepseek/deepseek-chat',
        dropParams: true,
        debug: false,
        apiKeys: {}
    },
    claudeCowork: {
        enabled: true,
        port: 5173
    }
};

function loadSettings(): AppSettings {
    try {
        if (fs.existsSync(settingsPath)) {
            const data = fs.readFileSync(settingsPath, 'utf-8');
            return { ...defaultSettings, ...JSON.parse(data) };
        }
    } catch (error) {
        console.error('Failed to load settings:', error);
    }
    return defaultSettings;
}

function saveSettings(settings: AppSettings): void {
    try {
        fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
    } catch (error) {
        console.error('Failed to save settings:', error);
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        title: 'Open Claude Cowork',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    if (isDev) {
        mainWindow.loadURL('http://localhost:5174');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '..', 'dist-react', 'index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

function setupLiteLLMManager() {
    // In dev: __dirname = launcher/dist-electron
    // Go up one level to launcher, then into resources/lite_llm_proxy
    const proxyPath = isDev
        ? path.join(__dirname, '..', 'resources', 'lite_llm_proxy')
        : path.join(resourcesPath, 'lite_llm_proxy');

    litellmManager = new LiteLLMManager(proxyPath);

    // Load saved config
    const settings = loadSettings();
    litellmManager.setConfig(settings.litellm);

    // Forward events to renderer
    litellmManager.on('log', (log: string) => {
        mainWindow?.webContents.send('litellm:log', log);
    });

    litellmManager.on('status', (status: string) => {
        mainWindow?.webContents.send('litellm:status-change', status);
    });

    litellmManager.on('error', (error: Error) => {
        mainWindow?.webContents.send('litellm:log', `Error: ${error.message}`);
    });
}

function startClaudeCowork(): Promise<void> {
    return new Promise((resolve, reject) => {
        if (claudeProcess && !claudeProcess.killed) {
            resolve();
            return;
        }

        claudeStatus = 'starting';
        mainWindow?.webContents.send('claude:status-change', claudeStatus);

        const claudeDir = isDev
            ? path.join(__dirname, '..', '..', '..', 'Claude-Cowork-main')
            : path.join(resourcesPath, 'claude-cowork');

        // In dev mode, start the Vite dev server
        if (isDev) {
            claudeProcess = spawn('bun', ['run', 'dev:react'], {
                cwd: claudeDir,
                shell: true
            });

            claudeProcess.stdout?.on('data', (data) => {
                const text = data.toString();
                console.log('[Claude-Cowork]', text);
                if (text.includes('localhost:5173') || text.includes('VITE')) {
                    claudeStatus = 'running';
                    mainWindow?.webContents.send('claude:status-change', claudeStatus);
                    resolve();
                }
            });

            claudeProcess.stderr?.on('data', (data) => {
                console.error('[Claude-Cowork Error]', data.toString());
            });

            claudeProcess.on('error', (err) => {
                claudeStatus = 'error';
                mainWindow?.webContents.send('claude:status-change', claudeStatus);
                reject(err);
            });

            claudeProcess.on('exit', () => {
                claudeStatus = 'stopped';
                mainWindow?.webContents.send('claude:status-change', claudeStatus);
                claudeProcess = null;
            });

            // Timeout fallback
            setTimeout(() => {
                if (claudeStatus === 'starting') {
                    claudeStatus = 'running';
                    mainWindow?.webContents.send('claude:status-change', claudeStatus);
                    resolve();
                }
            }, 5000);
        } else {
            // In production, spawn the bundled Claude-Cowork AppImage
            const appImagePath = path.join(claudeDir, 'claude-cowork.AppImage');

            // Make it executable
            try {
                fs.chmodSync(appImagePath, '755');
            } catch (e) {
                console.log('chmod not needed or failed:', e);
            }

            claudeProcess = spawn(appImagePath, ['--no-sandbox'], {
                cwd: claudeDir,
                env: {
                    ...process.env,
                    // Claude-Cowork reads ANTHROPIC_BASE_URL for its API endpoint
                    ANTHROPIC_BASE_URL: `http://localhost:${litellmManager.getConfig().port}`
                },
                detached: true
            });

            claudeProcess.stdout?.on('data', (data) => {
                console.log('[Claude-Cowork]', data.toString());
            });

            claudeProcess.stderr?.on('data', (data) => {
                console.error('[Claude-Cowork Error]', data.toString());
            });

            claudeProcess.on('exit', () => {
                claudeStatus = 'stopped';
                mainWindow?.webContents.send('claude:status-change', claudeStatus);
                claudeProcess = null;
            });

            // Give it a moment to start
            setTimeout(() => {
                claudeStatus = 'running';
                mainWindow?.webContents.send('claude:status-change', claudeStatus);
                resolve();
            }, 2000);
        }
    });
}

function stopClaudeCowork(): void {
    if (claudeProcess && !claudeProcess.killed) {
        claudeProcess.kill('SIGTERM');
        setTimeout(() => {
            if (claudeProcess && !claudeProcess.killed) {
                claudeProcess.kill('SIGKILL');
            }
        }, 3000);
    }
    claudeStatus = 'stopped';
    mainWindow?.webContents.send('claude:status-change', claudeStatus);
}

function setupIpcHandlers() {
    // LiteLLM handlers
    ipcMain.handle('litellm:start', async () => {
        try {
            await litellmManager.start();
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('litellm:stop', () => {
        litellmManager.stop();
        return { success: true };
    });

    ipcMain.handle('litellm:restart', async () => {
        await litellmManager.restart();

        // Also restart Claude-Cowork if it's running - port changed!
        if (claudeProcess && !claudeProcess.killed) {
            console.log('[Launcher] Restarting Claude-Cowork to apply new port...');
            await stopClaudeCowork();
            // Small delay to ensure process is fully stopped
            await new Promise(resolve => setTimeout(resolve, 500));
            await startClaudeCowork();
        }

        return { success: true };
    });

    ipcMain.handle('litellm:status', () => {
        return litellmManager.isRunning() ? 'running' : 'stopped';
    });

    ipcMain.handle('litellm:get-config', () => {
        return litellmManager.getConfig();
    });

    ipcMain.handle('litellm:set-config', (_event, config: Partial<LiteLLMConfig>) => {
        litellmManager.setConfig(config);
        const settings = loadSettings();
        settings.litellm = litellmManager.getConfig();
        saveSettings(settings);
        return { success: true };
    });

    // Claude-Cowork handlers
    ipcMain.handle('claude:start', async () => {
        try {
            await startClaudeCowork();
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('claude:stop', () => {
        stopClaudeCowork();
        return { success: true };
    });

    ipcMain.handle('claude:status', () => {
        return claudeStatus;
    });

    ipcMain.handle('claude:url', () => {
        return claudeCoworkUrl;
    });

    // Settings handlers
    ipcMain.handle('settings:save', (_event, settings: AppSettings) => {
        saveSettings(settings);
        return { success: true };
    });

    ipcMain.handle('settings:load', () => {
        return loadSettings();
    });
}

app.whenReady().then(() => {
    setupLiteLLMManager();
    setupIpcHandlers();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    litellmManager.stop();
    stopClaudeCowork();
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    litellmManager.stop();
    stopClaudeCowork();
});
