import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function Quiz() {
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/quiz/questions').then(res => {
      setQuestions(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const selectOption = (key) => {
    setAnswers(prev => ({ ...prev, [questions[current].id]: key }))
  }

  const handleNext = () => { if (current < questions.length - 1) setCurrent(c => c + 1) }
  const handlePrev = () => { if (current > 0) setCurrent(c => c - 1) }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      if (!window.confirm(`You have ${questions.length - Object.keys(answers).length} unanswered question(s). Submit anyway?`)) return
    }
    setSubmitting(true)
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({
          questionId: Number(questionId), selectedAnswer
        }))
      }
      const res = await api.post('/quiz/submit', payload)
      navigate('/result', { state: res.data })
    } catch (err) {
      alert('Submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="page"><div className="container"><div className="spinner" /></div></div>
  )

  if (!questions.length) return (
    <div className="page"><div className="container">
      <div className="card text-center mt-4">
        <h2>No questions available</h2>
        <p className="text-muted mt-2">Please check back later or contact your administrator.</p>
      </div>
    </div></div>
  )

  const q = questions[current]
  const progress = ((current + 1) / questions.length) * 100
  const options = [
    { key: 'A', text: q.optionA },
    { key: 'B', text: q.optionB },
    { key: 'C', text: q.optionC },
    { key: 'D', text: q.optionD },
  ]

  return (
    <div className="page">
      <div className="container">
        <div style={{ maxWidth: 700, margin: '0 auto' }}>

          {/* Header */}
          <div className="flex justify-between items-center mb-3">
            <h2 style={{ fontSize: 16, color: 'var(--muted)' }}>
              Question {current + 1} of {questions.length}
            </h2>
            <span style={{ fontSize: 14, color: 'var(--muted)' }}>
              {Object.keys(answers).length} answered
            </span>
          </div>

          {/* Progress */}
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>

          {/* Question card */}
          <div className="card mb-3">
            {q.category && (
              <span className="badge badge-admin mb-2" style={{ marginBottom: 12, display: 'inline-block' }}>
                {q.category}
              </span>
            )}
            <p style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.5, marginBottom: 24 }}>
              {q.questionText}
            </p>

            {options.map(opt => (
              <button
                key={opt.key}
                className={`option-btn ${answers[q.id] === opt.key ? 'selected' : ''}`}
                onClick={() => selectOption(opt.key)}
              >
                <span className="option-key">{opt.key}</span>
                {opt.text}
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between gap-2">
            <button className="btn btn-secondary" onClick={handlePrev} disabled={current === 0}>
              ← Previous
            </button>

            <div style={{ display: 'flex', gap: 8 }}>
              {/* Question dots */}
              {questions.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  style={{
                    width: 10, height: 10, borderRadius: '50%', border: 'none', cursor: 'pointer',
                    background: i === current ? 'var(--accent)' : answers[questions[i].id] ? 'var(--success)' : 'var(--border)'
                  }}
                />
              ))}
            </div>

            {current < questions.length - 1 ? (
              <button className="btn btn-secondary" onClick={handleNext}>
                Next →
              </button>
            ) : (
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Quiz'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
