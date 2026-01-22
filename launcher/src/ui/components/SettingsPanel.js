import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { useAppStore } from '../store';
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
    const [localConfig, setLocalConfig] = useState(litellmConfig);
    const [saved, setSaved] = useState(false);
    const [apiKeyVisibility, setApiKeyVisibility] = useState({});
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
    const updateApiKey = (provider, value) => {
        setLocalConfig({
            ...localConfig,
            apiKeys: { ...localConfig.apiKeys, [provider]: value }
        });
    };
    const toggleKeyVisibility = (key) => {
        setApiKeyVisibility(prev => ({ ...prev, [key]: !prev[key] }));
    };
    const renderApiKeyInput = (provider, label, placeholder) => (_jsxs("div", { style: { marginBottom: '16px' }, children: [_jsx("label", { style: {
                    display: 'block',
                    marginBottom: '6px',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#a0a0a0'
                }, children: label }), _jsxs("div", { style: { display: 'flex', gap: '8px' }, children: [_jsx("input", { type: apiKeyVisibility[provider] ? 'text' : 'password', className: "input", placeholder: placeholder, value: localConfig.apiKeys[provider] || '', onChange: (e) => updateApiKey(provider, e.target.value) }), _jsx("button", { className: "btn btn-secondary", onClick: () => toggleKeyVisibility(provider), style: { minWidth: '60px' }, children: apiKeyVisibility[provider] ? '🙈' : '👁️' })] })] }));
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: '24px' }, children: [_jsxs("div", { className: "glass", style: { padding: '24px', borderRadius: '16px' }, children: [_jsx("h3", { style: { margin: '0 0 20px', fontSize: '16px', fontWeight: 600 }, children: "\u2699\uFE0F LiteLLM Server Settings" }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }, children: [_jsxs("div", { children: [_jsx("label", { style: {
                                            display: 'block',
                                            marginBottom: '6px',
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            color: '#a0a0a0'
                                        }, children: "Port" }), _jsx("input", { type: "number", className: "input", value: localConfig.port, onChange: (e) => setLocalConfig({ ...localConfig, port: parseInt(e.target.value) || 4000 }) })] }), _jsxs("div", { children: [_jsx("label", { style: {
                                            display: 'block',
                                            marginBottom: '6px',
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            color: '#a0a0a0'
                                        }, children: "Host" }), _jsx("input", { type: "text", className: "input", value: localConfig.host, onChange: (e) => setLocalConfig({ ...localConfig, host: e.target.value }) })] })] }), _jsxs("div", { style: { marginTop: '16px' }, children: [_jsx("label", { style: {
                                    display: 'block',
                                    marginBottom: '6px',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#a0a0a0'
                                }, children: "Default Model" }), _jsx("select", { className: "input", value: localConfig.model, onChange: (e) => setLocalConfig({ ...localConfig, model: e.target.value }), style: { cursor: 'pointer' }, children: MODEL_OPTIONS.map(opt => (_jsx("option", { value: opt.value, children: opt.label }, opt.value))) })] }), litellmStatus === 'running' && (localConfig.port !== litellmConfig.port || localConfig.host !== litellmConfig.host) && (_jsxs("div", { style: {
                            marginTop: '16px',
                            padding: '12px 16px',
                            background: 'rgba(255, 165, 0, 0.1)',
                            border: '1px solid rgba(255, 165, 0, 0.3)',
                            borderRadius: '8px',
                            fontSize: '13px',
                            color: '#ffa500'
                        }, children: ["\u26A0\uFE0F ", _jsx("strong", { children: "Port/Host changed!" }), " LiteLLM is still running on the old settings. Click ", _jsx("strong", { children: "\"Save & Restart LiteLLM\"" }), " below to apply changes."] })), _jsxs("div", { style: {
                            display: 'flex',
                            gap: '16px',
                            marginTop: '20px',
                            paddingTop: '16px',
                            borderTop: '1px solid #333'
                        }, children: [_jsxs("label", { style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer',
                                    fontSize: '13px'
                                }, children: [_jsx("input", { type: "checkbox", checked: localConfig.dropParams, onChange: (e) => setLocalConfig({ ...localConfig, dropParams: e.target.checked }) }), "Drop unsupported params"] }), _jsxs("label", { style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer',
                                    fontSize: '13px'
                                }, children: [_jsx("input", { type: "checkbox", checked: localConfig.debug, onChange: (e) => setLocalConfig({ ...localConfig, debug: e.target.checked }) }), "Debug mode"] })] })] }), _jsxs("div", { className: "glass", style: { padding: '24px', borderRadius: '16px' }, children: [_jsx("h3", { style: { margin: '0 0 20px', fontSize: '16px', fontWeight: 600 }, children: "\uD83D\uDD11 API Keys" }), _jsx("p", { style: { margin: '0 0 20px', fontSize: '13px', color: '#666' }, children: "Configure API keys for your LLM providers. Only the key for your selected model is required." }), renderApiKeyInput('deepseek', 'DeepSeek API Key', 'sk-...'), renderApiKeyInput('openai', 'OpenAI API Key', 'sk-...'), renderApiKeyInput('mistral', 'Mistral API Key', 'your-mistral-key'), renderApiKeyInput('anthropic', 'Anthropic API Key', 'sk-ant-...'), renderApiKeyInput('gemini', 'Google Gemini API Key', 'your-gemini-key')] }), _jsxs("div", { className: "glass", style: { padding: '24px', borderRadius: '16px' }, children: [_jsx("h3", { style: { margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }, children: "\uD83D\uDD17 Claude-Cowork Configuration" }), _jsx("p", { style: { margin: 0, fontSize: '13px', color: '#a0a0a0', lineHeight: 1.6 }, children: "Claude-Cowork will automatically connect to your LiteLLM proxy at:" }), _jsxs("code", { style: {
                            display: 'block',
                            marginTop: '12px',
                            padding: '12px 16px',
                            background: '#0a0a0a',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontFamily: 'monospace'
                        }, children: ["http://localhost:", localConfig.port, "/v1/messages"] }), _jsxs("p", { style: { margin: '12px 0 0', fontSize: '12px', color: '#666' }, children: ["This endpoint is Anthropic API-compatible, allowing Claude-Cowork to use your configured model (", localConfig.model, ")."] })] }), _jsxs("div", { style: { display: 'flex', gap: '12px', justifyContent: 'flex-end' }, children: [_jsx("button", { className: "btn btn-secondary", onClick: handleSave, children: saved ? '✓ Saved!' : 'Save Settings' }), litellmStatus === 'running' && (_jsx("button", { className: "btn btn-primary", onClick: handleSaveAndRestart, children: "Save & Restart LiteLLM" }))] })] }));
}
