# AI module: scam analysis with Google Gemini

## Why AI
Scam messages change often and mix Bangla, English and Banglish. Fixed keyword rules miss new wording.

## Workflow
User input -> React frontend -> POST /api/analyze (JWT) -> Express backend -> ai/geminiService.js -> Gemini -> validation -> frontend shows risk score and red flags -> result saved with POST /api/scans

## Prompts
System prompt: see `SYSTEM_PROMPT` in `geminiService.js`.
User prompt: the message to check, for example
`Apni bKash lottery te 50,000 taka jitsechen! PIN o OTP share korun.`
Expected output: `{"score": 95, "flags": [{"en": "Asks for PIN and OTP", "bn": "পিন ও ওটিপি চায়"}]}`

## Response handling
10 second timeout, rate limit, API and network errors, empty or invalid JSON. Output is checked, cleaned and de-duplicated. The frontend falls back to simple rules when AI fails.

Test: `node ai/test.js`

## Limitations and future work
One feature (message analysis); the AI can be wrong; free tier limits. Future: AI scam trainer chat, screenshot OCR.
