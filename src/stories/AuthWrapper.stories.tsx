import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Decorator } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { AuthWrapper } from '../components/AuthWrapper';
import { useAuth } from '../hooks';
import type { ComponentType } from 'react';
import { useEffect } from 'react';

// Create a decorator that sets up the auth store state before rendering
const withAuthStoreState = (storeState: Partial<ReturnType<typeof useAuth>>): Decorator => {
    return (Story: ComponentType) => {
        // Component that sets up store state before rendering the story
        const StoryWithState = () => {
            useEffect(() => {
                // Directly set the store state using Zustand's setState
                // Also override login/logout to prevent side effects
                useAuth.setState({
                    ...storeState,
                    // Override login with a mock function
                    login: async (email: string, password: string) => {
                        console.log('Mock login called with:', email, password);
                        // Optionally update state to show logged in
                        useAuth.setState({
                            isAuthenticated: true,
                            user: { id: '1', name: 'Mock User', email }
                        });
                    },
                    // Override logout with a mock function
                    logout: () => {
                        console.log('Mock logout called');
                        useAuth.setState({
                            isAuthenticated: false,
                            user: null
                        });
                    }
                });
            }, []);

            return <Story />;
        };

        return <StoryWithState />;
    };
};

// Mock content component to show when authenticated
const AuthenticatedContent = () => (
    <div style={{
        padding: '40px',
        fontFamily: 'sans-serif',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        minHeight: '100vh',
        color: 'white'
    }}>
        <h1>🎉 歡迎回來!</h1>
        <p>您已成功登入，這是受保護的內容。</p>
        <div style={{
            marginTop: '20px',
            padding: '20px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '8px'
        }}>
            <h3>受保護的資訊</h3>
            <p>這個內容只有登入用戶才能看到。</p>
        </div>
    </div>
);

const meta = {
    title: 'Components/AuthWrapper',
    component: AuthWrapper,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'AuthWrapper 是一個用於保護需要身份驗證內容的包裝組件。它會檢查用戶的登入狀態，並根據狀態顯示不同的內容。使用 Zustand setState 來設定 mock 狀態。'
            }
        }
    },
    tags: ['autodocs'],
    argTypes: {
        children: {
            description: '當用戶已登入時要顯示的內容',
            control: false
        },
        loadingComponent: {
            description: '載入狀態時要顯示的自訂組件（可選）',
            control: false
        },
        unauthenticatedComponent: {
            description: '用戶未登入時要顯示的自訂組件（可選）',
            control: false
        },
        onLoginRequired: {
            description: '當需要登入時觸發的回調函數（可選）',
            action: 'login required'
        }
    }
} satisfies Meta<typeof AuthWrapper>;

export default meta;
type Story = StoryObj<typeof meta>;

// Default story - shows unauthenticated state with default UI
export const Unauthenticated: Story = {
    args: {
        children: <AuthenticatedContent />
    },
    parameters: {
        docs: {
            description: {
                story: '預設的未登入狀態，顯示內建的登入提示畫面。直接設定 store 狀態為 isAuthenticated: false。'
            }
        }
    },
    decorators: [
        withAuthStoreState({
            isAuthenticated: false,
            user: null
        })
    ]
};

// Story showing authenticated state
export const Authenticated: Story = {
    args: {
        children: <AuthenticatedContent />
    },
    parameters: {
        docs: {
            description: {
                story: '已登入狀態，顯示受保護的內容。直接設定 store 狀態為已驗證的用戶。'
            }
        }
    },
    decorators: [
        withAuthStoreState({
            isAuthenticated: true,
            user: { id: '1', name: 'John Doe', email: 'user@example.com' }
        })
    ]
};

