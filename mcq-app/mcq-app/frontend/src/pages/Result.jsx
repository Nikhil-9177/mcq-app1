import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import api from '../api/axios'

const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY

async function fetchAIExplanation(answer) {
  const prompt = `
A student just attempted this multiple choice question:

Question: ${answer.questionText}

Options:
A) ${answer.optionA}
B) ${answer.optionB}
C) ${answer.optionC}
D) ${answer.optionD}

Correct Answer: ${answer.correctAnswer}) ${answer['option' + answer.correctAnswer]}
Student's Answer: ${answer.selectedAnswer}) ${answer['option' + answer.selectedAnswer]}

Please explain:
1. Why "${answer.correctAnswer}) ${answer['option' + answer.correctAnswer]}" is the correct answer
2. Why the other options are wrong (briefly)
3. A simple tip to remember this concept

Keep the explanation clear, friendly and easy to understand for a student.
`

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_KEY}`
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
      temperature: 0.7
    })
  })

  if (!response.ok) {
    const err = await response.json()
    throw new Error(err.error?.message || 'Groq API error')
  }

  const data = await response.json()
  return data.choices[0].message.content
}

function QuestionCard({ answer, index, preloadedExplanation }) {
  const [aiText, setAiText] = useState(preloadedExplanation || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [shown, setShown] = useState(!!preloadedExplanation)

  useEffect(() => {
    if (preloadedExplanation) {
      setAiText(preloadedExplanation)
      setShown(true)
    }
  }, [preloadedExplanation])

  const handleExplain = async () => {
    if (shown) { setShown(false); return }
    if (aiText) { setShown(true); return }
    setLoading(true)
    setError('')
    try {
      const text = await fetchAIExplanation(answer)
      setAiText(text)
      setShown(true)
    } catch (e) {
      setError(e.message || 'Failed to get explanation.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card mb-2">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
        <span style={{ fontSize:13, color:'var(--muted)' }}>Question {index + 1}</span>
        <span style={{ fontSize:13, fontWeight:700, color: answer.isCorrect ? 'var(--success)' : 'var(--danger)' }}>
          {answer.isCorrect ? '✓ Correct' : '✗ Wrong'}
        </span>
      </div>

      <p style={{ fontWeight:600, marginBottom:14 }}>{answer.questionText}</p>

      {['A','B','C','D'].map(key => {
        const text = answer['option' + key]
        const isSelected = answer.selectedAnswer === key
        const isCorrect = answer.correctAnswer === key
        let cls = 'option-btn'
        if (isCorrect) cls += ' correct'
        else if (isSelected && !isCorrect) cls += ' wrong'
        return (
          <div key={key} className={cls} style={{ cursor:'default' }}>
            <span className="option-key">{key}</span>
            {text}
            {isSelected && !isCorrect && <span style={{ marginLeft:'auto', fontSize:12, color:'var(--danger)' }}>← Your answer</span>}
            {isCorrect && <span style={{ marginLeft:'auto', fontSize:12, color:'var(--success)' }}>✓ Correct</span>}
          </div>
        )
      })}

      <div style={{ marginTop:14 }}>
        <button onClick={handleExplain} disabled={loading} style={{
          display:'inline-flex', alignItems:'center', gap:8,
          padding:'8px 16px', borderRadius:8, border:'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          background: shown ? 'rgba(108,99,255,0.2)' : 'rgba(108,99,255,0.1)',
          color:'var(--accent)', fontSize:13, fontWeight:600,
          transition:'all 0.2s', opacity: loading ? 0.7 : 1
        }}>
          {loading ? (
            <>
              <span style={{ width:14, height:14, border:'2px solid var(--accent)', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} />
              AI is thinking…
            </>
          ) : shown ? '▲ Hide AI Explanation' : '✦ Explain this answer'}
        </button>
      </div>

      {error && <div className="alert alert-error mt-2" style={{ fontSize:13 }}>{error}</div>}

      {shown && aiText && (
        <div style={{
          marginTop:14, padding:'16px 18px',
          background:'rgba(108,99,255,0.06)',
          border:'1px solid rgba(108,99,255,0.25)',
          borderRadius:10, fontSize:14, lineHeight:1.8,
          whiteSpace:'pre-wrap', color:'var(--text)'
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10, fontSize:13, fontWeight:700, color:'var(--accent)' }}>
            <span>✦</span> AI Explanation
          </div>
          {aiText}
        </div>
      )}
    </div>
  )
}

export default function Result() {
  const location = useLocation()
  const navigate = useNavigate()
  const summary = location.state
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(false)
  const [allExplanations, setAllExplanations] = useState({})
  const [loadingAll, setLoadingAll] = useState(false)

  useEffect(() => {
    if (summary?.attemptId) {
      setLoading(true)
      api.get('/results/' + summary.attemptId).then(r => setDetail(r.data)).finally(() => setLoading(false))
    }
  }, [summary])

  if (!summary) { navigate('/quiz'); return null }

  const scoreColor = summary.score >= 80 ? 'var(--success)' : summary.score >= 50 ? 'var(--warning)' : 'var(--danger)'

  const handleExplainAllWrong = async () => {
    if (!detail?.answers) return
    const wrong = detail.answers.filter(a => !a.isCorrect)
    if (!wrong.length) return
    setLoadingAll(true)
    const results = {}
    for (const a of wrong) {
      try { results[a.questionId] = await fetchAIExplanation(a) }
      catch { results[a.questionId] = 'Could not load explanation.' }
    }
    setAllExplanations(results)
    setLoadingAll(false)
  }

  return (
    <div className="page">
      <div className="container">
        <div style={{ maxWidth:700, margin:'0 auto' }}>

          <div className="card text-center mb-3">
            <div className="score-circle" style={{ borderColor: scoreColor }}>
              <span className="score-num" style={{ color: scoreColor }}>{summary.score}%</span>
              <span className="score-label">Score</span>
            </div>
            <h1 style={{ fontSize:24, marginBottom:8 }}>
              {summary.score >= 80 ? '🎉 Excellent!' : summary.score >= 50 ? '👍 Good effort!' : '📚 Keep practicing!'}
            </h1>
            <p className="text-muted">
              You got <strong style={{ color:'var(--text)' }}>{summary.correct}</strong> out of{' '}
              <strong style={{ color:'var(--text)' }}>{summary.total}</strong> correct
            </p>

            <div style={{ display:'flex', gap:10, justifyContent:'center', marginTop:20, flexWrap:'wrap' }}>
              <button className="btn btn-secondary" onClick={() => navigate('/quiz')}>Try Again</button>
              <Link to="/my-results" className="btn btn-secondary">View History</Link>
              {summary.correct < summary.total && (
                <button className="btn btn-primary" onClick={handleExplainAllWrong} disabled={loadingAll}
                  style={{ background:'linear-gradient(135deg, #6c63ff, #a78bfa)' }}>
                  {loadingAll ? (
                    <>
                      <span style={{ width:14, height:14, border:'2px solid #fff', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} />
                      Loading explanations…
                    </>
                  ) : '✦ Explain all wrong answers'}
                </button>
              )}
            </div>
          </div>

          {loading && <div className="spinner" />}

          {detail?.answers && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                <h2 style={{ fontSize:18 }}>Answer Review</h2>
                <span style={{ fontSize:13, color:'var(--muted)' }}>
                  Click <strong style={{ color:'var(--accent)' }}>✦ Explain</strong> for AI help
                </span>
              </div>
              {detail.answers.map((answer, i) => (
                <QuestionCard
                  key={answer.questionId}
                  answer={answer}
                  index={i}
                  preloadedExplanation={allExplanations[answer.questionId] || null}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}