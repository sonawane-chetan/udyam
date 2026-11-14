# 🔥 HackForge

> The hackathon platform that doesn't look like every other hackathon platform.

## What's Inside

```
public/
├── index.html          ← Single-page app shell
├── css/
│   └── main.css        ← 1,100+ lines of custom design system
└── js/
    ├── db.js           ← Real data layer (localStorage CRUD)
    ├── animations.js   ← Particles, tilt, ripple, counters, D3-style graph
    ├── terminal.js     ← Terminal easter egg + Command Palette
    └── app.js          ← Router, page renders, modals
```

## Open It

Just open `public/index.html` in any browser. No server needed.

## Unique Features

| Feature | What it does |
|---|---|
| **Live Hype Score** | Animated waveform showing registration velocity — not just a count |
| **Team Radar** | SVG force-graph of all teams + skills built from real data |
| **Terminal Easter Egg** | Type `hack` anywhere to open a full terminal with real data queries |
| **Command Palette** | `Ctrl+K` to navigate anywhere, keyboard-first |
| **Morphing Theme Toggle** | Dark ↔ Light with animated thumb, stars in dark, sun in light |
| **Particle Canvas** | Reacts to mouse, connects nearby particles |
| **Card Tilt** | 3D parallax tilt on hackathon cards |
| **Magnetic Buttons** | Buttons follow cursor slightly |
| **Ripple Clicks** | Material-style ripple on every button |
| **Scroll Reveal** | Elements animate in as you scroll |
| **Animated Counters** | Stats count up from 0 on scroll |
| **Live Countdown** | Tick-tick-tick for upcoming hackathons |

## Terminal Commands

Open the terminal by typing `hack` anywhere on the page, then try:

```
help          → show all commands
ls            → list all hackathons with real data
ls teams      → list all teams globally
stats         → platform statistics
whoami        → current session info
matrix        → 👀
exit          → close
```

## Data Is 100% Real

- 0 users → shows 0, not "1,234 participants"
- All stored in `localStorage` — persists between refreshes
- Backend-ready: swap `DB.*` methods with API calls when you have Node.js

## Add Node.js Backend Later

When you install Node.js:
```bash
npm init -y
npm install express better-sqlite3 cors
```
Then I'll convert `db.js` to a proper REST API server in minutes.

## Color Palette

```css
--bg-primary:   #040d1a   /* Deep space navy */
--accent-cyan:  #00dcff   /* Electric cyan */
--accent-violet:#9b5de5   /* Violet */
--accent-pink:  #f72585   /* Hot pink */
--accent-green: #06d6a0   /* Mint green */
--accent-amber: #ffd166   /* Amber */
```
