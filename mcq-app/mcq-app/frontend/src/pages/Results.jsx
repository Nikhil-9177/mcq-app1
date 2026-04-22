import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

function ScoreBadge({ score }) {
  const color = score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)'
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '52px',
      height: '52px',
      borderRadius: '50%',
      border: `2.5px solid ${color}`,
      fontSize: '0.9rem',
      fontWeight: 700,
      color,
      background: `${color}18`,
    }}>{score}%</span>
  )
}

export default function Results() {
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/results/my')
      .then(r => setAttempts(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  )

  return (
    <div className="page">
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>My Results</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: '0.3rem' }}>
              {attempts.length} attempt{attempts.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link to="/quiz" className="btn btn-primary">Take New Quiz</Link>
        </div>

        {attempts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>No attempts yet. Take your first quiz!</p>
            <Link to="/quiz" className="btn btn-primary">Start Quiz</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {attempts.map((a, i) => (
              <div key={a.attemptId} className="card fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', animationDelay: `${i * 0.05}s` }}>
                <ScoreBadge score={a.score} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>Attempt #{a.attemptId}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                    {a.correct}/{a.total} correct · {new Date(a.attemptedAt).toLocaleString()}
                  </div>
                </div>
                <Link to={`/results/${a.attemptId}`} className="btn btn-secondary btn-sm">
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
