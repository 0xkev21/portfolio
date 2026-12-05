# hellokev.me — Developer Portfolio

Personal portfolio for Kev (Kaung Sat Oo), a Full-Stack Developer building across web, mobile, desktop, and browser extensions.

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19, React Compiler)
- **Styling & Animation:** Tailwind CSS v4, `@tailwindcss/typography`, Motion, Ark UI
- **Content:** MDX case studies via `next-mdx-remote-client` and `gray-matter`
- **Backend & Infrastructure:** Upstash Redis + Ratelimit, Cloudflare Turnstile, Resend + `@react-email/render`, Vercel Blob, Vercel Analytics

## Features

- **Featured Bento Grid & Full Project Directory (`/projects`):** Filterable project catalog with live Chrome Web Store user counts cached via Next.js ISR.
- **Interactive MDX Case Studies (`/[slug]`):** Project writeups paired with custom interactive components (architecture diagrams, database schema viewers, audio visualizer, offline sync playground, Three.js particle lab, and more).
- **Continuous Learning Stories:** Story-style certification viewer with persisted seen state and Redis-backed reaction counters.
- **Automated Resume Delivery:** Turnstile-protected form with per-IP and per-email Upstash rate limiting that fetches the PDF from private Vercel Blob storage and emails it via Resend.

## Local Development

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

### Environment Variables

Configure these in `.env.local` for full functionality (resume delivery and certificate reactions):

- `RESEND_API_KEY` — Resend API key for sending resume emails
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis credentials for rate limiting and reactions
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY` — Cloudflare Turnstile keys
- `BLOB_READ_WRITE_TOKEN` & `RESUME_BLOB_PATHNAME` — Vercel Blob access for the private resume PDF

## Scripts

- `npm run dev` — Start local dev server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — TypeScript type check
