import { useState, useEffect } from 'react'
import api from '../../api/axios'

const EMPTY = { questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', category: ''}

export default function AdminQuestions() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => api.get('/admin/questions').then(r => { setQuestions(r.data); setLoading(false) })
  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(EMPTY); setEditId(null); setShowForm(true); setMsg('') }
  const openEdit = (q) => {
    setForm({ questionText: q.questionText, optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD, correctAnswer: q.correctAnswer, category: q.category || ''})
    setEditId(q.id); setShowForm(true); setMsg('')
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return
    await api.delete('/admin/questions/' + id)
    setQuestions(prev => prev.filter(q => q.id !== id))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editId) {
        const res = await api.put('/admin/questions/' + editId, form)
        setQuestions(prev => prev.map(q => q.id === editId ? res.data : q))
        setMsg('Question updated!')
      } else {
        const res = await api.post('/admin/questions', form)
        setQuestions(prev => [res.data, ...prev])
        setMsg('Question added!')
      }
      setShowForm(false)
    } catch {
      setMsg('Error saving question.')
    } finally {
      setSaving(false)
    }
  }

  const f = (field) => ({
    value: form[field],
    onChange: e => setForm(prev => ({ ...prev, [field]: e.target.value }))
  })

  return (
    <div className="page">
      <div className="container">
        <div className="flex justify-between items-center mb-3">
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Questions</h1>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Question</button>
        </div>

        {msg && <div className="alert alert-success mb-3">{msg}</div>}

        {/* Add / Edit Form */}
        {showForm && (
          <div className="card mb-3" style={{ borderColor: 'var(--accent)' }}>
            <h2 className="card-title">{editId ? 'Edit Question' : 'New Question'}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Question Text</label>
                <textarea className="form-input" rows={3} required {...f('questionText')} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Option A</label>
                  <input className="form-input" required {...f('optionA')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Option B</label>
                  <input className="form-input" required {...f('optionB')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Option C</label>
                  <input className="form-input" required {...f('optionC')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Option D</label>
                  <input className="form-input" required {...f('optionD')} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Correct Answer</label>
                  <select className="form-input" {...f('correctAnswer')}>
                    {['A','B','C','D'].map(k => <option key={k}>{k}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-input" placeholder="e.g. Science, Math…" {...f('category')} />
                </div>
              </div>
              <div className="flex gap-2">
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : editId ? 'Update' : 'Add Question'}
                </button>
                <button className="btn btn-secondary" type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Question List */}
        {loading ? <div className="spinner" /> : (
          questions.length === 0 ? (
            <div className="card text-center">
              <p className="text-muted">No questions yet. Add your first question!</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Question</th>
                    <th>Category</th>
                    <th>Correct</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q, i) => (
                    <tr key={q.id}>
                      <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                      <td style={{ maxWidth: 340 }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {q.questionText}
                        </span>
                      </td>
                      <td>
                        {q.category && <span className="badge badge-admin">{q.category}</span>}
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--success)' }}>{q.correctAnswer}</span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(q)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  )
}
