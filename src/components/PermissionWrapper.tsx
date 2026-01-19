import { type ReactNode } from 'react'
import { usePermissions } from '../hooks'

interface PermissionWrapperProps {
    children: ReactNode
    requiredPermissions?: {
        canEdit?: boolean
        canDelete?: boolean
        canView?: boolean
        canShare?: boolean
    }
    requireAll?: boolean // true: 需要所有權限, false: 只需要其中一個權限
    fallbackComponent?: ReactNode
}

export function PermissionWrapper({
    children,
    requiredPermissions = {},
    requireAll = false,
    fallbackComponent
}: PermissionWrapperProps) {
    const permissions = usePermissions()

    // 檢查權限
    const checkPermissions = () => {
        const checks = Object.entries(requiredPermissions).map(([key, required]) => {
            if (!required) return true // 如果不需要這個權限，視為通過
            return permissions[key as keyof typeof permissions] === true
        })

        if (checks.length === 0) return true

        if (requireAll) {
            // 需要所有權限
            return checks.every(check => check === true)
        } else {

            // 只需要其中一個權限
            return checks.some(check => check === true)
        }
    }

    const hasPermission = checkPermissions()

    // Show fallback if no permission
    if (!hasPermission) {
        return (
            <>
                {fallbackComponent || (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100vh',
                        fontFamily: 'sans-serif',
                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                        color: 'white',
                        padding: '20px',
                        textAlign: 'center'
                    }}>
                        <div style={{
                            fontSize: '60px',
                            marginBottom: '20px'
                        }}>🚫</div>
                        <h2>權限不足</h2>
                        <p>您沒有足夠的權限訪問此內容</p>
                        <div style={{
                            marginTop: '20px',
                            padding: '15px',
                            background: 'rgba(255, 255, 255, 0.2)',
                            borderRadius: '8px',
                            maxWidth: '400px'
                        }}>
                            <p style={{ fontSize: '14px', margin: 0 }}>
                                需要的權限：
                            </p>
                            <ul style={{
                                listStyle: 'none',
                                padding: '10px 0 0 0',
                                margin: 0,
                                fontSize: '14px'
                            }}>
                                {requiredPermissions.canView && <li>✓ 檢視權限</li>}
                                {requiredPermissions.canEdit && <li>✓ 編輯權限</li>}
                                {requiredPermissions.canDelete && <li>✓ 刪除權限</li>}
                                {requiredPermissions.canShare && <li>✓ 分享權限</li>}
                            </ul>
                        </div>
                    </div>
                )}
            </>
        )
    }

    // Has permission, render children
    return <>{children}</>
}
