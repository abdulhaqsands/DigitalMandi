# Security Mitigations

| Threat | Mitigation |
|--------|------------|
| **SQL Injection** | Prisma parameterized queries; raw queries only via `Prisma.sql\`... ${var}\`` |
| **XSS / HTML Injection** | `xss-clean`, `validator.escape`, `sanitizeInput` middleware |
| **CSRF** | `csurf` middleware (use `X-CSRF-Token` header or `_csrf` in body) |
| **IDOR / Broken Access Control** | `requireRole`, `assertOwner`; validate resource ownership in services |
| **Sensitive Data Exposure** | `noSensitiveErrorMiddleware`; no stack in production; env validation |
| **XXE** | No XML body parser; if added later, use safe parser and disable external entities |
| **Broken Authentication** | bcrypt, secure session cookies, `session.regenerate()` on login |
| **CORS** | `corsMiddleware` with whitelist from env |
| **Clickjacking** | Helmet `X-Frame-Options`, CSP `frame-ancestors` |
| **SSRF** | `ssrfGuardMiddleware` on routes that fetch URLs; block private/internal IPs |
| **RCE** | No `eval()`/user input in `require()`/`child_process`; validate all input |
| **LFI/RFI** | No user input in file paths for `fs`/`require` |
| **Brute Force** | `apiRateLimiter`, `authRateLimiter` on login/register |
| **Open Redirect** | `safeRedirectMiddleware`; whitelist allowed redirect hosts |
| **Session Fixation** | `session.regenerate()` after successful login |
