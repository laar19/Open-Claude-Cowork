import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { useAppStore } from '../store';
import { StatusIndicator } from './StatusIndicator';
import '../types'; // Import global types
export function ServicePanel() {
    const { litellmStatus, litellmLogs, setLitellmStatus, addLitellmLog, clearLitellmLogs, claudeStatus, setClaudeStatus, setClaudeUrl, claudeUrl, litellmConfig } = useAppStore();
    const logEndRef = useRef(null);
    useEffect(() => {
        // Set up event listeners
        window.electronAPI?.onLiteLLMLog((log) => {
            addLitellmLog(log);
        });
        window.electronAPI?.onLiteLLMStatus((status) => {
            setLitellmStatus(status);
        });
        window.electronAPI?.onClaudeStatus((status) => {
            setClaudeStatus(status);
        });
        // Get initial statuses
        window.electronAPI?.getLiteLLMStatus().then((status) => {
            setLitellmStatus(status);
        });
        window.electronAPI?.getClaudeCoworkStatus().then((status) => {
            setClaudeStatus(status);
        });
        window.electronAPI?.getClaudeCoworkUrl().then((url) => {
            setClaudeUrl(url);
        });
    }, []);
    useEffect(() => {
        logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [litellmLogs]);
    const handleStartLiteLLM = async () => {
        setLitellmStatus('starting');
        const result = await window.electronAPI?.startLiteLLM();
        if (!result?.success) {
            addLitellmLog(`Error: ${result?.error || 'Failed to start LiteLLM'}`);
        }
    };
    const handleStopLiteLLM = async () => {
        await window.electronAPI?.stopLiteLLM();
    };
    const handleStartClaude = async () => {
        setClaudeStatus('starting');
        const result = await window.electronAPI?.startClaudeCowork();
        if (result?.success) {
            const url = await window.electronAPI?.getClaudeCoworkUrl();
            setClaudeUrl(url);
        }
    };
    const handleStopClaude = async () => {
        await window.electronAPI?.stopClaudeCowork();
    };
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: '24px' }, children: [_jsxs("div", { className: "glass", style: { padding: '24px', borderRadius: '16px' }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }, children: [_jsxs("div", { children: [_jsx("h3", { style: { margin: 0, fontSize: '18px', fontWeight: 600 }, children: "\uD83D\uDD0C LiteLLM Proxy" }), _jsxs("p", { style: { margin: '8px 0 0', fontSize: '13px', color: '#a0a0a0' }, children: ["Anthropic-compatible API \u2192 ", litellmConfig.model] })] }), _jsx(StatusIndicator, { status: litellmStatus })] }), _jsxs("div", { style: {
                            display: 'flex',
                            gap: '12px',
                            padding: '12px 0',
                            borderTop: '1px solid #333',
                            borderBottom: '1px solid #333',
                            margin: '16px 0'
                        }, children: [_jsxs("div", { style: { flex: 1 }, children: [_jsx("span", { style: { fontSize: '12px', color: '#666' }, children: "Port" }), _jsx("p", { style: { margin: '4px 0 0', fontSize: '14px' }, children: litellmConfig.port })] }), _jsxs("div", { style: { flex: 1 }, children: [_jsx("span", { style: { fontSize: '12px', color: '#666' }, children: "Host" }), _jsx("p", { style: { margin: '4px 0 0', fontSize: '14px' }, children: litellmConfig.host })] }), _jsxs("div", { style: { flex: 2 }, children: [_jsx("span", { style: { fontSize: '12px', color: '#666' }, children: "Endpoint" }), _jsxs("p", { style: { margin: '4px 0 0', fontSize: '14px', fontFamily: 'monospace' }, children: ["http://localhost:", litellmConfig.port, "/v1/messages"] })] })] }), _jsxs("div", { style: { display: 'flex', gap: '12px' }, children: [litellmStatus === 'stopped' || litellmStatus === 'error' ? (_jsx("button", { className: "btn btn-primary", onClick: handleStartLiteLLM, children: "\u25B6 Start" })) : litellmStatus === 'starting' ? (_jsx("button", { className: "btn btn-secondary", disabled: true, children: "Starting..." })) : (_jsx("button", { className: "btn btn-danger", onClick: handleStopLiteLLM, children: "\u23F9 Stop" })), _jsx("button", { className: "btn btn-secondary", onClick: clearLitellmLogs, children: "Clear Logs" })] }), litellmLogs.length > 0 && (_jsx("div", { className: "log-viewer", style: { marginTop: '16px' }, children: _jsxs("pre", { children: [litellmLogs.map((log, i) => (_jsx("div", { children: log }, i))), _jsx("div", { ref: logEndRef })] }) }))] }), _jsxs("div", { className: "glass", style: { padding: '24px', borderRadius: '16px' }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }, children: [_jsxs("div", { children: [_jsx("h3", { style: { margin: 0, fontSize: '18px', fontWeight: 600 }, children: "\uD83E\uDD16 Claude-Cowork" }), _jsx("p", { style: { margin: '8px 0 0', fontSize: '13px', color: '#a0a0a0' }, children: "AI Desktop Assistant (uses LiteLLM)" })] }), _jsx(StatusIndicator, { status: claudeStatus })] }), _jsx("div", { style: { display: 'flex', gap: '12px' }, children: claudeStatus === 'stopped' || claudeStatus === 'error' ? (_jsx("button", { className: "btn btn-primary", onClick: handleStartClaude, children: "\u25B6 Start" })) : claudeStatus === 'starting' ? (_jsx("button", { className: "btn btn-secondary", disabled: true, children: "Starting..." })) : (_jsxs(_Fragment, { children: [_jsx("button", { className: "btn btn-danger", onClick: handleStopClaude, children: "\u23F9 Stop" }), _jsx("button", { className: "btn btn-primary", onClick: () => window.open(claudeUrl, '_blank', 'width=1200,height=800'), children: "\uD83D\uDDA5\uFE0F Open Claude-Cowork" })] })) }), claudeStatus === 'running' && (_jsxs("p", { style: {
                            marginTop: '12px',
                            fontSize: '13px',
                            color: '#22c55e',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }, children: ["\u2713 Claude-Cowork is running at ", claudeUrl] }))] })] }));
}
