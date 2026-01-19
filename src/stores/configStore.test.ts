import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useConfigStore } from './configStore'

// Mock fetch
global.fetch = vi.fn()

describe('configStore', () => {
    const mockFetch = vi.mocked(global.fetch)

    beforeEach(() => {
        // Reset store before each test
        useConfigStore.setState({
            config: null,
            isLoading: false,
            error: null,
        })
        vi.clearAllMocks()
    })

    it('should have initial state', () => {
        const { config, isLoading, error } = useConfigStore.getState()

        expect(config).toBeNull()
        expect(isLoading).toBe(false)
        expect(error).toBeNull()
    })

    it('should load config successfully', async () => {
        const mockConfig = {
            app: {
                name: 'Test App',
                env: 'test',
                version: '1.0.0',
                timezone: 'UTC',
            },
            api: {
                baseUrl: 'https://test.api.com',
                timeoutMs: 5000,
                retry: {
                    enabled: true,
                    maxAttempts: 3,
                    backoffMs: 1000,
                },
            },
            auth: {
                provider: 'test',
                clientId: 'test-client',
                silentRefresh: true,
                tokenRefreshBufferSec: 30,
            },
            features: {
                enableNewDashboard: false,
                enableExperimentalChat: false,
                useWebWorker: false,
                enableTelemetry: false,
            },
            ui: {
                theme: 'light',
                defaultLanguage: 'en',
                dateFormat: 'MM/DD/YYYY',
                pageSizeOptions: [5, 10, 15],
            },
            upload: {
                maxFileSizeMB: 10,
                allowedMimeTypes: ['image/png'],
                chunkSizeKB: 256,
            },
            logging: {
                level: 'info',
                remote: {
                    enabled: false,
                    endpoint: 'https://test.log.com',
                },
            },
        };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockConfig,
        } as Response)

        const { loadConfig } = useConfigStore.getState()
        await loadConfig()

        const { config, isLoading, error } = useConfigStore.getState()
        expect(config).toEqual(mockConfig)
        expect(isLoading).toBe(false)
        expect(error).toBeNull()


    })


    it('should load config failed when response is not ok', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            statusText: 'Not Found',
        } as Response)

        const { loadConfig } = useConfigStore.getState()
        await loadConfig()

        const { config, isLoading, error } = useConfigStore.getState()
        // When response.ok is false, it should set defaultConfig and error
        expect(config).not.toBeNull() // Should fallback to defaultConfig
        expect(config?.app.name).toBe('Nebula Console') // Verify it's the default config
        expect(isLoading).toBe(false)
        expect(error).toBe('Failed to load config: Not Found')
    })


    it('should handle load config error', async () => {
        mockFetch.mockRejectedValueOnce(new Error('Network error'))

        const { loadConfig } = useConfigStore.getState()
        await loadConfig()

        const { config, isLoading, error } = useConfigStore.getState()
        expect(config).not.toBeNull() // Should fallback to default config
        expect(isLoading).toBe(false)
        expect(error).toBe('Network error')
    })

    it('should update config partially', () => {
        const { setConfig } = useConfigStore.getState()

        // First set a config
        useConfigStore.setState({
            config: {
                app: { name: 'Test', env: 'test', version: '1.0', timezone: 'UTC' },
                api: { baseUrl: 'test', timeoutMs: 5000, retry: { enabled: true, maxAttempts: 2, backoffMs: 500 } },
                auth: { provider: 'test', clientId: 'test', silentRefresh: true, tokenRefreshBufferSec: 30 },
                features: { enableNewDashboard: false, enableExperimentalChat: false, useWebWorker: false, enableTelemetry: false },
                ui: { theme: 'light', defaultLanguage: 'en', dateFormat: 'MM/DD/YYYY', pageSizeOptions: [10] },
                upload: { maxFileSizeMB: 10, allowedMimeTypes: [], chunkSizeKB: 256 },
                logging: { level: 'info', remote: { enabled: false, endpoint: '' } },
            },
        })

        setConfig({ ui: { theme: 'dark', defaultLanguage: 'zh-TW', dateFormat: 'YYYY/MM/DD', pageSizeOptions: [20] } })

        const { config } = useConfigStore.getState()
        expect(config?.ui.theme).toBe('dark')
        expect(config?.ui.defaultLanguage).toBe('zh-TW')
    })

    it('should reset config to default values', () => {
        const { resetConfig } = useConfigStore.getState()

        resetConfig()

        const { config } = useConfigStore.getState()
        expect(config?.app.name).toBe('Nebula Console')
        expect(config?.app.env).toBe('staging')
        expect(config?.ui.theme).toBe('dark')
    })

    it('should handle non-Error object in catch block', async () => {
        // Mock fetch to reject with a non-Error object (e.g., string)
        mockFetch.mockRejectedValueOnce('Some string error')

        const { loadConfig } = useConfigStore.getState()
        await loadConfig()

        const { error } = useConfigStore.getState()
        // Should use 'Unknown error' when error is not an Error instance
        expect(error).toBe('Unknown error')
    })

    it('should set config to defaultConfig when state.config is null', () => {
        // Ensure config is null
        useConfigStore.setState({ config: null })

        const { setConfig } = useConfigStore.getState()
        // When config is null, setConfig just returns defaultConfig (doesn't merge)
        setConfig({ ui: { theme: 'light', defaultLanguage: 'en', dateFormat: 'MM/DD/YYYY', pageSizeOptions: [10] } })

        const { config } = useConfigStore.getState()
        // When config is null, setConfig should return defaultConfig as-is
        expect(config?.app.name).toBe('Nebula Console') // From defaultConfig
        expect(config?.ui.theme).toBe('dark') // From defaultConfig (not merged with parameter)
        expect(config?.ui.defaultLanguage).toBe('zh-TW') // From defaultConfig
    })
})
