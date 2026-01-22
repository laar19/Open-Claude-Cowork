import { useAppStore } from './store';
import { ServicePanel } from './components/ServicePanel';
import { SettingsPanel } from './components/SettingsPanel';

function App() {
    const {
        activeTab,
        setActiveTab,
    } = useAppStore();

    return (
        <div style={{
            display: 'flex',
            height: '100vh',
            background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 100%)'
        }}>
            {/* Main Control Panel */}
            <aside style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
            }}>
                {/* Header */}
                <header style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid #333',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px'
                    }}>
                        🚀
                    </div>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                            Open Claude Cowork
                        </h1>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#666' }}>
                            Unified AI Launcher
                        </p>
                    </div>
                </header>

                {/* Tabs */}
                <nav style={{
                    display: 'flex',
                    borderBottom: '1px solid #333',
                    background: 'rgba(0,0,0,0.3)'
                }}>
                    <button
                        className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        📊 Dashboard
                    </button>
                    <button
                        className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
                        onClick={() => setActiveTab('settings')}
                    >
                        ⚙️ Settings
                    </button>
                </nav>

                {/* Content */}
                <main style={{
                    flex: 1,
                    padding: '24px',
                    overflowY: 'auto'
                }}>
                    {activeTab === 'dashboard' ? (
                        <ServicePanel />
                    ) : (
                        <SettingsPanel />
                    )}
                </main>

                {/* Footer */}
                <footer style={{
                    padding: '12px 24px',
                    borderTop: '1px solid #333',
                    fontSize: '11px',
                    color: '#666',
                    display: 'flex',
                    justifyContent: 'space-between'
                }}>
                    <span>v1.0.0</span>
                    <span>LiteLLM + Claude-Cowork</span>
                </footer>
            </aside>
        </div>
    );
}

export default App;
