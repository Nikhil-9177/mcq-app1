import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function MyResults() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/results/my').then(r => {
      setResults(r.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="page"><div className="container"><div className="spinner" /></div></div>

  return (
    <div className="page">
      <div className="container">
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>My Results</h1>

        {results.length === 0 ? (
          <div className="card text-center">
            <p className="text-muted">You haven't attempted any quizzes yet.</p>
            <button className="btn btn-primary mt-3" onClick={() => navigate('/quiz')}>
              Take a Quiz
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Score</th>
                  <th>Correct</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => {
                  const color = r.score >= 80 ? 'var(--success)' : r.score >= 50 ? 'var(--warning)' : 'var(--danger)'
                  return (
                    <tr key={r.id}>
                      <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                      <td>
                        <span style={{ fontWeight: 700, color }}>{r.score}%</span>
                      </td>
                      <td>{r.correct}</td>
                      <td>{r.total}</td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>
                        {new Date(r.attemptedAt).toLocaleString()}
                      </td>
                      <td>
                        <button className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/result-detail/${r.id}`)}>
                          View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
