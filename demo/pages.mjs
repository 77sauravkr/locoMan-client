// Writes the demo web page and DEMO.md from one list, so they never disagree.
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

const LIVE = "https://locoman-client.vercel.app";
const CLIENT = "https://github.com/77sauravkr/locoMan-client";
const SERVER = "https://github.com/77sauravkr/Locoman-server";
const NOTE =
  "Recorded on a local copy of the app with sample AI answers and sample trip data. The interface and server are the real code; weather, exchange rates and map are real public services.";

const SECTIONS = [
  ["Account", [
    ["01-login", "Log in", "Username and password, with a password reset option."],
    ["02-sign-up", "Create account", "No email address needed."],
    ["03-recovery-code", "Recovery code", "Shown once; resets a forgotten password."],
    ["28-account", "Account settings", "Change password, new recovery code, delete account."],
    ["29-privacy", "Privacy page", "What is stored, in plain language."],
  ]],
  ["AI chat", [
    ["04-home", "Home", "Suggestions to start from."],
    ["05-chat-plan", "Streaming replies", "Markdown tables and Google Maps links for places."],
    ["06-photo-question", "Photo questions", "The picture is resized in the browser and not stored."],
    ["07-near-me", "Near me", "Approximate location, only when switched on."],
    ["08-voice-message", "Voice messages", "Speak a question; the reply can be read aloud."],
    ["09-live-voice", "Live voice chat", "Hands-free conversation."],
    ["10-saved-chats", "Saved chats", "Search, rename, delete, share and download."],
    ["11-discover", "Discover", "Destination ideas for your budget, month and interests."],
  ]],
  ["Trip planning", [
    ["12-new-trip", "New trip", "Destination, dates, budget and interests."],
    ["13-itinerary", "Day-by-day itinerary", "Calendar export and print to PDF."],
    ["14-edit-plan", "Edit the plan", "Change, reorder and pin places."],
    ["15-shortened-route", "Shorten route", "Reorders a day's stops by distance."],
    ["16-ask-ai-preview", "Ask AI to change it", "Preview the new plan before saving."],
    ["17-map", "Map", "Numbered pins in visiting order (OpenStreetMap)."],
    ["19-packing", "Packing list", "AI suggestions with a progress count."],
  ]],
  ["Group and money", [
    ["18-budget-split", "Expense splitting", "Shared costs and who pays whom."],
    ["23-invite-and-publish", "Invite and publish", "Invite link for friends, optional public page."],
    ["24-votes-and-comments", "Votes and comments", "Changes by others appear by themselves."],
    ["25-public-page", "Public trip page", "Read-only, without expenses, names or comments."],
  ]],
  ["Travel kit", [
    ["20-weather-and-tickets", "Weather and tickets", "7-day forecast; tickets are stored only on the device."],
    ["21-currency-emergency-booking", "Currency, emergency, booking", "Converter, emergency numbers and links to travel and stay websites."],
  ]],
  ["Everywhere", [
    ["26-offline", "Offline", "Saved trips open without a connection (read-only)."],
    ["27-dark-mode", "Dark mode", "Follows your choice."],
    ["31-mobile-chat", "Mobile chat", "Responsive layout, installable as an app.", true],
    ["32-mobile-menu", "Mobile menu", "Navigation and saved chats.", true],
    ["33-mobile-trip", "Mobile trip", "The same trip on a phone.", true],
  ]],
  ["Engineering", [["30-api-docs", "API documentation", "OpenAPI document, checked against the real routes by tests."]]],
];

const ENGINEERING = [
  "TypeScript (strict) on client and server",
  "React, Vite, Tailwind CSS; Node, Express, MongoDB; Google Gemini",
  "Cookie sessions with revocation, password hashing, rate limits, daily AI limits",
  "Unit, API and browser tests run in GitHub Actions",
  "Structured logs with request IDs, OpenAPI docs, health checks",
];

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const slug = (text) => text.toLowerCase().replace(/[^a-z]+/g, "-");

function html() {
  const links = `<a class="button primary" href="${LIVE}">Open the live app</a><a class="button" href="${CLIENT}">Client code</a><a class="button" href="${SERVER}">Server code</a>`;
  const sections = SECTIONS.map(([name, shots]) => {
    const cards = shots
      .map(([file, title, text, phone]) =>
        `<figure${phone ? ' class="phone"' : ""}><a href="/demo/shots/${file}.jpg"><img src="/demo/shots/${file}.jpg" alt="${escape(title)}" loading="lazy"></a><figcaption><strong>${escape(title)}</strong>${escape(text)}</figcaption></figure>`,
      )
      .join("\n");
    return `<section id="${slug(name)}"><h2>${name}</h2><div class="grid">\n${cards}\n</div></section>`;
  }).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LocoMan demo: AI travel guide</title>
<meta name="description" content="Video and screenshots of every LocoMan feature.">
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/demo/demo.css">
</head>
<body>
<header>
<h1>LocoMan</h1>
<p>AI travel guide: chat by text, voice or photo, plan trips with friends and split costs.</p>
<p class="links">${links}</p>
</header>
<main>
<video controls preload="metadata" poster="/demo/shots/13-itinerary.jpg" src="/demo/locoman-demo.mp4"></video>
<p class="note">${escape(NOTE)}</p>
<nav>${SECTIONS.map(([name]) => `<a href="#${slug(name)}">${name}</a>`).join("")}</nav>
${sections}
<section><h2>How it is built</h2><ul>${ENGINEERING.map((line) => `<li>${escape(line)}</li>`).join("")}</ul></section>
</main>
</body>
</html>
`;
}

function markdown() {
  const sections = SECTIONS.map(([name, shots]) => {
    const body = shots
      .map(([file, title, text, phone]) => `### ${title}\n\n${text}\n\n<img src="public/demo/shots/${file}.jpg" alt="${title}" width="${phone ? 300 : 800}">`)
      .join("\n\n");
    return `## ${name}\n\n${body}`;
  }).join("\n\n");
  return `# LocoMan demo

**[Watch the video and see every feature](${LIVE}/demo)** · [Live app](${LIVE}) · [Server code](${SERVER})

${NOTE}

Video file: [public/demo/locoman-demo.mp4](public/demo/locoman-demo.mp4)

${sections}

---

Regenerate after a UI change: \`npm run build && node demo/capture.mjs\` (see the top of \`demo/capture.mjs\`).
`;
}

export function writePages() {
  const missing = SECTIONS.flatMap(([, shots]) => shots).filter(([file]) => !existsSync(path.join(root, "public/demo/shots", `${file}.jpg`)));
  if (missing.length) throw new Error(`Missing screenshots: ${missing.map(([file]) => file).join(", ")}`);
  writeFileSync(path.join(root, "public/demo/index.html"), html());
  writeFileSync(path.join(root, "DEMO.md"), markdown());
}
