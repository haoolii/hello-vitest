import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Decorator } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { ConfigWrapper } from '../components/ConfigWrapper';
import type { Config } from '../stores/configStore';
import { useConfigStore } from '../stores';
import type { ComponentType } from 'react';
import { useEffect } from 'react';

// Create a decorator that sets up the config store state before rendering
const withConfigStoreState = (storeState: Partial<ReturnType<typeof useConfigStore>>): Decorator => {
    return (Story: ComponentType) => {
        // Component that sets up store state before rendering the story
        const StoryWithState = () => {
            useEffect(() => {
                // Directly set the store state using Zustand's setState
                // Also override loadConfig to prevent actual API calls
                useConfigStore.setState({
                    ...storeState,
                    // Override loadConfig with a no-op function to prevent real API calls
                    loadConfig: async () => {
                        console.log('Mock loadConfig called - no actual API call made');
                    }
                });
            }, []);

            return <Story />;
        };

        return <StoryWithState />;
    };
};

// Mock config data
const mockConfig: Config = {
    app: {
        name: 'Nebula Console',
        env: 'development',
        version: '1.0.0',
        timezone: 'Asia/Taipei',
    },
    api: {
        baseUrl: 'https://api.example.com',
        timeoutMs: 10000,
        retry: {
            enabled: true,
            maxAttempts: 3,
            backoffMs: 1000,
        },
    },
    auth: {
        provider: 'keycloak',
        clientId: 'test-client',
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
        pageSizeOptions: [10, 20, 50, 100],
    },
    upload: {
        maxFileSizeMB: 50,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'application/pdf', 'video/mp4'],
        chunkSizeKB: 512,
    },
    logging: {
        level: 'debug',
        remote: {
            enabled: true,
            endpoint: 'https://log.example.com/collect',
        },
    },
};

// Content component to show when config is loaded
const ConfiguredContent = () => {
    const { config } = useConfigStore();

    return (
        <div style={{
            padding: '40px',
            fontFamily: 'sans-serif',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            minHeight: '100vh',
            color: 'white'
        }}>
            <h1>✅ 配置已載入</h1>
            <p>應用程式配置已成功載入並可以使用。</p>

            <div style={{
                marginTop: '30px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px'
            }}>
                <div style={{
                    padding: '20px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px'
                }}>
                    <h3>📱 應用資訊</h3>
                    <p><strong>名稱:</strong> {config?.app.name}</p>
                    <p><strong>環境:</strong> {config?.app.env}</p>
                    <p><strong>版本:</strong> {config?.app.version}</p>
                    <p><strong>時區:</strong> {config?.app.timezone}</p>
                </div>

                <div style={{
                    padding: '20px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px'
                }}>
                    <h3>🔌 API 設定</h3>
                    <p><strong>Base URL:</strong> {config?.api.baseUrl}</p>
                    <p><strong>Timeout:</strong> {config?.api.timeoutMs}ms</p>
                    <p><strong>重試:</strong> {config?.api.retry.enabled ? '啟用' : '停用'}</p>
                </div>

                <div style={{
                    padding: '20px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px'
                }}>
                    <h3>🎨 UI 設定</h3>
                    <p><strong>主題:</strong> {config?.ui.theme}</p>
                    <p><strong>語言:</strong> {config?.ui.defaultLanguage}</p>
                    <p><strong>日期格式:</strong> {config?.ui.dateFormat}</p>
                </div>

                <div style={{
                    padding: '20px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px'
                }}>
                    <h3>🚀 功能開關</h3>
                    <p><strong>新儀表板:</strong> {config?.features.enableNewDashboard ? '✅' : '❌'}</p>
                    <p><strong>實驗性聊天:</strong> {config?.features.enableExperimentalChat ? '✅' : '❌'}</p>
                    <p><strong>Web Worker:</strong> {config?.features.useWebWorker ? '✅' : '❌'}</p>
                    <p><strong>遙測:</strong> {config?.features.enableTelemetry ? '✅' : '❌'}</p>
                </div>
            </div>
        </div>
    );
};

const meta = {
    title: 'Components/ConfigWrapper',
    component: ConfigWrapper,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'ConfigWrapper 是一個用於載入應用程式配置的包裝組件。它會在掛載時自動 fetch 配置檔案，並根據載入狀態顯示不同的內容。使用 Zustand setState 來設定 mock 狀態。'
            }
        }
    },
    tags: ['autodocs'],
    argTypes: {
        children: {
            description: '當配置載入成功時要顯示的內容',
            control: false
        },
        loadingComponent: {
            description: '載入狀態時要顯示的自訂組件（可選）',
            control: false
        },
        errorComponent: {
            description: '錯誤狀態時要顯示的自訂組件（可選）',
            control: false
        }
    }
} satisfies Meta<typeof ConfigWrapper>;

export default meta;
type Story = StoryObj<typeof meta>;

// Story showing loading state
export const Loading: Story = {
    args: {
        children: <ConfiguredContent />
    },
    parameters: {
        docs: {
            description: {
                story: '載入中狀態，顯示預設的載入動畫和提示文字。直接設定 store 狀態為 isLoading: true。'
            }
        }
    },
    decorators: [
        withConfigStoreState({
            config: null,
            isLoading: true,
            error: null
        })
    ]
};

