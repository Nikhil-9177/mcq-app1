import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'

export default function AdminResults() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/admin/results').then(r => {
      setResults(r.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const filtered = results.filter(r =>
    r.username.toLowerCase().includes(search.toLowerCase()) ||
    r.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page">
      <div className="container">
        <div className="flex justify-between items-center mb-3">
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>All Results</h1>
          <span style={{ color: 'var(--muted)', fontSize: 14 }}>{results.length} total attempts</span>
        </div>

        <div className="form-group">
          <input className="form-input" placeholder="Search by username or email…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Score</th>
                  <th>Correct</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)' }}>No results found</td></tr>
                ) : filtered.map(r => {
                  const color = r.score >= 80 ? 'var(--success)' : r.score >= 50 ? 'var(--warning)' : 'var(--danger)'
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.username}</td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{r.email}</td>
                      <td><span style={{ fontWeight: 700, color }}>{r.score}%</span></td>
                      <td>{r.correct}</td>
                      <td>{r.total}</td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>
                        {new Date(r.attemptedAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button className="btn btn-secondary btn-sm"
                          onClick={() => navigate('/result-detail/' + r.id)}>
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
