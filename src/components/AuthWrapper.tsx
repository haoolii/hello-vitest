import { useEffect, type ReactNode } from 'react'
import { useAuth } from '../hooks'

interface AuthWrapperProps {
    children: ReactNode
    loadingComponent?: ReactNode
    unauthenticatedComponent?: ReactNode
    onLoginRequired?: () => void
}

export function AuthWrapper({
    children,
    loadingComponent,
    unauthenticatedComponent,
    onLoginRequired
}: AuthWrapperProps) {
    const { isAuthenticated, user, login } = useAuth()

    useEffect(() => {
        if (!isAuthenticated && onLoginRequired) {
            onLoginRequired()
        }
    }, [isAuthenticated, onLoginRequired])

    // Show unauthenticated state
    if (!isAuthenticated) {
        return (
            <>
                {unauthenticatedComponent || (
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
                        <div style={{
                            fontSize: '60px',
                            marginBottom: '20px'
                        }}>🔒</div>
                        <h2>需要登入</h2>
                        <p style={{ marginBottom: '20px' }}>請先登入以繼續使用</p>
                        <button
                            onClick={() => {
                                console.log('loginsss')
                                login('demo@example.com', 'password')
                            }}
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
                )}
            </>
        )
    }

    // User is authenticated, render children
    return <>{children}</>
}
