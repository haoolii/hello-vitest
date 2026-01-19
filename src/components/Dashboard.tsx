import { useAuth, useUser, usePermissions } from '../hooks'

export function Dashboard() {
    const { isAuthenticated, user, logout } = useAuth()
    const { profile, isLoading, fetchProfile } = useUser()
    const { canEdit, canDelete, canView } = usePermissions()

    // 載入使用者資料
    const handleLoadProfile = () => {
        if (user) {
            fetchProfile(user.id)
        }
    }

    if (!isAuthenticated) {
        return (
            <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
                <h2>請先登入</h2>
                <p>您需要登入才能查看儀表板</p>
            </div>
        )
    }

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                borderBottom: '2px solid #eee',
                paddingBottom: '10px'
            }}>
                <h1>儀表板 Dashboard</h1>
                <button
                    onClick={logout}
                    style={{
                        padding: '8px 16px',
                        background: '#f44336',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    登出
                </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <h3>👤 使用者資訊</h3>
                <p><strong>名稱:</strong> {user?.name}</p>
                <p><strong>Email:</strong> {user?.email}</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <h3>📋 個人檔案</h3>
                {isLoading ? (
                    <p>載入中...</p>
                ) : profile ? (
                    <div>
                        <p><strong>頭像:</strong> {profile.avatar}</p>
                        <p><strong>簡介:</strong> {profile.bio}</p>
                        <p><strong>位置:</strong> {profile.location}</p>
                    </div>
                ) : (
                    <div>
                        <p>尚未載入個人檔案</p>
                        <button
                            onClick={handleLoadProfile}
                            style={{
                                padding: '8px 16px',
                                background: '#2196F3',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        >
                            載入個人檔案
                        </button>
                    </div>
                )}
            </div>

            <div style={{ marginBottom: '20px' }}>
                <h3>🔐 權限</h3>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{
                        padding: '4px 12px',
                        background: canView ? '#4CAF50' : '#ccc',
                        color: 'white',
                        borderRadius: '12px',
                        fontSize: '14px'
                    }}>
                        {canView ? '✓' : '✗'} 檢視
                    </span>
                    <span style={{
                        padding: '4px 12px',
                        background: canEdit ? '#4CAF50' : '#ccc',
                        color: 'white',
                        borderRadius: '12px',
                        fontSize: '14px'
                    }}>
                        {canEdit ? '✓' : '✗'} 編輯
                    </span>
                    <span style={{
                        padding: '4px 12px',
                        background: canDelete ? '#4CAF50' : '#ccc',
                        color: 'white',
                        borderRadius: '12px',
                        fontSize: '14px'
                    }}>
                        {canDelete ? '✓' : '✗'} 刪除
                    </span>
                </div>
            </div>

            {canEdit && (
                <div style={{
                    padding: '15px',
                    background: '#fff3cd',
                    borderRadius: '4px',
                    border: '1px solid #ffc107'
                }}>
                    <p>✏️ 您有編輯權限！可以修改內容。</p>
                </div>
            )}

            {canDelete && (
                <div style={{
                    padding: '15px',
                    background: '#f8d7da',
                    borderRadius: '4px',
                    border: '1px solid #f44336',
                    marginTop: '10px'
                }}>
                    <p>🗑️ 您有刪除權限！請謹慎使用。</p>
                </div>
            )}
        </div>
    )
}
