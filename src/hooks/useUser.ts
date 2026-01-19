import { create } from 'zustand'

interface UserProfile {
    avatar: string
    bio: string
    location: string
}

interface UserState {
    profile: UserProfile | null
    isLoading: boolean
    fetchProfile: (userId: string) => Promise<void>
    updateProfile: (profile: Partial<UserProfile>) => void
}

export const useUser = create<UserState>((set) => ({
    profile: null,
    isLoading: false,
    fetchProfile: async (userId: string) => {
        set({ isLoading: true })
        // 模擬 API 呼叫
        await new Promise((resolve) => setTimeout(resolve, 200))
        set({
            profile: {
                avatar: `https://avatar.example.com/${userId}`,
                bio: 'Software Developer',
                location: 'Taipei, Taiwan',
            },
            isLoading: false,
        })
    },
    updateProfile: (newProfile) => {
        set((state) => ({
            profile: state.profile ? { ...state.profile, ...newProfile } : null,
        }))
    },
}))
