import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { KeycloakAuthWrapper } from './KeycloakAuthWrapper'

// Mock Keycloak
const mockKeycloakInit = vi.fn()
const mockKeycloakLogin = vi.fn()
const mockKeycloakUpdateToken = vi.fn()

vi.mock('keycloak-js', () => {
    function Keycloak(this: any) {
        this.init = mockKeycloakInit
        this.login = mockKeycloakLogin
        this.updateToken = mockKeycloakUpdateToken
        this.onTokenExpired = null
    }

    return {
        default: Keycloak,
    }
})

describe('KeycloakAuthWrapper', () => {
    const mockConfig = {
        url: 'https://keycloak.example.com',
        realm: 'test-realm',
        clientId: 'test-client',
    }

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should show loading state during initialization', () => {
        // Mock init to return a pending promise
        mockKeycloakInit.mockReturnValue(new Promise((resolve) => { resolve(true) }))

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        expect(screen.getByText(/初始化認證/i)).toBeInTheDocument()
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should render children when authenticated', async () => {
        // Mock successful authentication
        mockKeycloakInit.mockResolvedValue(true)

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText('Protected Content')).toBeInTheDocument()
        })

        expect(screen.queryByText(/初始化認證/i)).not.toBeInTheDocument()
    })

    it('should show login screen when not authenticated', async () => {
        // Mock not authenticated
        mockKeycloakInit.mockResolvedValue(false)

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText(/需要登入/i)).toBeInTheDocument()
        })

        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should call keycloak.login when login button is clicked', async () => {
        const user = userEvent.setup()
        mockKeycloakInit.mockResolvedValue(false)

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText(/需要登入/i)).toBeInTheDocument()
        })

        const loginButton = screen.getByRole('button', { name: /登入 Login/i })
        await user.click(loginButton)

        expect(mockKeycloakLogin).toHaveBeenCalledTimes(1)
    })

    it('should show error state when initialization fails', async () => {
        // Mock initialization error
        mockKeycloakInit.mockRejectedValue(new Error('Network error'))

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText(/認證初始化失敗/i)).toBeInTheDocument()
            expect(screen.getByText(/Network error/i)).toBeInTheDocument()
        })

        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should allow retry on error', async () => {
        const user = userEvent.setup()

        // First call fails
        mockKeycloakInit.mockRejectedValueOnce(new Error('Network error'))

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText(/認證初始化失敗/i)).toBeInTheDocument()
        })

        // Second call succeeds
        mockKeycloakInit.mockResolvedValueOnce(true)

        const retryButton = screen.getByText(/重試/i)
        await user.click(retryButton)

        await waitFor(() => {
            expect(screen.getByText('Protected Content')).toBeInTheDocument()
        })
    })

    it('should call onAuthSuccess when authentication succeeds', async () => {
        const onAuthSuccess = vi.fn()
        mockKeycloakInit.mockResolvedValue(true)

        render(
            <KeycloakAuthWrapper
                keycloakConfig={mockConfig}
                onAuthSuccess={onAuthSuccess}
            >
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(onAuthSuccess).toHaveBeenCalledTimes(1)
        })
    })

    it('should call onAuthError when initialization fails', async () => {
        const onAuthError = vi.fn()
        const error = new Error('Init failed')
        mockKeycloakInit.mockRejectedValue(error)

        render(
            <KeycloakAuthWrapper
                keycloakConfig={mockConfig}
                onAuthError={onAuthError}
            >
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(onAuthError).toHaveBeenCalledWith(error)
        })
    })

    it('should render custom loading component', () => {
        mockKeycloakInit.mockReturnValue(new Promise(() => { }))

        render(
            <KeycloakAuthWrapper
                keycloakConfig={mockConfig}
                loadingComponent={<div>Custom Loading...</div>}
            >
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        expect(screen.getByText('Custom Loading...')).toBeInTheDocument()
        expect(screen.queryByText(/初始化認證/i)).not.toBeInTheDocument()
    })

    it('should render custom error component', async () => {
        mockKeycloakInit.mockRejectedValue(new Error('Custom error'))

        render(
            <KeycloakAuthWrapper
                keycloakConfig={mockConfig}
                errorComponent={(error, retry) => (
                    <div>
                        <p>Custom Error: {error}</p>
                        <button onClick={retry}>Custom Retry</button>
                    </div>
                )}
            >
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText(/Custom Error: Custom error/i)).toBeInTheDocument()
        })
    })

    it('should handle token expiration and refresh successfully', async () => {
        let keycloakInstance: any

        // Mock init to capture the keycloak instance
        mockKeycloakInit.mockImplementation(async function (this: any) {
            keycloakInstance = this
            return true
        })

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText('Protected Content')).toBeInTheDocument()
        })

        // Verify onTokenExpired callback is set
        expect(keycloakInstance.onTokenExpired).toBeDefined()

        // Test successful token refresh
        mockKeycloakUpdateToken.mockResolvedValue(true)
        keycloakInstance.onTokenExpired()

        await waitFor(() => {
            expect(mockKeycloakUpdateToken).toHaveBeenCalledWith(30)
        })
    })

    it('should login when token refresh fails', async () => {
        let keycloakInstance: any

        // Mock init to capture the keycloak instance
        mockKeycloakInit.mockImplementation(async function (this: any) {
            keycloakInstance = this
            return true
        })

        render(
            <KeycloakAuthWrapper keycloakConfig={mockConfig}>
                <div>Protected Content</div>
            </KeycloakAuthWrapper>
        )

        await waitFor(() => {
            expect(screen.getByText('Protected Content')).toBeInTheDocument()
        })

        // Test failed token refresh - should trigger login
        mockKeycloakUpdateToken.mockRejectedValue(new Error('Refresh failed'))
        keycloakInstance.onTokenExpired()

        await waitFor(() => {
            expect(mockKeycloakLogin).toHaveBeenCalled()
        })
    })
})
