import { useEffect, useState, type ReactNode } from 'react'
import Keycloak from 'keycloak-js'

interface KeycloakAuthWrapperProps {
    children: ReactNode
    keycloakConfig: {
        url: string
        realm: string
        clientId: string
    }
    loadingComponent?: ReactNode
    errorComponent?: (error: string, retry: () => void) => ReactNode
    onAuthSuccess?: (keycloak: Keycloak) => void
    onAuthError?: (error: Error) => void
}

export function KeycloakAuthWrapper({
    children,
    keycloakConfig,
    loadingComponent,
    errorComponent,
    onAuthSuccess,
    onAuthError
}: KeycloakAuthWrapperProps) {
    const [keycloak, setKeycloak] = useState<Keycloak | null>(null)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isInitializing, setIsInitializing] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const initKeycloak = async () => {
        setIsInitializing(true)
        setError(null)

        try {
            // 初始化 Keycloak 實例
            const keycloakInstance = new Keycloak({
                url: keycloakConfig.url,
                realm: keycloakConfig.realm,
                clientId: keycloakConfig.clientId,
            })

            // 初始化並檢查認證狀態
            const authenticated = await keycloakInstance.init({
                onLoad: 'check-sso', // 或 'login-required'
                silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
                pkceMethod: 'S256',
            })
            console.log('authenticatedauthenticatedauthenticated', authenticated)

            setKeycloak(keycloakInstance)
            setIsAuthenticated(authenticated)
            setIsInitializing(false)

            if (authenticated && onAuthSuccess) {
                onAuthSuccess(keycloakInstance)
            }


            // 設定 token 更新
            keycloakInstance.onTokenExpired = () => {
                keycloakInstance.updateToken(30).catch(() => {
                    console.error('Failed to refresh token')
                    keycloakInstance.login()
                })
            }

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Keycloak initialization failed'
            setError(errorMessage)
            setIsInitializing(false)

            if (onAuthError && err instanceof Error) {
                onAuthError(err)
            }
            console.error('Keycloak init error:', err)
        }
    }

    useEffect(() => {
        initKeycloak()
    }, [])

    // 載入中狀態
    if (isInitializing) {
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
                        <h2 style={{ marginTop: '20px' }}>初始化認證...</h2>
                        <p>Initializing Keycloak...</p>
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

    // 錯誤狀態
    if (error) {
        return (
            <>
                {errorComponent ? errorComponent(error, initKeycloak) : (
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
                        <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
                        <h2>認證初始化失敗</h2>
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
                            onClick={initKeycloak}
                            style={{
                                marginTop: '20px',
                                padding: '12px 24px',
                                fontSize: '16px',
                                background: 'white',
                                color: '#f5576c',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            重試 Retry
                        </button>
                    </div>
                )}
            </>
        )
    }

    // 未認證狀態
    if (!isAuthenticated && keycloak) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                fontFamily: 'sans-serif',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '20px'
            }}>
                <div style={{ fontSize: '60px', marginBottom: '20px' }}>🔒</div>
                <h2>需要登入</h2>
                <p style={{ marginBottom: '20px' }}>請先登入以繼續使用</p>
                <button
                    onClick={() => keycloak.login()}
                    style={{
                        padding: '12px 24px',
                        fontSize: '16px',
                        background: 'white',
                        color: '#667eea',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        transition: 'transform 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    登入 Login
                </button>
            </div>
        )
    }

    // 已認證，渲染子組件
    return <>{children}</>
}
