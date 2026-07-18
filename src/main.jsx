import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const priorities = ['Get a job fast', 'Build websites', 'Learn AI later', 'Higher salary']

function App() {
  const [question, setQuestion] = useState('Should I learn React or Python first?')
  const [selected, setSelected] = useState(['Get a job fast', 'Build websites'])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const toggle = (item) => setSelected((items) => items.includes(item) ? items.filter((x) => x !== item) : [...items, item])

  async function getAdvice() {
    setLoading(true); setError(''); setResult(null)
    try {
      const apiUrl = import.meta.env.DEV ? 'http://localhost:3001/api/advice' : '/api/advice'
      const response = await fetch(apiUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, priorities: selected }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setResult(data)
    } catch (err) { setError(err.message || 'Something went wrong.') }
    finally { setLoading(false) }
  }

  return <main>
    <nav><div className="brand"><span>✦</span> PathPilot</div><p>AI career guide for students</p></nav>
    <section className="hero">
      <p className="tag">MAKE YOUR NEXT MOVE CLEARER</p>
      <h1>Choose your path<br /><em>with confidence.</em></h1>
      <p className="intro">Get advice from an AI panel built around what matters most to you.</p>
    </section>
    <section className="question-card">
      <label htmlFor="question">What are you deciding?</label>
      <textarea id="question" value={question} onChange={(e) => setQuestion(e.target.value)} />
      <p className="small-label">YOUR PRIORITIES</p>
      <div className="chips">{priorities.map((item) => <button className={selected.includes(item) ? 'chip chosen' : 'chip'} onClick={() => toggle(item)} key={item}>{selected.includes(item) ? '✓ ' : ''}{item}</button>)}</div>
      <button className="ask" onClick={getAdvice} disabled={loading || !question.trim()}>{loading ? 'AI panel is thinking…' : 'Ask the AI panel →'}</button>
      {error && <p className="error">{error}</p>}
    </section>
    {loading && <section className="panel loading"><div>🎯</div><div>🧠</div><div>📈</div><p>Your AI experts are reviewing your options…</p></section>}
    {result && <section className="result">
      <div className="verdict"><div><p className="small-label">PATHPILOT'S VERDICT</p><h2>{result.recommendation}</h2><p>{result.summary}</p></div><div className="score"><strong>{result.confidence}%</strong><span>confidence</span></div></div>
      <div className="experts">{result.experts?.map((expert) => <article key={expert.role}><span>{expert.emoji}</span><h3>{expert.role}</h3><p>{expert.advice}</p></article>)}</div>
      <div className="plan"><p className="small-label">YOUR NEXT THREE STEPS</p><ol>{result.steps?.map((step) => <li key={step}>{step}</li>)}</ol></div>
    </section>}
    <footer>Powered by Groq · Built for better student decisions</footer>
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
