import { useEffect, useRef } from 'react';
import { useAppStore } from '../store';
import { StatusIndicator } from './StatusIndicator';
import '../types'; // Import global types

export function ServicePanel() {
    const {
        litellmStatus,
        litellmLogs,
        setLitellmStatus,
        addLitellmLog,
        clearLitellmLogs,
        claudeStatus,
        setClaudeStatus,
        setClaudeUrl,
        claudeUrl,
        litellmConfig
    } = useAppStore();

    const logEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Set up event listeners
        window.electronAPI?.onLiteLLMLog((log) => {
            addLitellmLog(log);
        });

        window.electronAPI?.onLiteLLMStatus((status) => {
            setLitellmStatus(status as any);
        });

        window.electronAPI?.onClaudeStatus((status) => {
            setClaudeStatus(status as any);
        });

        // Get initial statuses
        window.electronAPI?.getLiteLLMStatus().then((status) => {
            setLitellmStatus(status as any);
        });

        window.electronAPI?.getClaudeCoworkStatus().then((status) => {
            setClaudeStatus(status as any);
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

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* LiteLLM Service Card */}
            <div className="glass" style={{ padding: '24px', borderRadius: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                            🔌 LiteLLM Proxy
                        </h3>
                        <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#a0a0a0' }}>
                            Anthropic-compatible API → {litellmConfig.model}
                        </p>
                    </div>
                    <StatusIndicator status={litellmStatus} />
                </div>

                <div style={{
                    display: 'flex',
                    gap: '12px',
                    padding: '12px 0',
                    borderTop: '1px solid #333',
                    borderBottom: '1px solid #333',
                    margin: '16px 0'
                }}>
                    <div style={{ flex: 1 }}>
                        <span style={{ fontSize: '12px', color: '#666' }}>Port</span>
                        <p style={{ margin: '4px 0 0', fontSize: '14px' }}>{litellmConfig.port}</p>
                    </div>
                    <div style={{ flex: 1 }}>
                        <span style={{ fontSize: '12px', color: '#666' }}>Host</span>
                        <p style={{ margin: '4px 0 0', fontSize: '14px' }}>{litellmConfig.host}</p>
                    </div>
                    <div style={{ flex: 2 }}>
                        <span style={{ fontSize: '12px', color: '#666' }}>Endpoint</span>
                        <p style={{ margin: '4px 0 0', fontSize: '14px', fontFamily: 'monospace' }}>
                            http://localhost:{litellmConfig.port}/v1/messages
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    {litellmStatus === 'stopped' || litellmStatus === 'error' ? (
                        <button className="btn btn-primary" onClick={handleStartLiteLLM}>
                            ▶ Start
                        </button>
                    ) : litellmStatus === 'starting' ? (
                        <button className="btn btn-secondary" disabled>
                            Starting...
                        </button>
                    ) : (
                        <button className="btn btn-danger" onClick={handleStopLiteLLM}>
                            ⏹ Stop
                        </button>
                    )}
                    <button className="btn btn-secondary" onClick={clearLitellmLogs}>
                        Clear Logs
                    </button>
                </div>

                {/* Logs */}
                {litellmLogs.length > 0 && (
                    <div className="log-viewer" style={{ marginTop: '16px' }}>
                        <pre>
                            {litellmLogs.map((log, i) => (
                                <div key={i}>{log}</div>
                            ))}
                            <div ref={logEndRef} />
                        </pre>
                    </div>
                )}
            </div>

            {/* Claude-Cowork Service Card */}
            <div className="glass" style={{ padding: '24px', borderRadius: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                            🤖 Claude-Cowork
                        </h3>
                        <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#a0a0a0' }}>
                            AI Desktop Assistant (uses LiteLLM)
                        </p>
                    </div>
                    <StatusIndicator status={claudeStatus} />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    {claudeStatus === 'stopped' || claudeStatus === 'error' ? (
                        <button className="btn btn-primary" onClick={handleStartClaude}>
                            ▶ Start
                        </button>
                    ) : claudeStatus === 'starting' ? (
                        <button className="btn btn-secondary" disabled>
                            Starting...
                        </button>
                    ) : (
                        <>
                            <button className="btn btn-danger" onClick={handleStopClaude}>
                                ⏹ Stop
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => window.open(claudeUrl, '_blank', 'width=1200,height=800')}
                            >
                                🖥️ Open Claude-Cowork
                            </button>
                        </>
                    )}
                </div>

                {claudeStatus === 'running' && (
                    <p style={{
                        marginTop: '12px',
                        fontSize: '13px',
                        color: '#22c55e',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}>
                        ✓ Claude-Cowork is running at {claudeUrl}
                    </p>
                )}
            </div>
        </div>
    );
}
