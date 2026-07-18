import Groq from 'groq-sdk'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: 'Missing GROQ_API_KEY in the deployment settings.' })

  const { question, priorities } = req.body || {}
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
    return res.status(200).json(JSON.parse(completion.choices[0]?.message?.content || '{}'))
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Groq could not create advice. Check the deployment key and try again.' })
  }
}
