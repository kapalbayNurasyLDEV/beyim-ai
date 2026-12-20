# Beyim AI

For Vercel setup, including browser demo mode and optional shared Turso storage, see [DEPLOY-VERCEL-KK.md](DEPLOY-VERCEL-KK.md).

For a persistent cloud deployment, see [DEPLOY-KK.md](DEPLOY-KK.md) and the Render configuration in `render.yaml`.

An adaptive English learning MVP with student, parent and teacher workspaces. The application uses React, TypeScript, Vite, Node.js and SQLite.

## Run locally

Install Node.js 22.13 or newer, then run

~~~sh
npm install
npm start
~~~

Open [http://localhost:3000](http://localhost:3000). The start command builds the interface before starting the server. Use the Student, Parent or Teacher demo buttons to explore the seeded, linked accounts. You can also register separate accounts.

For development, run `npm run dev` and open the Vite URL printed in the terminal. The development API runs on port 3000. Run `npm test` for the API and curriculum tests and `npm run typecheck` for TypeScript checks.

## Share a temporary public preview

Run `npm run share` in the VS Code terminal. Cloudflare prints a public HTTPS URL that you can send to anyone. Keep the terminal and computer running while people use the link. Press Ctrl+C to stop it. A new run creates a different URL.

The share script requires `cloudflared` on PATH or at `.tools/cloudflared.exe` on Windows. Download it from the [official Cloudflare releases](https://github.com/cloudflare/cloudflared/releases). The script starts an isolated, in-memory demo on port 3001 with live AI disabled. Demo changes disappear when it stops. Avoid entering personal information in a public preview.

For a stable link and persistent student records, deploy the Node server to a hosting service with persistent storage. SQLite requires a persistent disk.

## Learning workflows

- Students can take a grammar level check from the English level card, study 15 bilingual grammar topics, complete practice and understanding checks, and receive new practice sets based on missed rules.
- Listening lessons include locally stored, playable narrated videos and audio. Reading, speaking and writing libraries include level-based lessons. Speaking uses browser speech recognition when available, with typed input as a fallback.
- Progress, submissions, feedback, assignments, accounts and sessions are stored in SQLite under `data/beyim.sqlite` by default. Reports reflect saved student activity.
- A student can share the code on their profile with a parent or teacher. The other account enters the code to link the student. Teachers can assign grammar lessons and send feedback. Demo accounts cannot link real students.
- The interface supports English, Kazakh and Russian. Educational passages and exercises are primarily in English. Grammar explanations can be switched between English and Kazakh.

## Optional AI integration

Copy `.env.example` to `.env` and set `OPENAI_API_KEY` to enable server-side AI exercise generation, tutoring and text evaluation. `OPENAI_MODEL` can be changed to a model supporting JSON responses. Requests send the relevant learner text and level to OpenAI. Keys remain on the server. Without a key, or if the service fails, the application uses labeled local practice and heuristic feedback.

Local writing and speaking scores are learning estimates. Speaking feedback uses transcripts and cannot reliably evaluate pronunciation or spoken fluency. Browser speech recognition may use an external speech service. Microphone access generally requires localhost or HTTPS.

## Deployment notes

Set `NODE_ENV=production` to disable public demo sign-in, and `COOKIE_SECURE=true` behind HTTPS. Use a persistent database path and back it up. The application uses salted scrypt password hashes, HTTP-only same-site session cookies, origin checks and role-scoped data access. Before a public deployment, add email verification, account recovery, stronger distributed rate limiting, operational monitoring and an appropriate privacy policy for student data. SQLite support in Node 22 may emit an experimental warning.

## Assets

The original robot mascot is a project-local vector illustration in `public/mascot.svg`. The listening recordings and narrated slide videos live in `public/audio` and `public/video`. On Windows, `scripts/generate-audio.ps1` regenerates the speech audio. The video script requires Pillow, imageio-ffmpeg and the Windows Segoe UI fonts.
