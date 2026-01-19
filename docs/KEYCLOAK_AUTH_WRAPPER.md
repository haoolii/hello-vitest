# Keycloak AuthWrapper 使用指南

## 安裝 Keycloak

```bash
npm install keycloak-js
```

## 基本使用

```tsx
import { KeycloakAuthWrapper } from './components/KeycloakAuthWrapper'

function App() {
  return (
    <KeycloakAuthWrapper
      keycloakConfig={{
        url: 'https://your-keycloak-server.com',
        realm: 'your-realm',
        clientId: 'your-client-id',
      }}
    >
      <YourApp />
    </KeycloakAuthWrapper>
  )
}
```

## 進階使用

### 1. 自訂載入畫面

```tsx
<KeycloakAuthWrapper
  keycloakConfig={config}
  loadingComponent={<div>載入中...</div>}
>
  <YourApp />
</KeycloakAuthWrapper>
```

### 2. 自訂錯誤畫面

```tsx
<KeycloakAuthWrapper
  keycloakConfig={config}
  errorComponent={(error, retry) => (
    <div>
      <p>錯誤: {error}</p>
      <button onClick={retry}>重試</button>
    </div>
  )}
>
  <YourApp />
</KeycloakAuthWrapper>
```

### 3. 認證成功回調

```tsx
<KeycloakAuthWrapper
  keycloakConfig={config}
  onAuthSuccess={(keycloak) => {
    console.log('Token:', keycloak.token)
    console.log('User:', keycloak.tokenParsed)
  }}
>
  <YourApp />
</KeycloakAuthWrapper>
```

### 4. 錯誤處理回調

```tsx
<KeycloakAuthWrapper
  keycloakConfig={config}
  onAuthError={(error) => {
    console.error('Auth error:', error)
    // 發送錯誤到監控系統
  }}
>
  <YourApp />
</KeycloakAuthWrapper>
```

## 完整範例

```tsx
import { KeycloakAuthWrapper } from './components/KeycloakAuthWrapper'
import { ConfigWrapper } from './components/ConfigWrapper'
import { PermissionWrapper } from './components/PermissionWrapper'

function App() {
  return (
    <ConfigWrapper>
      <KeycloakAuthWrapper
        keycloakConfig={{
          url: 'https://keycloak.example.com',
          realm: 'my-realm',
          clientId: 'my-app',
        }}
        onAuthSuccess={(keycloak) => {
          // 儲存 token 或使用者資訊
          localStorage.setItem('token', keycloak.token || '')
        }}
        onAuthError={(error) => {
          console.error('Keycloak error:', error)
        }}
      >
        <PermissionWrapper requiredPermissions={{ canView: true }}>
          <Dashboard />
        </PermissionWrapper>
      </KeycloakAuthWrapper>
    </ConfigWrapper>
  )
}
```

## 測試

測試時需要 mock Keycloak：

```tsx
import { vi } from 'vitest'

vi.mock('keycloak-js', () => ({
  default: vi.fn().mockImplementation(() => ({
    init: vi.fn().mockResolvedValue(true),
    login: vi.fn(),
    logout: vi.fn(),
    updateToken: vi.fn(),
  })),
}))
```

## 功能特性

✅ 自動初始化 Keycloak  
✅ 處理 SSO (Single Sign-On)  
✅ 自動 Token 更新  
✅ 載入狀態管理  
✅ 錯誤處理與重試  
✅ 完全可自訂的 UI  
✅ TypeScript 支援  
✅ 完整的測試覆蓋

## Silent Check SSO

需要在 `public` 資料夾建立 `silent-check-sso.html`：

```html
<!DOCTYPE html>
<html>
<body>
  <script>
    parent.postMessage(location.href, location.origin)
  </script>
</body>
</html>
```
