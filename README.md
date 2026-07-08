# StudySphere — Deployable Project

All-in-one student study platform: AI Tutor (Gemini-powered, via secure backend),
PDF summarizer, flashcards, quiz generator, homework planner, Pomodoro timer,
progress dashboard, daily goals, XP/badges/streaks, notes library, study groups,
mobile-friendly layout, dark/light mode, and a free localStorage-based account system.

## Folder structure

```
├── studysphere.html         # frontend dev source (human-readable, edit this)
├── studysphere.min.html      # frontend production build (minified, no source maps)
├── netlify.toml              # Netlify build config for the frontend
├── scripts/
│   └── inject-api-base.js    # build step: injects backend URL + generates public/_headers
├── server/                   # backend — deploy separately to Render
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── render.yaml           # Render Blueprint
│   └── README.md
└── DEPLOYMENT.md              # full step-by-step Netlify + Render deployment guide
```

## Quick start

See `DEPLOYMENT.md` for the complete walkthrough. Short version:

1. Deploy `server/` to Render, set `GEMINI_API_KEY` (your rotated Gemini key) and
   `ALLOWED_ORIGINS` (your Netlify URL, added after step 2) as environment variables.
2. Deploy this project root to Netlify. Netlify runs `node scripts/inject-api-base.js`
   (configured in `netlify.toml`) and publishes the generated `public/` folder.
   Set `STUDYSPHERE_API_BASE` in Netlify's environment variables to your Render URL.
3. Go back to Render and set `ALLOWED_ORIGINS` to your real Netlify URL, then redeploy.

**No API key is ever present in this frontend project.** The Gemini key lives
only in Render's environment variables and is read by `server/server.js`.
