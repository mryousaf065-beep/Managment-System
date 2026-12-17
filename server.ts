import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase client config to obtain projectId for verifyIdToken (no IAM needed)
const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
let firebaseProjectId = '';
if (fs.existsSync(firebaseConfigPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));
    if (typeof raw.projectId === 'string' && raw.projectId !== 'remixed-project-id') {
      firebaseProjectId = raw.projectId;
    }
  } catch (err) {
    console.error('Failed to read firebase-applet-config.json:', err);
  }
}

const adminApp = getApps().length
  ? getApp()
  : initializeApp(firebaseProjectId ? { projectId: firebaseProjectId } : undefined);
const adminAuth = getAuth(adminApp);

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface AuthenticatedRequest extends Request {
  authUser?: DecodedIdToken;
}

// Simple per-user sliding window rate limiter for sensitive AI endpoints
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

function aiRateLimiter(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const uid = req.authUser?.uid || req.ip || 'anonymous';
  const now = Date.now();
  const timestamps = (rateLimitMap.get(uid) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({ error: 'Too many AI assistant requests. Please wait a minute and try again.' });
    return;
  }
  timestamps.push(now);
  rateLimitMap.set(uid, timestamps);
  next();
}

async function authenticateFirebaseToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization token.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Empty authorization token.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (decoded.firebase?.sign_in_provider === 'anonymous') {
      res.status(403).json({ error: 'Anonymous sessions are not permitted.' });
      return;
    }
    req.authUser = decoded;
    next();
  } catch (err) {
    console.error('Firebase ID token verification failed:', err);
    res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'KUST University Complaint Management System API',
      aiConfigured: Boolean(ai),
      firebaseProjectConfigured: Boolean(firebaseProjectId),
    });
  });

  // AI Complaint Assistant: analyze draft complaint, suggest category/department, improve clarity, check duplicates
  app.post(
    '/api/ai/analyze-complaint',
    authenticateFirebaseToken,
    aiRateLimiter,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!ai) {
        res.status(503).json({
          error: 'Gemini AI assistant is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const body = req.body as {
        title?: unknown;
        description?: unknown;
        categories?: Array<{ id: string; name: string; description?: string }>;
        departments?: Array<{ id: string; name: string; code?: string }>;
        recentComplaints?: Array<{ trackingId: string; title: string; status: string }>;
      };

      const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '';
      const description = typeof body.description === 'string' ? body.description.trim().slice(0, 5000) : '';
      const categories = Array.isArray(body.categories) ? body.categories.slice(0, 40) : [];
      const departments = Array.isArray(body.departments) ? body.departments.slice(0, 40) : [];
      const recentComplaints = Array.isArray(body.recentComplaints) ? body.recentComplaints.slice(0, 25) : [];

      if (title.length < 3 && description.length < 10) {
        res.status(400).json({ error: 'Please enter a brief title or description before requesting AI assistance.' });
        return;
      }

      try {
        const prompt = `Analyze this student complaint draft for KUST University.
Title: ${title || '(none provided yet)'}
Description: ${description || '(none provided yet)'}

Available Categories:
${categories.map((c) => `- id: "${c.id}", name: "${c.name}"${c.description ? `, desc: "${c.description}"` : ''}`).join('\n')}

Available Departments:
${departments.map((d) => `- id: "${d.id}", name: "${d.name}"${d.code ? ` (${d.code})` : ''}`).join('\n')}

Student's Existing Recent Complaints (for duplicate detection only):
${recentComplaints.length ? recentComplaints.map((r) => `- ${r.trackingId}: "${r.title}" [${r.status}]`).join('\n') : 'None'}

Provide helpful, respectful suggestions. Never auto-reject a complaint. Only match IDs from the lists provided above.`;

        const interaction = await ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: prompt,
          system_instruction:
            'You are the KUST University Complaint Assistant. Help students classify, clarify, and summarize university complaints accurately. You are strictly advisory and never reject or adjudicate complaints. Always select category and department IDs strictly from the supplied lists.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                suggestedCategoryId: { type: 'string' },
                suggestedCategoryName: { type: 'string' },
                suggestedDepartmentId: { type: 'string' },
                suggestedDepartmentName: { type: 'string' },
                suggestedPriority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
                improvedDescription: { type: 'string' },
                summary: { type: 'string' },
                clarityFeedback: { type: 'string' },
                potentialDuplicates: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      trackingId: { type: 'string' },
                      title: { type: 'string' },
                      reason: { type: 'string' },
                    },
                    required: ['trackingId', 'title', 'reason'],
                  },
                },
              },
              required: [
                'suggestedCategoryId',
                'suggestedCategoryName',
                'suggestedDepartmentId',
                'suggestedDepartmentName',
                'suggestedPriority',
                'improvedDescription',
                'summary',
                'clarityFeedback',
                'potentialDuplicates',
              ],
            },
          },
        });

        const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
        res.json(parsed);
      } catch (err: unknown) {
        console.error('Gemini analyze-complaint error:', err);
        const msg = err instanceof Error ? err.message : 'AI analysis failed';
        res.status(500).json({ error: `Unable to complete AI analysis: ${msg}` });
      }
    }
  );

  // AI Complaint Assistant: summarize long complaint & timeline for Admin or Student review
  app.post(
    '/api/ai/summarize-complaint',
    authenticateFirebaseToken,
    aiRateLimiter,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!ai) {
        res.status(503).json({
          error: 'Gemini AI assistant is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const body = req.body as {
        title?: unknown;
        description?: unknown;
        categoryName?: unknown;
        departmentName?: unknown;
        updates?: Array<{ newStatus: string; remarks: string }>;
      };

      const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '';
      const description = typeof body.description === 'string' ? body.description.trim().slice(0, 5000) : '';
      const categoryName = typeof body.categoryName === 'string' ? body.categoryName.slice(0, 120) : '';
      const departmentName = typeof body.departmentName === 'string' ? body.departmentName.slice(0, 120) : '';
      const updates = Array.isArray(body.updates) ? body.updates.slice(0, 20) : [];

      if (!description) {
        res.status(400).json({ error: 'Complaint description is required for summarization.' });
        return;
      }

      try {
        const prompt = `Summarize this KUST University complaint for administrative review.
Title: ${title}
Category: ${categoryName}
Department: ${departmentName}
Description: ${description}
Recent Public Updates:
${updates.length ? updates.map((u) => `- [${u.newStatus}] ${u.remarks}`).join('\n') : 'No updates yet.'}`;

        const interaction = await ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: prompt,
          system_instruction:
            'You are an executive academic case analyst for KUST University. Produce an objective, concise summary and recommended administrative triage steps. Never recommend automatic rejection without human investigation.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                executiveSummary: { type: 'string' },
                keyPoints: { type: 'array', items: { type: 'string' } },
                recommendedAction: { type: 'string' },
              },
              required: ['executiveSummary', 'keyPoints', 'recommendedAction'],
            },
          },
        });

        const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
        res.json(parsed);
      } catch (err: unknown) {
        console.error('Gemini summarize-complaint error:', err);
        const msg = err instanceof Error ? err.message : 'AI summarization failed';
        res.status(500).json({ error: `Unable to summarize complaint: ${msg}` });
      }
    }
  );

  // Vite middleware in development, static dist serving in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`KUST University Complaint Management System running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
