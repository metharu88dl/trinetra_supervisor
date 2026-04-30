const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Load rubric data for prompt context
const rubricData = JSON.parse(fs.readFileSync(path.join(__dirname, 'rubric.json'), 'utf8'));

app.post('/api/analyze', async (req, res) => {
  const { transcript } = req.body;

  if (!transcript) {
    return res.status(400).json({ error: 'Transcript is required' });
  }

  const prompt = `
You are an expert Psychology Intern at DeepThought. Your task is to analyze a supervisor transcript of a Fellow's performance.
The Fellow mandate is focused on "Systems Building" (Layer 2) rather than just "Task Execution" (Layer 1).

### Core Concepts to Understand:
1. **Layer 1 (Execution)**: Tasks like attending meetings, handling calls, following up. Necessary but not the main goal.
2. **Layer 2 (Systems Building)**: Creating SOPs, trackers, dashboards, or workflows that survive the Fellow's departure. This IS the job.
3. **The Critical Boundary (6 vs 7)**: 
   - Score 6: Reliable executor of tasks assigned by others.
   - Score 7: Problem identifier who notices issues and takes initiative to expand scope.

### Biases to watch out for:
- **Helpfulness Bias**: Supervisor praises the Fellow for absorbing their personal workload (usually a 5-6).
- **Presence Bias**: Supervisor praises the Fellow for being on the floor (Layer 1) while devaluing desk-based systems building (Layer 2).

### Evaluation Rubric:
${JSON.stringify(rubricData.rubric, null, 2)}

### Assessment Dimensions:
- Driving Execution: Getting things done, follow-up, initiation.
- Systems Building: Creating tools/processes that persist.
- KPI Impact: Connecting work to business outcomes (Lead Gen, Conversion, NPS, PAT, TAT, Quality).
- Change Management: Getting team adoption, handling resistance.

### Analysis Task:
Analyze the following transcript and provide a structured JSON response.

Transcript:
"""
${transcript}
"""

### Output Format (Strictly JSON):
{
  "score": {
    "value": number (1-10),
    "label": "string",
    "band": "string",
    "justification": "one paragraph citing specific evidence from the transcript",
    "confidence": "high|medium|low"
  },
  "evidence": [
    {
      "quote": "exact quote",
      "signal": "positive|negative|neutral",
      "dimension": "execution|systems_building|kpi_impact|change_management",
      "interpretation": "why this quote matters"
    }
  ],
  "kpiMapping": [
    {
      "kpi": "Quality|TAT|NPS|etc",
      "evidence": "summary of evidence",
      "systemOrPersonal": "system|personal"
    }
  ],
  "gaps": [
    {
      "dimension": "execution|systems_building|kpi_impact|change_management",
      "detail": "what was missing from the transcript"
    }
  ],
  "followUpQuestions": [
    {
      "question": "specific question for next call",
      "targetGap": "dimension name",
      "lookingFor": "what information this question will reveal"
    }
  ]
}

Return ONLY the JSON object. Do not include any conversational filler.
`;

  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2', // User recommended llama3.2 or mistral
        prompt: prompt,
        stream: false
      })
    });

    const data = await response.json();
    const rawOutput = data.response;

    // Robust JSON extraction (tackles Design Challenge 2)
    let jsonStr = rawOutput;
    const jsonMatch = rawOutput.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonStr = jsonMatch[0];
    }

    try {
      const parsedAnalysis = JSON.parse(jsonStr);
      res.json(parsedAnalysis);
    } catch (parseError) {
      console.error('Failed to parse JSON from LLM:', rawOutput);
      res.status(500).json({ 
        error: 'The AI returned a messy response. Please try again.',
        raw: rawOutput 
      });
    }

  } catch (error) {
    console.error('Ollama Error:', error);
    res.status(500).json({ error: 'Failed to communicate with Ollama. Make sure it is running locally on port 11434.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
