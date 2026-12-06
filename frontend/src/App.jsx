import { useCallback, useState } from 'react'
import { tokenStorage } from './api/client'
import { useTheme } from './hooks/useTheme'
import Dashboard from './pages/Dashboard'
import LoginPage from './pages/LoginPage'

export default function App() {
  const [theme, setTheme] = useTheme()
  const [token, setToken] = useState(() => tokenStorage.get())

  const handleLogin = useCallback((newToken) => {
    tokenStorage.set(newToken)
    setToken(newToken)
  }, [])

  const handleSignOut = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
  }, [])

  if (!token) return <LoginPage theme={theme} setTheme={setTheme} onLogin={handleLogin} />
  return <Dashboard theme={theme} setTheme={setTheme} onSignOut={handleSignOut} />
}
