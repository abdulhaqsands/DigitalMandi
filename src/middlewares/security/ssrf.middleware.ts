import { Request, Response, NextFunction } from 'express';

const blockPrivateIPs = true;
const blockLocalhost = false;

const PRIVATE_PREFIXES = ['10.', '172.16.', '172.17.', '172.18.', '172.19.', '172.20.', '172.21.', '172.22.', '172.23.', '172.24.', '172.25.', '172.26.', '172.27.', '172.28.', '172.29.', '172.30.', '172.31.', '192.168.', '169.254.', '127.', '0.0.0.0', 'localhost', '::1'];

function isPrivateOrLocal(url: string): boolean {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('0.0.0.0')) return blockLocalhost;
    if (PRIVATE_PREFIXES.some((p) => hostname === p || hostname.startsWith(p))) return blockPrivateIPs;
    return false;
  } catch {
    return true;
  }
}

/**
 * SSRF: Reject requests that trigger server-side fetches to internal/private URLs.
 * Apply to routes that accept a URL and fetch it (e.g. webhook tester, preview).
 */
export function ssrfGuardMiddleware(req: Request, res: Response, next: NextFunction): void {
  const url = (req.body?.url ?? req.query?.url ?? req.body?.target ?? req.query?.target) as string | undefined;
  if (!url || typeof url !== 'string') return next();

  if (isPrivateOrLocal(url)) {
    res.status(400).json({ success: false, message: 'Invalid URL' });
    return;
  }
  next();
}
