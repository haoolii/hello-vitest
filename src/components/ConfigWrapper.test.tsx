import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfigWrapper } from './ConfigWrapper'
import type { Config } from '../stores'

// Mock the store module
vi.mock('../stores', () => ({
    useConfigStore: vi.fn(),
}))

// Import the mocked function with proper typing
import { useConfigStore } from '../stores'
const mockUseConfigStore = vi.mocked(useConfigStore)

const mockConfig: Config = {
    app: { name: 'Test App', env: 'test', version: '1.0', timezone: 'UTC' },
    api: { baseUrl: 'https://test.api.com', timeoutMs: 5000, retry: { enabled: true, maxAttempts: 2, backoffMs: 500 } },
    auth: { provider: 'test', clientId: 'test-client', silentRefresh: true, tokenRefreshBufferSec: 30 },
    features: { enableNewDashboard: true, enableExperimentalChat: false, useWebWorker: true, enableTelemetry: true },
    ui: { theme: 'dark', defaultLanguage: 'zh-TW', dateFormat: 'YYYY/MM/DD', pageSizeOptions: [10, 20, 50] },
    upload: { maxFileSizeMB: 20, allowedMimeTypes: ['image/png'], chunkSizeKB: 512 },
    logging: { level: 'warn', remote: { enabled: true, endpoint: 'https://test.log.com' } },
}

describe('ConfigWrapper', () => {
    const mockLoadConfig = vi.fn()

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should show loading state', () => {
        // Mock loading state with proper typing
        mockUseConfigStore.mockReturnValue({
            config: null,
            isLoading: true,
            error: null,
            loadConfig: mockLoadConfig,
            setConfig: vi.fn(),
            resetConfig: vi.fn(),
        })

        render(
            <ConfigWrapper>
                <div>App Content</div>
            </ConfigWrapper>
        )

        expect(screen.getByText(/載入配置中/i)).toBeInTheDocument()
        expect(screen.queryByText('App Content')).not.toBeInTheDocument()
    })

    it('should render children when config is loaded', () => {
        // Mock successful config load
        mockUseConfigStore.mockReturnValue({
            config: mockConfig,
            isLoading: false,
            error: null,
            loadConfig: mockLoadConfig,
            setConfig: vi.fn(),
            resetConfig: vi.fn(),
        })

        render(
            <ConfigWrapper>
                <div>App Content</div>
            </ConfigWrapper>
        )

        expect(screen.getByText('App Content')).toBeInTheDocument()
        expect(screen.queryByText(/載入配置中/i)).not.toBeInTheDocument()
    })

    it('should show error state on load failure', () => {
        // Mock error state
        mockUseConfigStore.mockReturnValue({
            config: null,
            isLoading: false,
            error: 'Network connection failed',
            loadConfig: mockLoadConfig,
            setConfig: vi.fn(),
            resetConfig: vi.fn(),
        })

        render(
            <ConfigWrapper>
                <div>App Content</div>
            </ConfigWrapper>
        )

        expect(screen.getByText(/配置載入失敗/i)).toBeInTheDocument()
        expect(screen.getByText(/Network connection failed/i)).toBeInTheDocument()
        expect(screen.queryByText('App Content')).not.toBeInTheDocument()
    })

    it('should call loadConfig on mount', () => {
        mockUseConfigStore.mockReturnValue({
            config: mockConfig,
            isLoading: false,
            error: null,
            loadConfig: mockLoadConfig,
            setConfig: vi.fn(),
            resetConfig: vi.fn(),
        })

        render(
            <ConfigWrapper>
                <div>App Content</div>
            </ConfigWrapper>
        )

        expect(mockLoadConfig).toHaveBeenCalledTimes(1)
    })

    it('should allow retry on error', async () => {
        const user = userEvent.setup()

        mockUseConfigStore.mockReturnValue({
            config: null,
            isLoading: false,
            error: 'Connection timeout',
            loadConfig: mockLoadConfig,
            setConfig: vi.fn(),
            resetConfig: vi.fn(),
        })

        render(
            <ConfigWrapper>
                <div>App Content</div>
            </ConfigWrapper>
        )

        const retryButton = screen.getByText(/重試/i)
        await user.click(retryButton)

        // Should call loadConfig again (once on mount, once on retry)
        expect(mockLoadConfig).toHaveBeenCalledTimes(2)
    })

    it('should render custom loading component', () => {
        mockUseConfigStore.mockReturnValue({
            config: null,
            isLoading: true,
            error: null,
            loadConfig: mockLoadConfig,
            setConfig: vi.fn(),
            resetConfig: vi.fn(),
        })

        render(
            <ConfigWrapper loadingComponent={<div>Custom Loading...</div>}>
                <div>App Content</div>
            </ConfigWrapper>
        )

        expect(screen.getByText('Custom Loading...')).toBeInTheDocument()
        expect(screen.queryByText(/載入配置中/i)).not.toBeInTheDocument()
    })

    it('should render custom error component', () => {
        mockUseConfigStore.mockReturnValue({
            config: null,
            isLoading: false,
            error: 'Custom error',
            loadConfig: mockLoadConfig,
            setConfig: vi.fn(),
            resetConfig: vi.fn(),
        })

        render(
            <ConfigWrapper
                errorComponent={(error, retry) => (
                    <div>
                        <p>Custom Error: {error}</p>
                        <button onClick={retry}>Custom Retry</button>
                    </div>
                )}
            >
                <div>App Content</div>
            </ConfigWrapper>
        )

        expect(screen.getByText(/Custom Error: Custom error/i)).toBeInTheDocument()
        expect(screen.getByText('Custom Retry')).toBeInTheDocument()
    })
})
