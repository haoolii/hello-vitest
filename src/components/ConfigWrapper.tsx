import { useEffect, type ReactNode } from 'react'
import { useConfigStore } from '../stores'

interface ConfigWrapperProps {
    children: ReactNode
    loadingComponent?: ReactNode
    errorComponent?: (error: string, retry: () => void) => ReactNode
}

export function ConfigWrapper({
    children,
    loadingComponent,
    errorComponent
}: ConfigWrapperProps) {
    const { config, isLoading, error, loadConfig } = useConfigStore()

    useEffect(() => {
        // Load config on mount
        loadConfig()
    }, [loadConfig])

    // Show loading state
    if (isLoading) {
        return (
            <>
                {loadingComponent || (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100vh',
                        fontFamily: 'sans-serif',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white'
                    }}>
                        <div style={{
                            width: '50px',
                            height: '50px',
                            border: '5px solid rgba(255, 255, 255, 0.3)',
                            borderTop: '5px solid white',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite'
                        }} />
                        <h2 style={{ marginTop: '20px' }}>載入配置中...</h2>
                        <p>Loading Configuration...</p>
                        <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
                    </div>
                )}
            </>
        )
    }

    // Show error state
    if (error) {
        return (
            <>
                {errorComponent ? errorComponent(error, loadConfig) : (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100vh',
                        fontFamily: 'sans-serif',
                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                        color: 'white',
                        padding: '20px'
                    }}>
                        <div style={{
                            fontSize: '60px',
                            marginBottom: '20px'
                        }}>⚠️</div>
                        <h2>配置載入失敗</h2>
                        <p style={{
                            background: 'rgba(0, 0, 0, 0.2)',
                            padding: '10px 20px',
                            borderRadius: '8px',
                            marginTop: '10px',
                            maxWidth: '600px',
                            wordBreak: 'break-word'
                        }}>
                            {error}
                        </p>
                        <button
                            onClick={loadConfig}
                            style={{
                                marginTop: '20px',
                                padding: '12px 24px',
                                fontSize: '16px',
                                background: 'white',
                                color: '#f5576c',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                transition: 'transform 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            重試 Retry
                        </button>
                    </div>
                )}
            </>
        )
    }

    // Config loaded successfully, render children
    if (!config) {
        return null
    }

    return <>{children}</>
}
