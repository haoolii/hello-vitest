import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthWrapper } from './AuthWrapper'

// Mock useAuth hook
vi.mock('../hooks', () => ({
    useAuth: vi.fn(),
}))

import { useAuth } from '../hooks'
const mockUseAuth = vi.mocked(useAuth)

describe('AuthWrapper', () => {
    const mockLogin = vi.fn()

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should show unauthenticated screen when not logged in', () => {
        mockUseAuth.mockReturnValue({
            isAuthenticated: false,
            user: null,
            login: mockLogin,
            logout: vi.fn(),
        })

        render(
            <AuthWrapper>
                <div>Protected Content</div>
            </AuthWrapper>
        )

        expect(screen.getByText(/需要登入/i)).toBeInTheDocument()
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should render children when authenticated', () => {
        mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            user: { id: '1', name: 'Test User', email: 'test@example.com' },
            login: mockLogin,
            logout: vi.fn(),
        })

        render(
            <AuthWrapper>
                <div>Protected Content</div>
            </AuthWrapper>
        )

        expect(screen.getByText('Protected Content')).toBeInTheDocument()
        expect(screen.queryByText(/需要登入/i)).not.toBeInTheDocument()
    })

    it('should call login when login button is clicked', async () => {
        const user = userEvent.setup()

        mockUseAuth.mockReturnValue({
            isAuthenticated: false,
            user: null,
            login: mockLogin,
            logout: vi.fn(),
        })

        render(
            <AuthWrapper>
                <div>Protected Content</div>
            </AuthWrapper>
        )

        const loginButton = screen.getByText("登入 Login")
        console.log('loginButtonloginButton', loginButton)
        await user.click(loginButton)

        expect(mockLogin).toHaveBeenCalledTimes(1)
        expect(mockLogin).toHaveBeenCalledWith('demo@example.com', 'password')
    })

    it('should render custom unauthenticated component', () => {
        mockUseAuth.mockReturnValue({
            isAuthenticated: false,
            user: null,
            login: mockLogin,
            logout: vi.fn(),
        })

        render(
            <AuthWrapper unauthenticatedComponent={<div>Custom Login Screen</div>}>
                <div>Protected Content</div>
            </AuthWrapper>
        )

        expect(screen.getByText('Custom Login Screen')).toBeInTheDocument()
        expect(screen.queryByText(/需要登入/i)).not.toBeInTheDocument()
    })

    it('should call onLoginRequired when not authenticated', () => {
        const onLoginRequired = vi.fn()

        mockUseAuth.mockReturnValue({
            isAuthenticated: false,
            user: null,
            login: mockLogin,
            logout: vi.fn(),
        })

        render(
            <AuthWrapper onLoginRequired={onLoginRequired}>
                <div>Protected Content</div>
            </AuthWrapper>
        )

        expect(onLoginRequired).toHaveBeenCalledTimes(1)
    })
})
