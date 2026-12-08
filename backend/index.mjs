import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { validateAnalyzeRequest } from './validateAnalysis.mjs';
import { runGeminiCourseAnalysis } from './geminiAnalysis.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST = path.resolve(__dirname, '../frontend/dist');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb', strict: false }));

app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return next(err);
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    configured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
    ),
  });
});

app.post('/api/analyze', async (req, res) => {
  const validation = validateAnalyzeRequest(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const result = await runGeminiCourseAnalysis(req.body);
    return res.json(result);
  } catch (err) {
    const statusCode = err?.statusCode || 502;
    const message =
      err instanceof Error
        ? err.message
        : 'Failed to complete AI course feedback analysis.';
    console.error('[POST /api/analyze] Error:', message);
    return res.status(statusCode).json({ error: message });
  }
});

if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`CoursePulse app (frontend + API) running on http://localhost:${PORT}`);
});
