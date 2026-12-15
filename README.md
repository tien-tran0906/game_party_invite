# Gaming Night Party Invite (League of Legends × GTA)

Interactive 3D party invitation for **Milind & Tien's Gaming Night** (January 9th at 5:00 PM PST, 15001 35th Ave W, Apt 26-203, Lynnwood, WA 98087).

## Features
1. **3D Patterned Envelope & Jinx Rocket Explosion**: Interactive Three.js 3D envelope patterned with LoL Hextech × GTA Vice City motifs. Clicking the Jinx seal fires a 3D shark rocket that explodes and blasts the envelope open.
2. **Event Details & 3D Hybrid Map**: Live countdown to Jan 9th 5:00 PM PST, hosts & address card, and an orbitable 3D diorama blending Summoner's Rift and GTA Vice City with a pulsing Party HQ beacon.
3. **GTA 3D Food Showcase**: Interactive 3D turntable models for **Crispy Spring Rolls**, **Homemade Pasta**, and **Caramel Flan** with GTA-style stat bars.
4. **League of Legends Match-Found RSVP**: Classic Hextech Accept / Decline queue pop modal wired to `/api/rsvp`.

## Deploying to Vercel & Getting RSVP Notifications
1. Push this repo to GitHub and import it in [Vercel](https://vercel.com), or run `npx vercel`.
2. To receive instant notifications whenever someone Accepts or Declines, add **either** (or both) in your Vercel Project → **Settings → Environment Variables**:
   - **Discord (recommended, free & instant):**
     - `DISCORD_WEBHOOK_URL` = your Discord channel webhook URL
   - **Email via Resend:**
     - `RESEND_API_KEY` = your Resend API key
     - `NOTIFY_EMAIL` = your email address
3. Even without env vars, all RSVPs are logged in **Vercel Runtime Logs**, and guests get a one-click **Copy RSVP Summary** button.

## Background Music (GTA & League of Legends)
- On GTA scenes (`Details & Map` and `3D Menu`), the app automatically plays `/audio/gta-san-andreas.mp3` if present, or falls back to a built-in West Coast synth groove.
- On the LoL Accept / Decline popup (`RSVP`), it automatically plays `/audio/locke-ashen-exorcist.mp3` if present, or falls back to a built-in dark orchestral synth theme.
- To use the exact original MP3 recordings, place `gta-san-andreas.mp3` and `locke-ashen-exorcist.mp3` inside `public/audio/` before deploying.

## Local Development
```bash
npm install
npm run dev
```
