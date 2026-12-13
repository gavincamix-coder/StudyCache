# StudyCache

Offline-first AI revision PWA for the Ryze Hacks 2026 Accessible Education and AI in Education tracks.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Without an API key, the built-in demo generator is used (unless `ALLOW_DEMO_FALLBACK=false`). Two sample packs are seeded into IndexedDB on first load.

## Configure AI

Set one provider in `.env.local`:

```env
AI_PROVIDER=groq
AI_API_KEY=your_key
AI_MODEL=llama-3.3-70b-versatile
ALLOW_DEMO_FALLBACK=true
```

Supported providers:
- `openai` (default model `gpt-4o-mini`)
- `gemini` (default model `gemini-1.5-flash`)
- `groq` (default model `llama-3.3-70b-versatile`)

Restart the dev server after changing environment variables. Never expose the key in a `NEXT_PUBLIC_` variable or commit `.env.local`.

## Production build

```bash
npm run build
npm start
```

Deploy to a HTTPS-capable host. Service workers require a secure context (localhost is permitted during development). Generate and add real PNG icons at `public/icons/icon-192.png` and `public/icons/icon-512.png` before publishing; the manifest references these files.

## Offline test

1. Start the app while online and open it once.
2. Wait for the service worker to install (DevTools → Application → Service Workers).
3. Open a sample pack and verify summary, flashcards and quiz.
4. Enable the in-app **Simulate Offline Mode** control to demonstrate the offline state.
5. For a real network-off test, reload once while online first, then use DevTools Network → Offline. Revisit the app and test cached pack navigation.

The app shell is cached by the service worker; study packs and progress are stored separately in IndexedDB. API requests are intentionally not cached. The first visit must be online to install/cache the app shell.

## Data and privacy

- Study packs, flashcard review state and quiz attempts remain in browser IndexedDB.
- The AI generation request sends the pasted/extracted lecture text to the configured provider. Do not upload sensitive personal or institutional data without permission.
- Clearing browser site data, using private browsing, or changing browsers/devices can remove or isolate local packs.
- No account, cloud backup or cross-device sync is implemented in this starter.
- `navigator.storage.persist()` can be requested by a production enhancement; browsers may still manage storage.
- Quiz history is stored locally. The sync queue schema is available for future opt-in sync but is not transmitted automatically.

## Important production hardening before a public launch

This is a complete runnable hackathon MVP, not a security-audited commercial release. Before public deployment:
- Add rate limiting, abuse monitoring, request quotas and provider cost controls to `/api/generate-pack`.
- Add authentication/tenant isolation only if cloud accounts or sync are introduced.
- Add stricter prompt-injection handling, content moderation and provider timeout/retry policies.
- Add automated unit, integration, accessibility and end-to-end tests.
- Add robust PDF worker bundling (the current client loader uses a CDN worker URL; bundle it locally if the app must support PDF parsing with no external requests).
- Add a real offline icon set and test installability on target Android/iOS browsers.
- Test screen readers, keyboard-only navigation, contrast, reduced motion and browser speech availability with students.
- Add an export/backup workflow and clear deletion controls before storing important academic materials.

## Notes

- Demo fallback produces structurally valid revision content from supplied text, but generic fallback questions are intentionally labelled in their explanations; use a configured AI provider for meaningful topic-specific questions.
- The data-saved and estimated re-fetch figures are illustrative estimates, not metered network savings.
- The service worker caches same-origin app assets and the app shell. Next.js may emit additional chunks on later navigations; revisit pages while online before testing those routes offline.
