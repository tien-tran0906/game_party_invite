# New Year's House Party Invite (League of Legends × GTA)

Interactive 3D party invitation for **Milind & Tien's New Year's House Party** (January 9th at 5:00 PM PST, 15001 35th Ave W, Apt 28-103, Lynnwood, WA 98087).

## Features
1. **3D Patterned Envelope & Jinx Rocket Explosion**: Interactive Three.js 3D envelope patterned with LoL Hextech × GTA Vice City motifs. Clicking the Jinx seal fires a 3D shark rocket that explodes and blasts the envelope open.
2. **Event Details & 3D Hybrid Map**: Live countdown to Jan 9th 5:00 PM PST, hosts & address card, and an orbitable 3D diorama blending Summoner's Rift and GTA Vice City with a pulsing Party HQ beacon.
3. **GTA 3D Food Showcase**: Interactive 3D turntable models for **Bacon-Wrapped Frankies & Puff Pastry Bites**, **Chicken Biryani & Taco Bar**, and a **Yogurt Parfait Bowl**, with GTA-style stat bars.
4. **League of Legends Match-Found RSVP**: Classic Hextech Accept / Decline queue pop modal wired to `/api/rsvp`.
5. **Dress-Up Gallery**: `/api/dressup` serves whatever character reference images are dropped into `public/images/dressup/` — add a file and redeploy, no code change needed.

## Deploying to Vercel & Getting RSVP Notifications

### 1. Set up the email notification (your own Gmail account)
1. Turn on 2-Step Verification on the Gmail account you want to send from, if it isn't on already: https://myaccount.google.com/security
2. Create an App Password: https://myaccount.google.com/apppasswords — name it anything (e.g. "party-invite") and copy the 16-character password. This is not your normal Gmail password, and is scoped to this one use.
3. See `.env.example` for the three env vars this needs (`GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFY_EMAIL`).

### 2. Push to GitHub and import into Vercel
1. Push this branch/repo to GitHub (already done if you're reading this from the repo).
2. Go to [vercel.com/new](https://vercel.com/new), sign in with GitHub, and import this repository. Vercel auto-detects Next.js — no build config needed.
3. Before the first deploy (or after, then redeploy), go to the project's **Settings → Environment Variables** and add:
   - `GMAIL_USER` = the Gmail address from step 1
   - `GMAIL_APP_PASSWORD` = the app password from step 1
   - `NOTIFY_EMAIL` = the address that should receive RSVPs — any address, not just `GMAIL_USER`
   - `DISCORD_WEBHOOK_URL` = (optional) a Discord channel webhook URL for an instant second notification channel — see `.env.example`
4. Deploy. Vercel gives you a public URL like `https://your-project.vercel.app` — that's the link to paste into the group chat.

### 3. Test before sharing
1. Open the deployed URL yourself and submit a test RSVP (both Accept and Decline).
2. Confirm the email/Discord notification arrives, and check **Vercel → your project → Logs** for the `[PARTY RSVP]` line either way — that's always written even if no notification channel is configured.
3. Only then share the link in the group chat.

Even without any env vars set, every RSVP is still logged in **Vercel Runtime Logs**, and guests get a one-click **Copy RSVP Summary** button to paste manually as a fallback.

## Background Music (GTA & League of Legends)
- On GTA scenes (`Details & Map` and `3D Menu`), the app automatically plays `/audio/gta-san-andreas.mp3` if present, or falls back to a built-in West Coast synth groove.
- On the LoL Accept / Decline popup (`RSVP`), it automatically plays `/audio/locke-ashen-exorcist.mp3` if present, or falls back to a built-in dark orchestral synth theme.
- To use the exact original MP3 recordings, place `gta-san-andreas.mp3` and `locke-ashen-exorcist.mp3` inside `public/audio/` before deploying.

## Local Development
```bash
npm install
npm run dev
```
