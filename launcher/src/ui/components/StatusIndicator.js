import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function StatusIndicator({ status, label }) {
    const statusLabels = {
        stopped: 'Stopped',
        starting: 'Starting...',
        running: 'Running',
        error: 'Error'
    };
    return (_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' }, children: [_jsx("div", { className: `status-dot ${status}` }), _jsx("span", { style: {
                    fontSize: '13px',
                    color: status === 'running' ? '#22c55e' :
                        status === 'error' ? '#ef4444' :
                            status === 'starting' ? '#f59e0b' : '#a0a0a0',
                    fontWeight: 500
                }, children: label || statusLabels[status] })] }));
}
