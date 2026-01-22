import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useAppStore } from './store';
import { ServicePanel } from './components/ServicePanel';
import { SettingsPanel } from './components/SettingsPanel';
function App() {
    const { activeTab, setActiveTab, } = useAppStore();
    return (_jsx("div", { style: {
            display: 'flex',
            height: '100vh',
            background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 100%)'
        }, children: _jsxs("aside", { style: {
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
            }, children: [_jsxs("header", { style: {
                        padding: '20px 24px',
                        borderBottom: '1px solid #333',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                    }, children: [_jsx("div", { style: {
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '20px'
                            }, children: "\uD83D\uDE80" }), _jsxs("div", { children: [_jsx("h1", { style: { margin: 0, fontSize: '18px', fontWeight: 600 }, children: "Open Claude Cowork" }), _jsx("p", { style: { margin: '2px 0 0', fontSize: '12px', color: '#666' }, children: "Unified AI Launcher" })] })] }), _jsxs("nav", { style: {
                        display: 'flex',
                        borderBottom: '1px solid #333',
                        background: 'rgba(0,0,0,0.3)'
                    }, children: [_jsx("button", { className: `tab ${activeTab === 'dashboard' ? 'active' : ''}`, onClick: () => setActiveTab('dashboard'), children: "\uD83D\uDCCA Dashboard" }), _jsx("button", { className: `tab ${activeTab === 'settings' ? 'active' : ''}`, onClick: () => setActiveTab('settings'), children: "\u2699\uFE0F Settings" })] }), _jsx("main", { style: {
                        flex: 1,
                        padding: '24px',
                        overflowY: 'auto'
                    }, children: activeTab === 'dashboard' ? (_jsx(ServicePanel, {})) : (_jsx(SettingsPanel, {})) }), _jsxs("footer", { style: {
                        padding: '12px 24px',
                        borderTop: '1px solid #333',
                        fontSize: '11px',
                        color: '#666',
                        display: 'flex',
                        justifyContent: 'space-between'
                    }, children: [_jsx("span", { children: "v1.0.0" }), _jsx("span", { children: "LiteLLM + Claude-Cowork" })] })] }) }));
}
export default App;
