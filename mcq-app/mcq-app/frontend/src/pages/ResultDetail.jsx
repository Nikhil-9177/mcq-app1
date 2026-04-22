import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function ResultDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/results/${id}`).then(r => {
      setDetail(r.data)
      setLoading(false)
    }).catch(() => { navigate(-1) })
  }, [id])

  if (loading) return <div className="page"><div className="container"><div className="spinner" /></div></div>
  if (!detail) return null

  const scoreColor = detail.score >= 80 ? 'var(--success)' : detail.score >= 50 ? 'var(--warning)' : 'var(--danger)'

  return (
    <div className="page">
      <div className="container">
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <button className="btn btn-secondary btn-sm mb-3" onClick={() => navigate(-1)}>← Back</button>

          <div className="card text-center mb-3">
            <div className="score-circle" style={{ borderColor: scoreColor }}>
              <span className="score-num" style={{ color: scoreColor }}>{detail.score}%</span>
              <span className="score-label">Score</span>
            </div>
            <p className="text-muted">
              {detail.correct} / {detail.total} correct &nbsp;·&nbsp;
              {new Date(detail.attemptedAt).toLocaleString()}
            </p>
          </div>

          <h2 style={{ marginBottom: 16, fontSize: 18 }}>Answer Review</h2>
          {detail.answers?.map((a, i) => {
            const isAttempted = a.selectedAnswer !== null
            const statusColor = !isAttempted ? 'var(--warning)' : a.isCorrect ? 'var(--success)' : 'var(--danger)'
            const statusText = !isAttempted ? '⊘ Not Attempted' : a.isCorrect ? '✓ Correct' : '✗ Wrong'
            
            return (
              <div key={a.questionId} className="card mb-2">
                <div className="flex justify-between items-center mb-2">
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>Q{i + 1}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: statusColor }}>
                    {statusText}
                  </span>
                </div>
                <p style={{ fontWeight: 600, marginBottom: 12 }}>{a.questionText}</p>
                {['A','B','C','D'].map(key => {
                  const text = a[`option${key}`]
                  const isSelected = a.selectedAnswer === key
                  const isCorrect = a.correctAnswer === key
                  let cls = 'option-btn'
                  
                  if (isCorrect) {
                    cls += ' correct'
                  } else if (isSelected && !isCorrect) {
                    cls += ' wrong'
                  }
                  
                  return (
                    <div key={key} className={cls} style={{ cursor: 'default' }}>
                      <span className="option-key">{key}</span>
                      {text}
                      <div style={{ marginLeft: 'auto', fontSize: 12, display: 'flex', gap: 8 }}>
                        {isSelected && !isCorrect && <span style={{ color: 'var(--danger)' }}>← Your answer</span>}
                        {!isAttempted && isCorrect && <span style={{ color: 'var(--success)' }}>✓ Correct answer</span>}
                        {isAttempted && isCorrect && <span style={{ color: 'var(--success)' }}>✓ Correct</span>}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
