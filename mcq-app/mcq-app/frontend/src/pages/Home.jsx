import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user, isAdmin } = useAuth()

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
        <div className="fade-in" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>⚡</div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', letterSpacing: '-0.03em' }}>
            Hello, {user?.username}!
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.1rem', marginBottom: '2.5rem', lineHeight: 1.7 }}>
            Ready to challenge yourself? Take a quiz, track your scores, and improve over time.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/quiz" className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1rem' }}>
              Start Quiz
            </Link>
            <Link to="/my-results" className="btn btn-secondary" style={{ padding: '0.75rem 2rem', fontSize: '1rem' }}>
              View My Results
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
