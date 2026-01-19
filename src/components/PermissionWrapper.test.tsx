import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PermissionWrapper } from './PermissionWrapper'

// Mock usePermissions hook
vi.mock('../hooks', () => ({
    usePermissions: vi.fn(),
}))

import { usePermissions } from '../hooks'
const mockUsePermissions = vi.mocked(usePermissions)

describe('PermissionWrapper', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should show access denied when user has no required permissions', () => {
        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: false,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(
            <PermissionWrapper requiredPermissions={{ canEdit: true }}>
                <div>Protected Content</div>
            </PermissionWrapper>
        )

        expect(screen.getByText(/權限不足/i)).toBeInTheDocument()
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should render children when user has required permissions', () => {
        mockUsePermissions.mockReturnValue({
            canEdit: true,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(
            <PermissionWrapper requiredPermissions={{ canEdit: true }}>
                <div>Protected Content</div>
            </PermissionWrapper>
        )

        expect(screen.getByText('Protected Content')).toBeInTheDocument()
        expect(screen.queryByText(/權限不足/i)).not.toBeInTheDocument()
    })

    it('should check multiple permissions with requireAll=true', () => {
        mockUsePermissions.mockReturnValue({
            canEdit: true,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(
            <PermissionWrapper
                requiredPermissions={{ canEdit: true, canDelete: true }}
                requireAll={true}
            >
                <div>Protected Content</div>
            </PermissionWrapper>
        )

        // Should show access denied because canDelete is false
        expect(screen.getByText(/權限不足/i)).toBeInTheDocument()
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should check multiple permissions with requireAll=false', () => {
        mockUsePermissions.mockReturnValue({
            canEdit: true,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(
            <PermissionWrapper
                requiredPermissions={{ canEdit: true, canDelete: true }}
                requireAll={false}
            >
                <div>Protected Content</div>
            </PermissionWrapper>
        )

        // Should render because canEdit is true (only need one)
        expect(screen.getByText('Protected Content')).toBeInTheDocument()
        expect(screen.queryByText(/權限不足/i)).not.toBeInTheDocument()
    })

    it('should render custom fallback component', () => {
        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: false,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(
            <PermissionWrapper
                requiredPermissions={{ canEdit: true }}
                fallbackComponent={<div>Custom Access Denied</div>}
            >
                <div>Protected Content</div>
            </PermissionWrapper>
        )

        expect(screen.getByText('Custom Access Denied')).toBeInTheDocument()
        expect(screen.queryByText(/權限不足/i)).not.toBeInTheDocument()
    })

    it('should render children when no permissions are required', () => {
        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: false,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(
            <PermissionWrapper>
                <div>Protected Content</div>
            </PermissionWrapper>
        )

        // Should render because no permissions are required
        expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })
})
