import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const active = (path) => location.pathname === path ? 'nav-link active' : 'nav-link'

  if (!user) return null

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">⚡ QuizApp</Link>
        <div className="navbar-links">
          {isAdmin() ? (
            <>
              <Link to="/admin" className={active('/admin')}>Dashboard</Link>
              <Link to="/admin/questions" className={active('/admin/questions')}>Questions</Link>
              <Link to="/admin/results" className={active('/admin/results')}>All Results</Link>
            </>
          ) : (
            <>
              <Link to="/quiz" className={active('/quiz')}>Take Quiz</Link>
              <Link to="/my-results" className={active('/my-results')}>My Results</Link>
            </>
          )}
          <span style={{ color: 'var(--muted)', fontSize: 13, padding: '0 4px' }}>
            {user.username}
            <span className={`badge ${isAdmin() ? 'badge-admin' : 'badge-user'} ml-1`}
              style={{ marginLeft: 6 }}>
              {isAdmin() ? 'admin' : 'user'}
            </span>
          </span>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  )
}
