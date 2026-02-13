import helmet from 'helmet';
import { env } from '../../config';

/**
 * Helmet: Secure headers - XSS, clickjacking, MIME sniffing, etc.
 */
export const helmetMiddleware = helmet({
  contentSecurityPolicy: env.HELMET_CONTENT_SECURITY_POLICY
    ? {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
          frameAncestors: [env.X_FRAME_OPTIONS === 'DENY' ? "'none'" : "'self'"],
          formAction: ["'self'"],
          baseUri: ["'self'"],
        },
      }
    : false,
  hsts: env.HELMET_HSTS_ENABLED
    ? { maxAge: 31536000, includeSubDomains: true, preload: true }
    : false,
  xFrameOptions: { action: env.X_FRAME_OPTIONS.toLowerCase() as 'deny' | 'sameorigin' },
  xContentTypeOptions: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});
