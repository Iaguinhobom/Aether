import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createAdminClient, createClient, type InsForgeClient } from '@insforge/sdk';
import type { UserSchema } from '@insforge/shared-schemas';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function getInsForgePublicConfig() {
  const baseUrl = (
    process.env.INSFORGE_BASE_URL ||
    process.env.VITE_INSFORGE_URL ||
    ''
  ).trim();
  const anonKey = (
    process.env.INSFORGE_ANON_KEY ||
    process.env.VITE_INSFORGE_ANON_KEY ||
    ''
  ).trim();
  return {
    baseUrl,
    anonKey,
    configured: Boolean(baseUrl && anonKey),
  };
}

function getInsForgeAdminClient(): InsForgeClient | null {
  const { baseUrl } = getInsForgePublicConfig();
  const apiKey = (process.env.INSFORGE_API_KEY || '').trim();
  if (!baseUrl || !apiKey) {
    return null;
  }
  return createAdminClient({ baseUrl, apiKey });
}

function isGeminiConfigured(): boolean {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

interface AuthenticatedRequest extends Request {
  authUser?: UserSchema;
  insforgeClient?: InsForgeClient;
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const { baseUrl, anonKey, configured } = getInsForgePublicConfig();
  if (!configured) {
    res.status(503).json({
      error: 'INSFORGE_NOT_CONFIGURED',
      message: 'InsForge environment variables are not configured on the server.',
    });
    return;
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Missing bearer authentication token.',
    });
    return;
  }

  const accessToken = authHeader.slice('Bearer '.length).trim();
  if (!accessToken) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Empty bearer authentication token.',
    });
    return;
  }

  try {
    const client = createClient({ baseUrl, anonKey, accessToken });
    const { data, error } = await client.auth.getCurrentUser();
    if (error || !data?.user) {
      res.status(401).json({
        error: 'INVALID_SESSION',
        message: 'Session token could not be verified.',
      });
      return;
    }
    req.authUser = data.user;
    req.insforgeClient = client;
    next();
  } catch {
    res.status(401).json({
      error: 'AUTH_VERIFICATION_FAILED',
      message: 'Unable to verify authentication session.',
    });
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // Public runtime configuration (never exposes private server secrets)
  app.get('/api/config', (_req, res) => {
    const pub = getInsForgePublicConfig();
    res.json({
      insforgeUrl: pub.baseUrl || null,
      insforgeAnonKey: pub.anonKey || null,
      insforgeConfigured: pub.configured,
      insforgeAdminConfigured: Boolean(getInsForgeAdminClient()),
      geminiConfigured: isGeminiConfigured(),
    });
  });

  // Health & readiness endpoint
  app.get('/api/health', (_req, res) => {
    const pub = getInsForgePublicConfig();
    res.json({
      ok: true,
      service: 'aether-backend',
      insforgeConfigured: pub.configured,
      insforgeAdminConfigured: Boolean(getInsForgeAdminClient()),
      geminiConfigured: isGeminiConfigured(),
    });
  });

  // Verified user session & profile lookup
  app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.authUser!;
      const client = req.insforgeClient!;
      const { data: profile, error } = await client.database
        .from('profiles')
        .select('id, display_name, role, preferences, created_at, updated_at')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        res.status(502).json({
          error: 'PROFILE_FETCH_FAILED',
          message: 'Verified user session, but failed to query profile record.',
        });
        return;
      }

      res.json({
        user: {
          id: user.id,
          email: user.email,
          emailVerified: user.emailVerified,
          profile: user.profile ?? null,
        },
        workspaceProfile: profile ?? null,
      });
    } catch {
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Unexpected error retrieving authenticated user.',
      });
    }
  });

  // Reject unknown API endpoints cleanly
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: 'NOT_FOUND',
      message: 'API route not found.',
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AETHER server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AETHER server:', err);
  process.exit(1);
});
