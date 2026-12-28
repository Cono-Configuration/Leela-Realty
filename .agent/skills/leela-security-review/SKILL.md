---
name: leela-security-review
description: Security review of the Leela Realty website (Next.js, MySQL, admin panel, image uploads, email enquiries). Use before deployment or client handover.
---

# Leela Realty Security Review

## Rules
- Review and report only. Do not change code until I approve.
- Read `AGENTS.md` first.
- Test only on a local copy with a test database. Never test against the live site.
- Never print real passwords, secrets or customer details.
- Cite file and line for every finding. Mark each as **Confirmed** (reproduced) or **From code**.
- Finding nothing is a valid result. Do not invent or inflate findings.

## Stack
Next.js App Router, React, TypeScript, MySQL (`mysql2`), Sharp, Nodemailer, one admin user with a signed cookie. Hosting: Hostinger Node.js.

## Checks

### 1. Secrets and private links
- Current files and Git history: passwords, `SESSION_SECRET`, SMTP and database credentials, committed `.env` files.
- Google Drive links. They were removed from the code but remain in older commits.
- No secret may be in a `NEXT_PUBLIC_` variable or a client component.
- Placeholders in `.env.example` are fine.

### 2. Login and sessions (`src/lib/auth.ts`, `src/app/api/admin/`)
- Every admin route calls `requireAdminSession()`, including upload and delete.
- Can a faked `x-forwarded-for` header bypass the login limit?
- Does a copied token still work after logout or a password change?
- Are cookies `httpOnly`, `secure` and `sameSite` in production?
- The default demo password is rejected and `ALLOW_DEMO_LOGIN` is false.

### 3. Customer enquiries (`src/app/api/enquiries/`, `src/lib/enquiries.ts`, `src/lib/email.ts`)
- Only the admin can read, change or delete enquiries.
- Can the honeypot, timing check or rate limit be bypassed to flood the database or inbox?
- What does the public response expose?
- Can input inject email headers?
- Are names or phone numbers written to logs?

### 4. Database (`src/lib/db.ts`, `src/lib/projects.ts`, `db/schema.sql`)
- All queries are parameterised.
- One connection pool is reused in production.
- Input lengths match column limits, including the slug.

### 5. Uploads (`src/lib/uploads.ts`, `src/app/api/uploads/`)
- File type, size, pixel limit and file count.
- Path traversal on read and delete.
- `UPLOAD_DIR` is outside the app folder.

### 6. Output and browser safety
- `dangerouslySetInnerHTML`, unsafe links, and image URLs saved by the admin.
- Cross-site requests on state-changing routes.
- Security headers in `next.config.ts`: HSTS, `nosniff`, frame blocking, referrer policy, CSP.
- Host header use in `src/lib/siteUrl.ts`, sitemap and robots.

### 7. Production and dependencies
- Run `npm audit`, `npm run lint` and `npm run build`.
- Errors shown to visitors reveal no internal details.
- HTTPS is enforced and `COOKIE_SECURE=true`.

## Report format
Start with a short summary, then a table sorted by severity:

| Severity | File and line | Problem | How it could be abused | Fix | Confirmed or From code |

End with what you could not check, and the hosting settings I must verify myself.
