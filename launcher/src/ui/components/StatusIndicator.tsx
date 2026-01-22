import { ServiceStatus } from '../store';

interface StatusIndicatorProps {
    status: ServiceStatus;
    label?: string;
}

export function StatusIndicator({ status, label }: StatusIndicatorProps) {
    const statusLabels: Record<ServiceStatus, string> = {
        stopped: 'Stopped',
        starting: 'Starting...',
        running: 'Running',
        error: 'Error'
    };

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className={`status-dot ${status}`} />
            <span style={{
                fontSize: '13px',
                color: status === 'running' ? '#22c55e' :
                    status === 'error' ? '#ef4444' :
                        status === 'starting' ? '#f59e0b' : '#a0a0a0',
                fontWeight: 500
            }}>
                {label || statusLabels[status]}
            </span>
        </div>
    );
}
