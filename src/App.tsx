import { ConfigWrapper, AuthWrapper, PermissionWrapper, Dashboard } from './components'
import './App.css'

function App() {
  return (
    <ConfigWrapper>
      <AuthWrapper>
        <PermissionWrapper
          requiredPermissions={{ canView: true }}
          requireAll={false}
        >
          <Dashboard />
        </PermissionWrapper>
      </AuthWrapper>
    </ConfigWrapper>
  )
}

export default App
