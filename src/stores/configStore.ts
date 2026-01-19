import { create } from 'zustand'

export interface Config {
    app: {
        name: string
        env: string
        version: string
        timezone: string
    }
    api: {
        baseUrl: string
        timeoutMs: number
        retry: {
            enabled: boolean
            maxAttempts: number
            backoffMs: number
        }
    }
    auth: {
        provider: string
        clientId: string
        silentRefresh: boolean
        tokenRefreshBufferSec: number
    }
    features: {
        enableNewDashboard: boolean
        enableExperimentalChat: boolean
        useWebWorker: boolean
        enableTelemetry: boolean
    }
    ui: {
        theme: string
        defaultLanguage: string
        dateFormat: string
        pageSizeOptions: number[]
    }
    upload: {
        maxFileSizeMB: number
        allowedMimeTypes: string[]
        chunkSizeKB: number
    }
    logging: {
        level: string
        remote: {
            enabled: boolean
            endpoint: string
        }
    }
}

interface ConfigStore {
    config: Config | null
    isLoading: boolean
    error: string | null
    loadConfig: () => Promise<void>
    setConfig: (config: Partial<Config>) => void
    resetConfig: () => void
}

const defaultConfig: Config = {
    app: {
        name: 'Nebula Console',
        env: 'staging',
        version: '0.9.3',
        timezone: 'Asia/Taipei',
    },
    api: {
        baseUrl: 'https://api.nebula.example.com',
        timeoutMs: 12000,
        retry: {
            enabled: true,
            maxAttempts: 2,
            backoffMs: 800,
        },
    },
    auth: {
        provider: 'keycloak',
        clientId: 'nebula-frontend',
        silentRefresh: true,
        tokenRefreshBufferSec: 60,
    },
    features: {
        enableNewDashboard: true,
        enableExperimentalChat: false,
        useWebWorker: true,
        enableTelemetry: true,
    },
    ui: {
        theme: 'dark',
        defaultLanguage: 'zh-TW',
        dateFormat: 'YYYY/MM/DD',
        pageSizeOptions: [10, 20, 50],
    },
    upload: {
        maxFileSizeMB: 20,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'application/pdf'],
        chunkSizeKB: 512,
    },
    logging: {
        level: 'warn',
        remote: {
            enabled: true,
            endpoint: 'https://log.nebula.example.com/collect',
        },
    },
}

export const useConfigStore = create<ConfigStore>((set) => ({
    config: null,
    isLoading: false,
    error: null,

    loadConfig: async () => {
        set({ isLoading: true, error: null })
        try {
            const response = await fetch('/config.json')
            if (!response.ok) {
                throw new Error(`Failed to load config: ${response.statusText}`)
            }
            const config = await response.json()
            set({ config, isLoading: false })
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            set({ error: errorMessage, isLoading: false, config: defaultConfig })
            console.error('Error loading config:', error)
        }
    },

    setConfig: (newConfig) =>
        set((state) => ({
            config: state.config ? { ...state.config, ...newConfig } : defaultConfig,
        })),

    resetConfig: () =>
        set({
            config: defaultConfig,
        }),
}))
