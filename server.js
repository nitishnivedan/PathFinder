import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import Groq from 'groq-sdk'

const app = express()
app.use(cors())
app.use(express.json())

app.post('/api/advice', async (req, res) => {
  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: 'Missing GROQ_API_KEY. Add it to the .env file.' })
  }

  const { question, priorities } = req.body
  if (!question?.trim()) return res.status(400).json({ error: 'Please enter a question.' })

  const prompt = `You are PathPilot, an encouraging career guide for students. Give advice for this question: "${question}".
The student's priorities are: ${priorities?.join(', ') || 'not specified'}.
Return ONLY valid JSON with this exact structure:
{
  "recommendation": "short direct recommendation",
  "confidence": 0-100,
  "summary": "two short sentences",
  "experts": [
    {"role":"Career Coach","emoji":"🎯","advice":"one or two concise sentences"},
    {"role":"Skills Expert","emoji":"🧠","advice":"one or two concise sentences"},
    {"role":"Opportunity Analyst","emoji":"📈","advice":"one or two concise sentences"}
  ],
  "steps": ["actionable step 1", "actionable step 2", "actionable step 3"]
}`

  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
    const completion = await groq.chat.completions.create({
      model: 'openai/gpt-oss-20b',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      reasoning_effort: 'low',
      temperature: 0.5,
    })
    res.json(JSON.parse(completion.choices[0]?.message?.content || '{}'))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Groq could not create advice. Check your API key and try again.' })
  }
})

app.listen(3001, () => console.log('PathPilot API ready at http://localhost:3001'))
