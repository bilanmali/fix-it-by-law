# Fix it by Law

**Empowering social housing tenants. Safe homes, by law.**

Fix it by Law helps social housing tenants in London and England deal with damp and mould under
Awaab's Law. Plain English, with the source shown for every answer. No account needed.

**Live site:** https://fix-it-by-law.netlify.app

Built at Deen Developers' Build Circuit 2026 (Open build track, sponsored by Parallel).

## What it does

Three tools that work in order, and pass answers to each other so tenants never answer the same
question twice. Each one uses a different Parallel API.

| Step | Tool | Parallel API | What the tenant gets |
|---|---|---|---|
| 1 | Does Awaab's Law apply to me? | Decisions API | Yes, no or unknown, with GOV.UK sources. Then where they are in the process: not reported, possible emergency, landlord still within the deadline ("your landlord has until Wednesday 9 December"), or deadline missed. |
| 2 | Who to contact, in order | Task API | The right contacts for their borough, landlord and stage, found live from official websites: repairs team, complaints team, Housing Ombudsman, or free legal advice. |
| 3 | Write a letter | Extract API | A ready-to-send report, urgent report, chase letter or formal complaint, quoting the official GOV.UK guidance. Copy, download as PDF or text, or print. |

The letters are written from fixed templates in our code. Parallel supplies the facts (the legal
answer, the contacts and the official quote), and the legal wording stays the same for everyone.

## How it works

- **Next.js 16** (App Router) with **Tailwind CSS**, hosted on **Netlify**
- Every Parallel call goes through a server route (`app/api/box1`, `box2`, `box3`). The API key
  never reaches the browser.
- The tenant's stage and deadline are worked out in `app/lib/stage.ts`, using working days from the
  GOV.UK guidance (weekends skipped, bank holidays not yet).
- Nothing the tenant types into the letter is sent anywhere. The letter and PDF are built in the browser.

## Run it locally

```bash
npm install
echo "PARALLEL_API_KEY=your_key_here" > .env.local
npm run dev
```

Then open http://localhost:3000.

## Important

Fix it by Law gives legal information, not legal advice. Deadlines come from
[Awaab's Law: Guidance for tenants in social housing](https://www.gov.uk/government/publications/awaabs-law-guidance-for-tenants-in-social-housing/awaabs-law-guidance-for-tenants-in-social-housing) (GOV.UK).
Phase 2 of Awaab's Law starts on 30 November 2026 and covers more hazards.

## Team

- **Bilan:** build and live demo
- **Sagal:** page text, testing and pitch
