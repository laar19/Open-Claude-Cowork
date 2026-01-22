import { useState, useEffect } from 'react';
import { useAppStore, LiteLLMConfig } from '../store';
import '../types'; // Import global types

const MODEL_OPTIONS = [
    { value: 'deepseek/deepseek-chat', label: 'DeepSeek Chat' },
    { value: 'deepseek/deepseek-coder', label: 'DeepSeek Coder' },
    { value: 'openai/gpt-4', label: 'OpenAI GPT-4' },
    { value: 'openai/gpt-4-turbo', label: 'OpenAI GPT-4 Turbo' },
    { value: 'openai/gpt-3.5-turbo', label: 'OpenAI GPT-3.5 Turbo' },
    { value: 'mistral/mistral-large-latest', label: 'Mistral Large' },
    { value: 'anthropic/claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
    { value: 'gemini/gemini-pro', label: 'Google Gemini Pro' }
];

export function SettingsPanel() {
    const { litellmConfig, setLitellmConfig, litellmStatus } = useAppStore();
    const [localConfig, setLocalConfig] = useState<LiteLLMConfig>(litellmConfig);
    const [saved, setSaved] = useState(false);
    const [apiKeyVisibility, setApiKeyVisibility] = useState<Record<string, boolean>>({});

    useEffect(() => {
        // Load config from main process
        window.electronAPI?.getLiteLLMConfig().then((config) => {
            setLocalConfig(config);
            setLitellmConfig(config);
        });
    }, []);

    const handleSave = async () => {
        await window.electronAPI?.setLiteLLMConfig(localConfig);
        setLitellmConfig(localConfig);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleSaveAndRestart = async () => {
        await window.electronAPI?.setLiteLLMConfig(localConfig);
        setLitellmConfig(localConfig);
        await window.electronAPI?.restartLiteLLM();
    };

    const updateApiKey = (provider: keyof LiteLLMConfig['apiKeys'], value: string) => {
        setLocalConfig({
            ...localConfig,
            apiKeys: { ...localConfig.apiKeys, [provider]: value }
        });
    };

    const toggleKeyVisibility = (key: string) => {
        setApiKeyVisibility(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const renderApiKeyInput = (
        provider: keyof LiteLLMConfig['apiKeys'],
        label: string,
        placeholder: string
    ) => (
        <div style={{ marginBottom: '16px' }}>
            <label style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '13px',
                fontWeight: 500,
                color: '#a0a0a0'
            }}>
                {label}
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
                <input
                    type={apiKeyVisibility[provider] ? 'text' : 'password'}
                    className="input"
                    placeholder={placeholder}
                    value={localConfig.apiKeys[provider] || ''}
                    onChange={(e) => updateApiKey(provider, e.target.value)}
                />
                <button
                    className="btn btn-secondary"
                    onClick={() => toggleKeyVisibility(provider)}
                    style={{ minWidth: '60px' }}
                >
                    {apiKeyVisibility[provider] ? '🙈' : '👁️'}
                </button>
            </div>
        </div>
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Server Settings */}
            <div className="glass" style={{ padding: '24px', borderRadius: '16px' }}>
                <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 600 }}>
                    ⚙️ LiteLLM Server Settings
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                        <label style={{
                            display: 'block',
                            marginBottom: '6px',
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#a0a0a0'
                        }}>
                            Port
                        </label>
                        <input
                            type="number"
                            className="input"
                            value={localConfig.port}
                            onChange={(e) => setLocalConfig({ ...localConfig, port: parseInt(e.target.value) || 4000 })}
                        />
                    </div>

                    <div>
                        <label style={{
                            display: 'block',
                            marginBottom: '6px',
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#a0a0a0'
                        }}>
                            Host
                        </label>
                        <input
                            type="text"
                            className="input"
                            value={localConfig.host}
                            onChange={(e) => setLocalConfig({ ...localConfig, host: e.target.value })}
                        />
                    </div>
                </div>

                <div style={{ marginTop: '16px' }}>
                    <label style={{
                        display: 'block',
                        marginBottom: '6px',
                        fontSize: '13px',
                        fontWeight: 500,
                        color: '#a0a0a0'
                    }}>
                        Default Model
                    </label>
                    <select
                        className="input"
                        value={localConfig.model}
                        onChange={(e) => setLocalConfig({ ...localConfig, model: e.target.value })}
                        style={{ cursor: 'pointer' }}
                    >
                        {MODEL_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>

                {/* Warning if port/host changed while running */}
                {litellmStatus === 'running' && (localConfig.port !== litellmConfig.port || localConfig.host !== litellmConfig.host) && (
                    <div style={{
                        marginTop: '16px',
                        padding: '12px 16px',
                        background: 'rgba(255, 165, 0, 0.1)',
                        border: '1px solid rgba(255, 165, 0, 0.3)',
                        borderRadius: '8px',
                        fontSize: '13px',
                        color: '#ffa500'
                    }}>
                        ⚠️ <strong>Port/Host changed!</strong> LiteLLM is still running on the old settings. Click <strong>"Save & Restart LiteLLM"</strong> below to apply changes.
                    </div>
                )}

                <div style={{
                    display: 'flex',
                    gap: '16px',
                    marginTop: '20px',
                    paddingTop: '16px',
                    borderTop: '1px solid #333'
                }}>
                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        fontSize: '13px'
                    }}>
                        <input
                            type="checkbox"
                            checked={localConfig.dropParams}
                            onChange={(e) => setLocalConfig({ ...localConfig, dropParams: e.target.checked })}
                        />
                        Drop unsupported params
                    </label>

                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        fontSize: '13px'
                    }}>
                        <input
                            type="checkbox"
                            checked={localConfig.debug}
                            onChange={(e) => setLocalConfig({ ...localConfig, debug: e.target.checked })}
                        />
                        Debug mode
                    </label>
                </div>
            </div>

            {/* API Keys */}
            <div className="glass" style={{ padding: '24px', borderRadius: '16px' }}>
                <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 600 }}>
                    🔑 API Keys
                </h3>
                <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#666' }}>
                    Configure API keys for your LLM providers. Only the key for your selected model is required.
                </p>

                {renderApiKeyInput('deepseek', 'DeepSeek API Key', 'sk-...')}
                {renderApiKeyInput('openai', 'OpenAI API Key', 'sk-...')}
                {renderApiKeyInput('mistral', 'Mistral API Key', 'your-mistral-key')}
                {renderApiKeyInput('anthropic', 'Anthropic API Key', 'sk-ant-...')}
                {renderApiKeyInput('gemini', 'Google Gemini API Key', 'your-gemini-key')}
            </div>

            {/* Claude-Cowork Connection */}
            <div className="glass" style={{ padding: '24px', borderRadius: '16px' }}>
                <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }}>
                    🔗 Claude-Cowork Configuration
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#a0a0a0', lineHeight: 1.6 }}>
                    Claude-Cowork will automatically connect to your LiteLLM proxy at:
                </p>
                <code style={{
                    display: 'block',
                    marginTop: '12px',
                    padding: '12px 16px',
                    background: '#0a0a0a',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontFamily: 'monospace'
                }}>
                    http://localhost:{localConfig.port}/v1/messages
                </code>
                <p style={{ margin: '12px 0 0', fontSize: '12px', color: '#666' }}>
                    This endpoint is Anthropic API-compatible, allowing Claude-Cowork to use your configured model ({localConfig.model}).
                </p>
            </div>

            {/* Save Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary" onClick={handleSave}>
                    {saved ? '✓ Saved!' : 'Save Settings'}
                </button>
                {litellmStatus === 'running' && (
                    <button className="btn btn-primary" onClick={handleSaveAndRestart}>
                        Save & Restart LiteLLM
                    </button>
                )}
            </div>
        </div>
    );
}