// Story with custom unauthenticated component
export const CustomUnauthenticated: Story = {
    args: {
        children: <AuthenticatedContent />,
        unauthenticatedComponent: (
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
                <div style={{ fontSize: '80px', marginBottom: '20px' }}>🚫</div>
                <h2>自訂登入畫面</h2>
                <p style={{ marginBottom: '20px' }}>這是一個自訂的未登入組件</p>
                <button
                    onClick={() => console.log('Custom login clicked')}
                    style={{
                        padding: '12px 24px',
                        fontSize: '16px',
                        background: 'white',
                        color: '#f5576c',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        transition: 'transform 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    自訂登入按鈕
                </button>
            </div>
        )
    },
    parameters: {
        docs: {
            description: {
                story: '使用自訂的未登入組件，可以完全自訂登入畫面的外觀和行為。'
            }
        }
    },
    decorators: [
        withAuthStoreState({
            isAuthenticated: false,
            user: null
        })
    ]
};

// Story with onLoginRequired callback
export const WithLoginCallback: Story = {
    args: {
        children: <AuthenticatedContent />,
        onLoginRequired: () => {
            console.log('Login required callback triggered!');
        }
    },
    parameters: {
        docs: {
            description: {
                story: '當用戶未登入時，會觸發 onLoginRequired 回調函數，可用於導航到登入頁面或顯示提示。'
            }
        }
    },
    decorators: [
        withAuthStoreState({
            isAuthenticated: false,
            user: null
        })
    ]
};

// Interactive story - test login flow
export const LoginFlow: Story = {
    args: {
        children: <AuthenticatedContent />
    },
    parameters: {
        docs: {
            description: {
                story: '互動式測試：點擊登入按鈕會觸發 login 函數。'
            }
        }
    },
    decorators: [
        withAuthStoreState({
            isAuthenticated: false,
            user: null
        })
    ],
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        // Check that we're in unauthenticated state
        const loginButton = await canvas.findByText(/登入 Login/i);
        await expect(loginButton).toBeInTheDocument();

        // Click login button
        await userEvent.click(loginButton);

        // Note: The actual login will be called from the component
        console.log('Login button clicked - login function will be called');
    }
};

// Story showing multiple children
export const WithComplexChildren: Story = {
    args: {
        children: (
            <div style={{
                padding: '40px',
                fontFamily: 'sans-serif',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                minHeight: '100vh',
                color: 'white'
            }}>
                <header style={{
                    marginBottom: '30px',
                    paddingBottom: '20px',
                    borderBottom: '2px solid rgba(255, 255, 255, 0.3)'
                }}>
                    <h1>Dashboard</h1>
                    <p>歡迎使用受保護的儀表板</p>
                </header>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '20px',
                    marginBottom: '30px'
                }}>
                    <div style={{
                        padding: '20px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px'
                    }}>
                        <h3>📊 統計數據</h3>
                        <p style={{ fontSize: '32px', fontWeight: 'bold' }}>1,234</p>
                    </div>

                    <div style={{
                        padding: '20px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px'
                    }}>
                        <h3>👥 用戶數</h3>
                        <p style={{ fontSize: '32px', fontWeight: 'bold' }}>567</p>
                    </div>

                    <div style={{
                        padding: '20px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px'
                    }}>
                        <h3>💰 收益</h3>
                        <p style={{ fontSize: '32px', fontWeight: 'bold' }}>$8,910</p>
                    </div>
                </div>

                <div style={{
                    padding: '20px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px'
                }}>
                    <h3>最近活動</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        <li style={{ padding: '10px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            ✅ 用戶 John 完成了任務
                        </li>
                        <li style={{ padding: '10px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            📝 新增了 3 個項目
                        </li>
                        <li style={{ padding: '10px 0' }}>
                            🔔 系統更新完成
                        </li>
                    </ul>
                </div>
            </div>
        )
    },
    parameters: {
        docs: {
            description: {
                story: '展示 AuthWrapper 可以包裝複雜的子組件，例如完整的儀表板頁面。'
            }
        }
    },
    decorators: [
        withAuthStoreState({
            isAuthenticated: true,
            user: { id: '1', name: 'Dashboard User', email: 'dashboard@example.com' }
        })
    ]
};
