# LocoMan

An AI travel guide you can type or talk to: ask, plan a trip, split costs with friends and keep it offline.

React, TypeScript (strict), Vite, Tailwind CSS. API: [Locoman-server](https://github.com/77sauravkr/Locoman-server).

**Live:** https://locoman-client.vercel.app · **Demo video and screenshots:** https://locoman-client.vercel.app/demo · **Android:** [download LocoMan.apk](https://github.com/77sauravkr/locoMan-client/releases/download/android/LocoMan.apk)

## Demo

![LocoMan: chat, photo question, trip plan, map, expense split and dark mode](docs/demo.gif)

[Watch the full video](https://locoman-client.vercel.app/demo) or browse [every screen](DEMO.md). Names are samples and AI answers in the demo are sample answers.

## Contents

- [Features](#features)
- [Android app](#android-app)
- [How it works](#how-it-works)
- [Architecture](#architecture)
- [Backend](#backend)
- [Privacy and security](#privacy-and-security)
- [Run locally](#run-locally)
- [Testing](#testing)
- [Deploy](#deploy)
- [Troubleshooting](#troubleshooting)
- [Limitations](#limitations)

## Features

| Area | What it does | Uses AI? |
|---|---|---|
| Chat | Streaming replies with Markdown and Google Maps links; saved chats with search, rename, delete, share and download | Yes |
| Photo, voice, location | Ask about a picture, send a voice message, hands-free live voice chat, "Near me" with approximate location | Yes |
| Discover | Destination ideas for your budget, month and interests | Yes |
| Trip plans | Day-by-day plan by AI or by hand, edit, reorder, "Ask AI" changes with a preview, packing list | Optional |
| Trip Pass | Countdown and next stop for each trip | No |
| Map and route | Numbered pins, shorten a day's route | No |
| Group | Invite link, votes, comments, live updates, shared expenses and who pays whom | No |
| Sharing | Public read-only trip page, calendar (.ics), print or PDF | No |
| Travel kit | Weather warnings, currency converter, emergency numbers, booking search links, on-device ticket wallet | No |
| Offline and install | Saved trips open without a network; installable; Android APK | No |
| Account | Recovery code, optional Google sign-in, change password, delete account | No |

## Android app

**[Download LocoMan.apk](https://github.com/77sauravkr/locoMan-client/releases/download/android/LocoMan.apk)** (Android 6 or newer, about 4.5 MB)

1. Open this page on your Android phone and tap the download link.
2. Tap the downloaded file. If Android asks, allow your browser to "install unknown apps", then go back.
3. Tap **Install**. If Play Protect warns about an unknown developer, choose "Install anyway" only if you downloaded it from this link.
4. Open LocoMan and log in. It needs Chrome (or another up-to-date browser) on the phone.

It is a Trusted Web Activity: the same web app, no second code base, so a web deploy updates the app. Uninstall the old APK first if Android says "App not installed". Build details: [android/README.md](android/README.md).

iPhone: open the live site in Safari, then Share, Add to Home Screen.

## How it works

### Using it

```mermaid
flowchart TD
    A["Sign up or log<br/>in"] --> B{"What do you<br/>need?"}
    B -->|A question| C["Chat: text,<br/>photo or voice"]
    B -->|Ideas| D[Discover]
    B -->|A plan| E["My trips: Plan<br/>with AI or<br/>start empty"]
    C -->|Save as trip| E
    D -->|Plan this trip| E
    E --> F["Edit, map,<br/>budget,<br/>packing,<br/>travel info"]
    F --> G["Invite friends<br/>or publish a<br/>read-only page"]
```

### A chat message

```mermaid
sequenceDiagram
    actor U as You
    participant C as React client
    participant A as API
    participant G as Gemini
    U->>C: Type, attach a photo or speak
    C->>C: Resize photo in the browser
    C->>A: POST /api/chats/:id/messages
    A->>A: Check session, limits, daily quota
    A->>G: Recent history and the question
    G-->>A: Text in pieces
    A-->>C: Server-Sent Events
    C-->>U: Reply appears as it is written
```

### Group trips and offline

```mermaid
flowchart LR
    T[Open trip] --> P["Every 10 s:<br/>ask for the<br/>last-change<br/>stamp"]
    P -->|changed| R["Reload the<br/>trip"]
    T --> L["Copy saved on<br/>this device<br/>(no share<br/>links)"]
    L -->|no network| O["Read-only trip<br/>opens"]
    E[Save an edit] --> V{"Version still<br/>current?"}
    V -->|yes| S[Saved]
    V -->|no| R
```

## Architecture

```mermaid
flowchart TB
    subgraph Device["Phone or browser"]
        UI["React pages:<br/>Chat,<br/>Discover,<br/>Trips, Account"]
        LIB["lib: api,<br/>offline,<br/>countdown,<br/>split, route,<br/>ics, speech"]
        SW["Service<br/>worker:<br/>offline app<br/>shell"]
        LOCAL[("localStorage:<br/>saved trips<br/>IndexedDB:<br/>tickets")]
        UI --> LIB
        LIB --> LOCAL
        SW --- UI
    end
    APK["Android APK<br/>(Trusted Web<br/>Activity)"] --> UI
    subgraph Vercel
        STATIC["Static client"]
        API["Express API"]
    end
    UI -->|loads from| STATIC
    LIB -->|"/api rewrite, same origin"| API
    API --> DB[(MongoDB Atlas)]
    API --> AI[Google Gemini]
    API --> EXT["Open-Meteo,<br/>OpenStreetMap,<br/>exchange rates"]
    UI --> TILES["OpenStreetMap<br/>map tiles"]
```

### Files

| Path | Role |
|---|---|
| `src/App.tsx` | Session, routing, offline mode |
| `src/components/` | One file per page or trip tab; `TripPass`, `TabBar`, `Sidebar` |
| `src/lib/` | Logic without React: `api`, `offline`, `countdown`, `split`, `route`, `ics`, `sse`, `speech` |
| `src/types.ts` | Shapes the API returns |
| `src/hooks/` | Theme, voice recording, install prompt |
| `public/sw.js` | Offline cache; never caches API responses |
| `android/` | Android project, built by GitHub Actions |
| `demo/` | Script that records the demo video and screenshots |
| `e2e/`, `test/` | Browser tests (Playwright) and unit tests |
| `design.md` | Design rules: read before changing a screen |
| `vercel.json` | `/api` rewrite, single-page fallback, security headers |

## Backend

TypeScript, Express, MongoDB and Gemini, in a separate repository. The browser only calls its own origin, so the session cookie is first party and no API key ever reaches the client. See the [server README](https://github.com/77sauravkr/Locoman-server#readme) for the API, data model and limits.

## Privacy and security

- Session is an HTTP-only cookie; passwords are hashed on the server.
- Strict Content-Security-Policy. HTML from the model or from users is never rendered.
- Photos and recordings are used for one reply and not stored by LocoMan. They are sent to Google Gemini to produce it.
- Location is used only when "Near me" is on, rounded to about 1 km.
- Tickets and documents stay in the browser and are removed on log out.
- Public trip pages show the plan only: no expenses, names or comments.

## Run locally

Start the server first (see its README), then:

```bash
npm install
npm run dev     # http://localhost:5182
```

## Testing

| Command | Checks |
|---|---|
| `npm run typecheck`, `npm run lint` | Types and code rules |
| `npm test` | Unit tests for the logic in `src/lib` |
| `npm run build` | Production build |
| `npm run e2e` | Real browser against the real server (AI faked), with the headers from `vercel.json` |

`npm run e2e` needs the server repository next to this one (or `SERVER_DIR`), its dependencies installed, a local MongoDB (`MONGODB_URI_E2E`) and, once, `npx playwright install chromium`. GitHub Actions runs all of these on every push.

## Deploy

Vercel deploys `main`. `vercel.json` forwards `/api/*` to the server; edit the `destination` there if the server URL changes. No environment variables are needed here, and none should be added: anything the client reads is public. For Google sign-in, set `GOOGLE_CLIENT_ID` on the server and add this site to the OAuth client's authorised JavaScript origins.

## Troubleshooting

| Problem | What to try |
|---|---|
| "The server is not responding" | Check `/api/health`; the server needs its environment variables and database |
| Old design or old demo still shows | Reload twice, or close and reopen the installed app |
| Microphone or location does nothing | Allow it in the browser's site settings |
| Android: "App not installed" | Uninstall the older APK, then install again |
| Android shows an address bar | Expected until the app is signed with your own key ([steps](android/README.md)) |

## Limitations

- AI answers, prices and map pins can be wrong. Check before booking or travelling.
- Group updates use polling, so they can take about 10 seconds.
- Offline trips are read-only.
- The APK is a debug-signed build and is not on the Play Store.
