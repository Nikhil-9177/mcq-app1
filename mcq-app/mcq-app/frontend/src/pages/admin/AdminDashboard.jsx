import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, questions: 0, attempts: 0, avgScore: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/admin/users'),
      api.get('/admin/questions'),
      api.get('/admin/results')
    ]).then(([users, questions, results]) => {
      const attempts = results.data
      const avg = attempts.length
        ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
        : 0
      setStats({ users: users.data.length, questions: questions.data.length, attempts: attempts.length, avgScore: avg })
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Total Users', value: stats.users, color: '#6c63ff', icon: '👥' },
    { label: 'Questions', value: stats.questions, color: '#22c55e', icon: '📝', link: '/admin/questions' },
    { label: 'Quiz Attempts', value: stats.attempts, color: '#f59e0b', icon: '✏️', link: '/admin/results' },
    { label: 'Avg Score', value: stats.avgScore + '%', color: '#ff6b6b', icon: '📊', link: '/admin/results' },
  ]

  return (
    <div className="page">
      <div className="container">
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Admin Dashboard</h1>
        <p className="text-muted mb-3">Overview of quiz activity</p>
        {loading ? <div className="spinner" /> : (
          <div className="grid-2">
            {cards.map(card => (
              <div key={card.label} className="card" style={{ borderLeft: '3px solid ' + card.color }}>
                <div className="flex justify-between items-center">
                  <div>
                    <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 6 }}>{card.label}</p>
                    <p style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-display)', color: card.color }}>
                      {card.value}
                    </p>
                  </div>
                  <span style={{ fontSize: 32 }}>{card.icon}</span>
                </div>
                {card.link && (
                  <Link to={card.link} style={{ fontSize: 13, color: card.color, marginTop: 12, display: 'block' }}>View →</Link>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2 mt-4">
          <Link to="/admin/questions" className="btn btn-primary">Manage Questions</Link>
          <Link to="/admin/results" className="btn btn-secondary">View All Results</Link>
        </div>
      </div>
    </div>
  )
}
