import { useEffect } from 'react'
import { useConfigStore } from '../stores'

export function ConfigExample() {
    const { config, isLoading, error, loadConfig, setConfig, resetConfig } = useConfigStore()

    useEffect(() => {
        // Load config on component mount
        loadConfig()
    }, [loadConfig])

    if (isLoading) {
        return <div style={{ padding: '20px' }}>Loading configuration...</div>
    }

    if (error) {
        return (
            <div style={{ padding: '20px', color: 'red' }}>
                <h3>Error loading configuration:</h3>
                <p>{error}</p>
                <button onClick={loadConfig}>Retry</button>
            </div>
        )
    }

    if (!config) {
        return <div style={{ padding: '20px' }}>No configuration loaded</div>
    }

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <h2>Config Store Example - {config.app.name}</h2>

            <div style={{ marginBottom: '20px' }}>
                <h3>Current Configuration:</h3>
                <pre style={{
                    background: config.ui.theme === 'dark' ? '#1e1e1e' : '#f5f5f5',
                    color: config.ui.theme === 'dark' ? '#d4d4d4' : '#000',
                    padding: '10px',
                    borderRadius: '4px',
                    overflow: 'auto',
                    maxHeight: '400px'
                }}>
                    {JSON.stringify(config, null, 2)}
                </pre>
            </div>

            <div style={{ marginBottom: '20px', padding: '10px', background: '#e3f2fd', borderRadius: '4px' }}>
                <h4>App Info:</h4>
                <p><strong>Name:</strong> {config.app.name}</p>
                <p><strong>Environment:</strong> {config.app.env}</p>
                <p><strong>Version:</strong> {config.app.version}</p>
                <p><strong>Timezone:</strong> {config.app.timezone}</p>
            </div>

            <div style={{ marginBottom: '20px', padding: '10px', background: '#fff3e0', borderRadius: '4px' }}>
                <h4>API Settings:</h4>
                <p><strong>Base URL:</strong> {config.api.baseUrl}</p>
                <p><strong>Timeout:</strong> {config.api.timeoutMs}ms</p>
                <p><strong>Retry Enabled:</strong> {config.api.retry.enabled ? 'Yes' : 'No'}</p>
            </div>

            <div style={{ marginBottom: '20px', padding: '10px', background: '#f3e5f5', borderRadius: '4px' }}>
                <h4>Features:</h4>
                <p><strong>New Dashboard:</strong> {config.features.enableNewDashboard ? '✅' : '❌'}</p>
                <p><strong>Experimental Chat:</strong> {config.features.enableExperimentalChat ? '✅' : '❌'}</p>
                <p><strong>Web Worker:</strong> {config.features.useWebWorker ? '✅' : '❌'}</p>
                <p><strong>Telemetry:</strong> {config.features.enableTelemetry ? '✅' : '❌'}</p>
            </div>

            <div style={{ marginBottom: '10px' }}>
                <label>
                    Theme:{' '}
                    <select
                        value={config.ui.theme}
                        onChange={(e) => setConfig({ ui: { ...config.ui, theme: e.target.value } })}
                    >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                    </select>
                </label>
            </div>

            <div style={{ marginBottom: '10px' }}>
                <label>
                    Language:{' '}
                    <select
                        value={config.ui.defaultLanguage}
                        onChange={(e) => setConfig({ ui: { ...config.ui, defaultLanguage: e.target.value } })}
                    >
                        <option value="en">English</option>
                        <option value="zh-TW">繁體中文</option>
                        <option value="zh-CN">简体中文</option>
                    </select>
                </label>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button onClick={loadConfig} style={{ padding: '8px 16px', cursor: 'pointer' }}>
                    Reload Config
                </button>
                <button onClick={resetConfig} style={{ padding: '8px 16px', cursor: 'pointer' }}>
                    Reset to Default
                </button>
            </div>
        </div>
    )
}
