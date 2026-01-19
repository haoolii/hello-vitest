import { create } from 'zustand'

interface PermissionsState {
    canEdit: boolean
    canDelete: boolean
    canView: boolean
    canShare: boolean
    setPermissions: (permissions: Partial<Omit<PermissionsState, 'setPermissions'>>) => void
}

export const usePermissions = create<PermissionsState>((set) => ({
    canEdit: false,
    canDelete: false,
    canView: true,
    canShare: false,
    setPermissions: (permissions) => {
        set(permissions)
    },
}))
