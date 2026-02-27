import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getMe, logout as apiLogout } from './api'
import Login from './pages/Login'
import Kiosk from './pages/Kiosk'
import QueueDisplay from './pages/QueueDisplay'
import StaffPanel from './pages/StaffPanel'
import AdminPanel from './pages/AdminPanel'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      getMe().then(data => {
        if (data.user_id) setUser(data)
        else localStorage.removeItem('token')
        setLoading(false)
      }).catch(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token)
    setUser(userData)
    if (userData.role === 'admin') navigate('/admin')
    else navigate('/staff')
  }

  const handleLogout = async () => {
    await apiLogout()
    localStorage.removeItem('token')
    setUser(null)
    navigate('/login')
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <Link to="/">Lyceum of Alabang - Queue System</Link>
        </div>
        <div className="nav-links">
          <Link to="/">Kiosk</Link>
          <Link to="/display">Display Board</Link>
          {!user && <Link to="/login">Staff Login</Link>}
          {user && user.role === 'staff' && <Link to="/staff">My Panel</Link>}
          {user && user.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user && (
            <button className="btn-logout" onClick={handleLogout}>
              Logout ({user.full_name})
            </button>
          )}
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Kiosk />} />
          <Route path="/display" element={<QueueDisplay />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/staff" element={
            user && user.role === 'staff'
              ? <StaffPanel user={user} />
              : <Login onLogin={handleLogin} />
          } />
          <Route path="/admin" element={
            user && user.role === 'admin'
              ? <AdminPanel user={user} />
              : <Login onLogin={handleLogin} />
          } />
        </Routes>
      </main>
    </div>
  )
}

export default App
