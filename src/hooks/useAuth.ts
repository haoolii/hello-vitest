import { create } from 'zustand'

interface AuthState {
    isAuthenticated: boolean
    user: { id: string; name: string; email: string } | null
    login: (email: string, password: string) => Promise<void>
    logout: () => void
}

export const useAuth = create<AuthState>((set) => ({
    isAuthenticated: false,
    user: null,
    login: async (email: string, password: string) => {
        // 模擬 API 呼叫
        if (email && password) {
            set({
                isAuthenticated: true,
                user: { id: '1', name: 'John Doe', email },
            })
        }
        await new Promise((resolve) => setTimeout(resolve, 100))
    },
    logout: () => {
        set({ isAuthenticated: false, user: null })
    },
}))
