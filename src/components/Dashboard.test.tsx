import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dashboard } from './Dashboard'

// TODO: 練習 1 - Mock 所有 hooks
// 提示: 使用 vi.mock('../hooks', () => ({ ... }))
vi.mock('../hooks', () => ({
    useAuth: vi.fn(),
    useUser: vi.fn(),
    usePermissions: vi.fn(),
}))

import { useAuth, useUser, usePermissions } from '../hooks'

const mockUseAuth = vi.mocked(useAuth)
const mockUseUser = vi.mocked(useUser)
const mockUsePermissions = vi.mocked(usePermissions)

describe('Dashboard Component - 練習測試', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    // ==========================================
    // 練習 1: 測試未登入狀態
    // ==========================================
    it('練習 1: 應該顯示「請先登入」當使用者未登入時', () => {
        // TODO: 設定 useAuth 回傳未登入狀態
        // 提示: mockUseAuth.mockReturnValue({ isAuthenticated: false, ... })
        mockUseAuth.mockReturnValue({
            isAuthenticated: false,
            user: null,
            login: vi.fn(),
            logout: vi.fn(),
        })

        mockUseUser.mockReturnValue({
            profile: null,
            isLoading: false,
            fetchProfile: vi.fn(),
            updateProfile: vi.fn(),
        })

        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: false,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(<Dashboard />)

        // TODO: 驗證是否顯示「請先登入」
        expect(screen.getByText(/請先登入/i)).toBeInTheDocument()
        expect(screen.queryByText(/儀表板/i)).not.toBeInTheDocument()
    })

    // ==========================================
    // 練習 2: 測試已登入狀態
    // ==========================================
    it('練習 2: 應該顯示使用者資訊當已登入時', () => {
        // TODO: 設定 useAuth 回傳已登入狀態
        mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            user: { id: '1', name: 'Test User', email: 'test@example.com' },
            login: vi.fn(),
            logout: vi.fn(),
        })

        mockUseUser.mockReturnValue({
            profile: null,
            isLoading: false,
            fetchProfile: vi.fn(),
            updateProfile: vi.fn(),
        })

        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(<Dashboard />)

        // TODO: 驗證是否顯示使用者名稱和 email
        expect(screen.getByText(/Test User/i)).toBeInTheDocument()
        expect(screen.getByText(/test@example.com/i)).toBeInTheDocument()
    })

    // ==========================================
    // 練習 3: 測試載入個人檔案
    // ==========================================
    it('練習 3: 應該顯示個人檔案資訊', () => {
        // TODO: 設定所有 hooks 的回傳值，包含 profile 資料
        mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            user: { id: '1', name: 'Test User', email: 'test@example.com' },
            login: vi.fn(),
            logout: vi.fn(),
        })

        mockUseUser.mockReturnValue({
            profile: {
                avatar: 'https://avatar.example.com/1',
                bio: 'Test Bio',
                location: 'Test Location',
            },
            isLoading: false,
            fetchProfile: vi.fn(),
            updateProfile: vi.fn(),
        })

        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(<Dashboard />)

        // TODO: 驗證個人檔案資訊是否顯示
        expect(screen.getByText(/Test Bio/i)).toBeInTheDocument()
        expect(screen.getByText(/Test Location/i)).toBeInTheDocument()
    })

    // ==========================================
    // 練習 4: 測試載入中狀態
    // ==========================================
    it('練習 4: 應該顯示載入中訊息', () => {
        // TODO: 設定 useUser 的 isLoading 為 true
        mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            user: { id: '1', name: 'Test User', email: 'test@example.com' },
            login: vi.fn(),
            logout: vi.fn(),
        })

        mockUseUser.mockReturnValue({
            profile: null,
            isLoading: true, // 設定為載入中
            fetchProfile: vi.fn(),
            updateProfile: vi.fn(),
        })

        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(<Dashboard />)

        // TODO: 驗證是否顯示「載入中...」
        expect(screen.getByText(/載入中/i)).toBeInTheDocument()
    })

    // ==========================================
    // 練習 5: 測試權限顯示
    // ==========================================
    it('練習 5: 應該根據權限顯示不同的訊息', () => {
        // TODO: 設定不同的權限組合並測試
        mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            user: { id: '1', name: 'Admin User', email: 'admin@example.com' },
            login: vi.fn(),
            logout: vi.fn(),
        })

        mockUseUser.mockReturnValue({
            profile: null,
            isLoading: false,
            fetchProfile: vi.fn(),
            updateProfile: vi.fn(),
        })

        mockUsePermissions.mockReturnValue({
            canEdit: true,
            canDelete: true,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(<Dashboard />)

        // TODO: 驗證權限相關的訊息
        expect(screen.getByText(/您有編輯權限/i)).toBeInTheDocument()
        expect(screen.getByText(/您有刪除權限/i)).toBeInTheDocument()
    })

    // ==========================================
    // 練習 6: 測試按鈕點擊事件
    // ==========================================
    it('練習 6: 點擊登出按鈕應該呼叫 logout 函數', async () => {
        const user = userEvent.setup()
        const mockLogout = vi.fn()

        // TODO: 設定 logout mock 函數
        mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            user: { id: '1', name: 'Test User', email: 'test@example.com' },
            login: vi.fn(),
            logout: mockLogout,
        })

        mockUseUser.mockReturnValue({
            profile: null,
            isLoading: false,
            fetchProfile: vi.fn(),
            updateProfile: vi.fn(),
        })

        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(<Dashboard />)

        // TODO: 找到登出按鈕並點擊
        const logoutButton = screen.getByText(/登出/i)
        await user.click(logoutButton)

        // TODO: 驗證 logout 是否被呼叫
        expect(mockLogout).toHaveBeenCalledTimes(1)
    })

    // ==========================================
    // 練習 7: 測試載入個人檔案按鈕
    // ==========================================
    it('練習 7: 點擊載入個人檔案按鈕應該呼叫 fetchProfile', async () => {
        const user = userEvent.setup()
        const mockFetchProfile = vi.fn()

        mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            user: { id: '123', name: 'Test User', email: 'test@example.com' },
            login: vi.fn(),
            logout: vi.fn(),
        })

        mockUseUser.mockReturnValue({
            profile: null,
            isLoading: false,
            fetchProfile: mockFetchProfile,
            updateProfile: vi.fn(),
        })

        mockUsePermissions.mockReturnValue({
            canEdit: false,
            canDelete: false,
            canView: true,
            canShare: false,
            setPermissions: vi.fn(),
        })

        render(<Dashboard />)

        // TODO: 找到「載入個人檔案」按鈕並點擊
        const loadButton = screen.getByText(/載入個人檔案/i)
        await user.click(loadButton)

        // TODO: 驗證 fetchProfile 是否被呼叫，並且參數正確
        expect(mockFetchProfile).toHaveBeenCalledTimes(1)
        expect(mockFetchProfile).toHaveBeenCalledWith('123')
    })
})