// Story showing successful config load
export const Success: Story = {
    args: {
        children: <ConfiguredContent />
    },
    parameters: {
        docs: {
            description: {
                story: '配置載入成功，顯示應用程式內容。直接設定 store 狀態包含完整的配置物件。'
            }
        }
    },
    decorators: [
        withConfigStoreState({
            config: mockConfig,
            isLoading: false,
            error: null
        })
    ]
};

// Story showing error state
export const Error: Story = {
    args: {
        children: <ConfiguredContent />
    },
    parameters: {
        docs: {
            description: {
                story: '配置載入失敗，顯示錯誤訊息和重試按鈕。直接設定 store 狀態包含 error 訊息。'
            }
        }
    },
    decorators: [
        withConfigStoreState({
            config: null,
            isLoading: false,
            error: 'Failed to load config: Network error'
        })
    ]
};

// Story with custom loading component
export const CustomLoading: Story = {
    args: {
        children: <ConfiguredContent />,
        loadingComponent: (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                fontFamily: 'sans-serif',
                background: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
                color: '#333'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        fontSize: '60px',
                        marginBottom: '20px',
                        animation: 'bounce 1s infinite'
                    }}>⚙️</div>
                    <h2>自訂載入畫面</h2>
                    <p>正在準備您的應用程式...</p>
                    <style>{`
                        @keyframes bounce {
                            0%, 100% { transform: translateY(0); }
                            50% { transform: translateY(-20px); }
                        }
                    `}</style>
                </div>
            </div>
        )
    },
    parameters: {
        docs: {
            description: {
                story: '使用自訂的載入組件，可以完全自訂載入畫面的外觀。'
            }
        }
    },
    decorators: [
        withConfigStoreState({
            config: null,
            isLoading: true,
            error: null
        })
    ]
};

// Story with custom error component
export const CustomError: Story = {
    args: {
        children: <ConfiguredContent />,
        errorComponent: (error: string, retry: () => void) => (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                fontFamily: 'sans-serif',
                background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                color: '#333',
                padding: '20px'
            }}>
                <div style={{
                    textAlign: 'center',
                    maxWidth: '600px',
                    background: 'white',
                    padding: '40px',
                    borderRadius: '16px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
                }}>
                    <div style={{ fontSize: '80px', marginBottom: '20px' }}>🔥</div>
                    <h2 style={{ color: '#fa709a' }}>自訂錯誤畫面</h2>
                    <p style={{
                        background: '#f5f5f5',
                        padding: '15px',
                        borderRadius: '8px',
                        marginTop: '20px',
                        fontFamily: 'monospace',
                        fontSize: '14px',
                        color: '#d32f2f'
                    }}>
                        {error}
                    </p>
                    <button
                        onClick={retry}
                        style={{
                            marginTop: '30px',
                            padding: '15px 30px',
                            fontSize: '16px',
                            background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '25px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            boxShadow: '0 4px 15px rgba(250, 112, 154, 0.4)',
                            transition: 'transform 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        🔄 重新載入配置
                    </button>
                </div>
            </div>
        )
    },
    parameters: {
        docs: {
            description: {
                story: '使用自訂的錯誤組件，可以完全自訂錯誤畫面的外觀和行為。'
            }
        }
    },
    decorators: [
        withConfigStoreState({
            config: null,
            isLoading: false,
            error: 'Custom error: Unable to fetch configuration from server'
        })
    ]
};

// Interactive story - test retry button
export const RetryInteraction: Story = {
    args: {
        children: <ConfiguredContent />
    },
    parameters: {
        docs: {
            description: {
                story: '互動式測試：點擊重試按鈕會觸發 loadConfig 函數。'
            }
        }
    },
    decorators: [
        withConfigStoreState({
            config: null,
            isLoading: false,
            error: 'Network timeout - please retry'
        })
    ],
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        // Check that we're in error state
        const errorText = await canvas.findByText(/Network timeout/i);
        await expect(errorText).toBeInTheDocument();

        // Find and click retry button
        const retryButton = await canvas.findByText(/重試 Retry/i);
        await expect(retryButton).toBeInTheDocument();

        await userEvent.click(retryButton);

        console.log('Retry button clicked - loadConfig will be called');
    }
};

// Story with production-like config
export const ProductionConfig: Story = {
    args: {
        children: <ConfiguredContent />
    },
    parameters: {
        docs: {
            description: {
                story: '模擬生產環境的配置，展示完整的配置資料結構。'
            }
        }
    },
    decorators: [
        withConfigStoreState({
            config: {
                ...mockConfig,
                app: {
                    ...mockConfig.app,
                    env: 'production',
                    version: '2.5.1',
                },
                api: {
                    ...mockConfig.api,
                    baseUrl: 'https://api.production.example.com',
                    timeoutMs: 30000,
                },
                features: {
                    enableNewDashboard: true,
                    enableExperimentalChat: true,
                    useWebWorker: true,
                    enableTelemetry: true,
                },
                logging: {
                    level: 'error',
                    remote: {
                        enabled: true,
                        endpoint: 'https://log.production.example.com/collect',
                    },
                },
            },
            isLoading: false,
            error: null
        })
    ]
};
