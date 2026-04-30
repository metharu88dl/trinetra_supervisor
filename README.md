# Trinethra Supervisor Feedback Analyzer

Trinethra is an AI-assisted analysis tool designed for DeepThought's psychology interns to process supervisor transcripts. It transforms long, unstructured conversations into actionable performance drafts, focusing on the critical distinction between Task Execution (Layer 1) and Systems Building (Layer 2).

## Tech Stack
- **Frontend**: Vanilla HTML5, CSS3 (Premium styles), and JavaScript.
- **Backend**: Node.js with Express.
- **AI**: Ollama (Running locally) via the HTTP API.

## Architecture Overview
The app uses a client-server architecture. The frontend provides a clean interface for pasting transcripts and viewing structured results. The Node.js backend acts as a bridge to the local Ollama instance, performing advanced prompt engineering and robust JSON parsing to ensure reliability.

## Setup Instructions

### 1. Prerequisite: Install Ollama
Download and install Ollama from [ollama.com](https://ollama.com).

### 2. Pull the Model
Open your terminal and run:
```bash
ollama pull llama3.2
```
(You can also use `mistral` or `phi3` by updating the model name in `server.js`).

### 3. Install Dependencies
In the project directory, run:
```bash
npm install
```

### 4. Start the Application
```bash
npm start
```
The application will be available at `http://localhost:3000`.

## Design Challenges Tackled

### Challenge 2: Structured Output Reliability
LLMs often add conversational filler or markdown formatting around JSON responses. Our backend implements a **Robust JSON Extraction** strategy using Regex patterns to find the JSON block within the LLM's response, ensuring the frontend always receives valid data even if the model is "chatty."

### Challenge 5: Gap Detection
Identifying what ISN'T in a transcript is harder than extracting what IS. Our prompt engineering specifically instructs the LLM to evaluate the transcript against four core Assessment Dimensions (Execution, Systems Building, KPI Impact, Change Management). If evidence for a dimension is missing, the model is forced to generate a "Gap" entry and a targeted follow-up question.

## How to Test
1. Start the app.
2. Click one of the sample buttons (Karthik, Meena, or Anil) to load a provided transcript.
3. Click "Run Analysis" and wait for the AI to process the draft.
4. Review the scores and evidence. Notice how the AI handles the "biases" mentioned in the context (e.g., recognizing Meena's systems building despite the supervisor's criticism).
