// Records the demo: screenshots of every feature, a captioned tour video and the demo page.
// Runs the built app and the real server on this machine with sample AI answers.
//
//   npm run build && node demo/capture.mjs
//
// Needs: the server repository next to this one (or SERVER_DIR), a local MongoDB
// (MONGODB_URI_E2E), ffmpeg, and Playwright's Chromium (PW_EXECUTABLE to reuse one).
import { chromium } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { writePages } from "./pages.mjs";

const root = path.resolve(import.meta.dirname, "..");
const serverDir = path.resolve(process.env.SERVER_DIR || path.join(root, "../server"));
const out = path.join(root, "public/demo");
const BASE = "http://localhost:5190";
const API = "http://localhost:10100";
const SIZE = { width: 1280, height: 800 };
const PASSWORD = "demo-password-123";
const JAIPUR = { latitude: 26.92, longitude: 75.82 };

async function up(url) {
  for (let i = 0; i < 150; i++) {
    if (await fetch(url).then((r) => r.ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`${url} did not start`);
}

async function startServers() {
  const api = spawn(process.execPath, ["--import", "tsx", "test/demo-server.js"], { cwd: serverDir, stdio: ["ignore", "ignore", "inherit"] });
  const web = spawn(process.execPath, ["e2e/serve.js"], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
  await up(`${API}/api/health`);
  await up(BASE);
  return () => {
    api.kill();
    web.kill();
  };
}

// A drawing to ask the "photo question" about, so no one else's photo is used.
async function samplePhoto(browser, file) {
  const arch = (x, y) => `<path d="M${x} ${y + 46}v-28a15 15 0 0 1 30 0v28z" fill="#7c2d3a" stroke="#fff3e0" stroke-width="3"/>`;
  let windows = "";
  for (let row = 0; row < 4; row++) {
    const count = 4 + row * 2;
    for (let i = 0; i < count; i++) windows += arch(400 - count * 22 + i * 44 + 7, 130 + row * 80);
  }
  let tiers = "";
  for (let row = 0; row < 4; row++) {
    const width = (4 + row * 2) * 44 + 30;
    tiers += `<rect x="${400 - width / 2}" y="${112 + row * 80}" width="${width}" height="82" fill="#d9776b" stroke="#fff3e0" stroke-width="4"/>`;
  }
  const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  await page.setContent(
    `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#bfe3f5"/>${tiers}<path d="M300 112a100 70 0 0 1 200 0z" fill="#c8665c" stroke="#fff3e0" stroke-width="4"/>${windows}<rect y="434" width="800" height="66" fill="#c9a27e"/></svg></body>`,
  );
  await page.screenshot({ path: file });
  await page.close();
}

// Caption bar and a visible pointer, for the video only.
const OVERLAY = () => {
  addEventListener("DOMContentLoaded", () => {
    const bar = document.createElement("div");
    bar.id = "demo-caption";
    bar.style.cssText =
      "position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:100000;pointer-events:none;background:rgba(15,23,42,.94);color:#fff;font:600 19px system-ui,sans-serif;padding:11px 22px;border-radius:999px;box-shadow:0 8px 30px rgba(0,0,0,.3);white-space:nowrap;display:none";
    const dot = document.createElement("div");
    dot.style.cssText =
      "position:fixed;z-index:100001;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(245,158,11,.55);border:2px solid #fff;box-shadow:0 0 6px rgba(0,0,0,.4);left:-50px;top:-50px;transition:left .25s,top .25s";
    document.body.append(bar, dot);
    addEventListener("mousemove", (e) => Object.assign(dot.style, { left: `${e.clientX}px`, top: `${e.clientY}px` }), true);
    const text = sessionStorage.getItem("demo-caption");
    if (text) Object.assign(bar, { textContent: text }).style.display = "block";
  });
};

async function tour(browser, { video, photo, ticket }) {
  const videoDir = video && mkdtempSync(path.join(tmpdir(), "locoman-video-"));
  const options = {
    baseURL: BASE,
    viewport: SIZE,
    deviceScaleFactor: video ? 1 : 1.5,
    colorScheme: "light",
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    geolocation: JAIPUR,
    permissions: ["geolocation", "microphone"],
    ...(video && { recordVideo: { dir: videoDir, size: SIZE } }),
  };
  const context = await browser.newContext({ ...options, serviceWorkers: "allow" });
  if (video) await context.addInitScript(OVERLAY);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(20_000);

  const pause = (ms) => page.waitForTimeout(video ? ms : 150);
  const caption = async (text, target = page) => {
    if (!video) return;
    await target.evaluate((value) => {
      sessionStorage.setItem("demo-caption", value);
      const bar = document.getElementById("demo-caption");
      if (bar) Object.assign(bar, { textContent: value }).style.display = "block";
    }, text);
    await target.waitForTimeout(700);
  };
  const shot = async (name, target = page) => {
    if (video) return target.waitForTimeout(1500);
    await target.waitForTimeout(500);
    await target.screenshot({ path: path.join(out, "shots", `${name}.jpg`), type: "jpeg", quality: 85 });
    console.log(`  ${name}`);
  };
  const click = async (locator) => {
    if (video) {
      await locator.hover();
      await page.waitForTimeout(350);
    }
    await locator.click();
  };
  const type = (locator, text) => (video ? locator.pressSequentially(text, { delay: 28 }) : locator.fill(text));
  const button = (name, exact = true) => page.getByRole("button", { name, exact });
  const tab = (name) => click(page.getByRole("tab", { name }));
  const show = (locator) => locator.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  const replyDone = () => button("Save as trip").waitFor();

  // Account
  await page.goto("/");
  await caption("LocoMan: an AI travel guide you can type or talk to");
  await shot("01-login");
  await caption("Create an account: no email needed");
  await click(button("New here? Create an account"));
  await type(page.getByLabel("Username or email"), "aarav");
  await type(page.getByLabel("Password"), PASSWORD);
  await shot("02-sign-up");
  await click(button("Create account"));
  await page.getByRole("dialog", { name: "Recovery code" }).waitFor();
  await caption("A one-time recovery code resets a forgotten password");
  await shot("03-recovery-code");
  await click(button("I have saved it"));
  await page.evaluate(() => navigator.serviceWorker.ready);

  // Chat
  await caption("Start from a suggestion or ask anything");
  await shot("04-home");
  await caption("Replies stream in, with budget tables and map links");
  await type(page.getByRole("textbox", { name: "Message" }), "Plan a 2-day trip to Jaipur under ₹6,000");
  await click(button("Send"));
  await replyDone();
  await show(page.getByRole("heading", { name: "2 days in Jaipur under ₹6,000" }));
  await shot("05-chat-plan");

  await caption("Ask with a photo (resized in the browser, not stored)");
  await click(button("New chat"));
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles(photo);
  await type(page.getByRole("textbox", { name: "Message" }), "What is this place?");
  await pause(800);
  await click(button("Send"));
  await replyDone();
  await show(page.getByAltText("You sent"));
  await shot("06-photo-question");

  await caption("Near me: approximate location, only when switched on");
  await click(button("New chat"));
  await click(button("Use my location"));
  await type(page.getByRole("textbox", { name: "Message" }), "Good food near me?");
  await click(button("Send"));
  await replyDone();
  await shot("07-near-me");

  await caption("Voice messages: speak instead of typing");
  await click(button("New chat"));
  await click(button("Record voice message"));
  await page.waitForTimeout(1800);
  await click(button("Stop recording and send"));
  await page.getByText("Jaipur mein best street food kya hai?").first().waitFor();
  await shot("08-voice-message");

  await caption("Hands-free live voice chat");
  await click(button("Start live voice chat"));
  await page.getByText("Listening... just speak").waitFor();
  await shot("09-live-voice");
  await click(button("End"));

  await caption("Saved chats: search, rename, delete, share, download");
  await type(page.getByLabel("Search chats"), "Jaipur");
  await click(button("Plan a 2-day trip to Jaipur under ₹6,000"));
  await replyDone();
  await shot("10-saved-chats");
  await page.getByLabel("Search chats").fill("");

  // Discover
  await caption("Discover: destination ideas for your budget and month");
  await click(button("Discover"));
  await type(page.getByLabel("Starting city"), "Delhi");
  await type(page.getByLabel("Budget"), "₹12,000");
  await click(button("History"));
  await click(button("Food"));
  await click(button("Suggest places"));
  await page.getByRole("heading", { name: "Udaipur" }).waitFor();
  await show(page.getByRole("heading", { name: "Where should I go?" }));
  await shot("11-discover");

  // Trips
  await caption("Plan a trip with AI, day by day");
  await click(button("My trips"));
  await type(page.getByLabel("Destination"), "Jaipur");
  const start = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel("Start date").fill(start);
  await page.getByLabel("Days").fill("2");
  await type(page.getByLabel("Budget"), "₹10,000");
  await type(page.getByLabel("Interests"), "forts, food");
  await shot("12-new-trip");
  await click(button("Plan with AI"));
  await page.getByRole("heading", { name: "Jaipur in 2 days" }).waitFor();
  const tripUrl = page.url();
  await caption("Edit it, add it to your calendar or save it as PDF");
  await shot("13-itinerary");

  await caption("Edit places, reorder stops and pin them on the map");
  await click(button("Edit plan"));
  await shot("14-edit-plan");
  await click(button("Cancel"));

  await caption("Shorten route: reorders a day's stops by distance");
  await click(button("Shorten route").first());
  await pause(1500);
  await shot("15-shortened-route");

  await caption("Ask AI to change the plan, and preview before saving");
  await type(page.getByLabel("Ask AI to change the plan"), "Make day 2 relaxed and add food");
  await click(button("Ask"));
  await page.getByText("Suggested new plan").waitFor();
  await shot("16-ask-ai-preview");
  await click(button("Use this plan"));
  await page.getByText("Day 2: Slow and tasty").waitFor();

  await caption("Every stop on the map, numbered in visiting order");
  await tab("Map");
  await page.locator(".leaflet-tile-loaded").first().waitFor();
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(1500);
  await shot("17-map");

  await caption("Split expenses and see who pays whom");
  await tab("Budget");
  for (const friend of ["Priya", "Rohan"]) {
    await type(page.getByLabel("Person name"), friend);
    await click(button("Add"));
    await page.getByRole("checkbox", { name: friend }).waitFor();
  }
  for (const [what, rupees] of [["Hotel", "3000"], ["Cab to Amber Fort", "600"]]) {
    await type(page.getByLabel("Description"), what);
    await type(page.getByLabel("Amount in rupees"), rupees);
    await click(button("Add expense"));
    await page.getByRole("button", { name: `Remove ${what}` }).waitFor();
  }
  await show(page.getByRole("heading", { name: "Add expense" }));
  await shot("18-budget-split");

  await caption("Packing list suggested by AI");
  await tab("Packing");
  await click(button("Suggest with AI"));
  await page.getByRole("checkbox", { name: "Sunscreen" }).waitFor();
  for (const [i, item] of ["Sunscreen", "ID proof", "Water bottle"].entries()) {
    await click(page.getByRole("checkbox", { name: item }));
    await page.getByText(`${i + 1} of 8 packed`).waitFor();
  }
  await shot("19-packing");

  await caption("Travel kit: tickets stay on your device");
  await tab("Info");
  await page.getByLabel("Add ticket or document").setInputFiles({ name: "train-ticket.pdf", mimeType: "application/pdf", buffer: ticket });
  await page.getByRole("button", { name: "train-ticket.pdf" }).first().waitFor();
  await page.getByText("Weather data by").waitFor();
  await shot("20-weather-and-tickets");
  await caption("Currency converter, emergency numbers and booking links");
  await show(page.getByRole("heading", { name: "Currency converter" }));
  await page.getByRole("status").filter({ hasText: "USD" }).waitFor();
  await type(page.getByLabel("Travelling from"), "Delhi");
  await shot("21-currency-emergency-booking");

  // Group
  await tab("Group");
  await caption("Invite friends with a link");
  await click(button("Create invite link"));
  const invite = await page.getByLabel("Invite link").inputValue();
  await click(button("Publish"));
  const publicLink = await page.getByLabel("Public link").inputValue();

  // The friend joins and reacts off camera; the first page updates by itself.
  const friendContext = await browser.newContext({ ...options, recordVideo: undefined, serviceWorkers: "block" });
  const friend = await friendContext.newPage();
  await friend.goto("/");
  await friend.getByRole("button", { name: "New here? Create an account" }).click();
  await friend.getByLabel("Username or email").fill("priya");
  await friend.getByLabel("Password").fill(PASSWORD);
  await friend.getByRole("button", { name: "Create account" }).click();
  await friend.getByRole("button", { name: "I have saved it" }).click();
  await friend.goto(invite);
  await friend.getByRole("button", { name: "Vote for Amber Fort" }).click();
  await friend.getByRole("button", { name: "Comments on Amber Fort" }).click();
  await friend.getByLabel("Comment", { exact: true }).fill("Let's reach before sunrise!");
  await friend.getByRole("button", { name: "Post" }).click();
  await friend.getByText("Let's reach before sunrise!").waitFor();
  await friendContext.close();

  await page.getByText("priya", { exact: true }).waitFor();
  await shot("23-invite-and-publish");

  await caption("Friends vote and comment; changes appear live");
  await tab("Plan");
  await page.getByRole("button", { name: "Comments on Amber Fort" }).filter({ hasText: "1" }).waitFor();
  await click(button("Vote for Amber Fort", false));
  await click(button("Comments on Amber Fort"));
  await show(page.getByRole("heading", { name: /^Day 1/ }));
  await shot("24-votes-and-comments");

  await caption("Opening the public page...");
  await page.goto(publicLink);
  await page.getByRole("heading", { name: "Jaipur in 2 days" }).waitFor();
  await caption("Public page: read-only, no expenses, names or comments");
  await page.locator(".leaflet-tile-loaded").first().waitFor();
  await page.waitForTimeout(1500);
  await shot("25-public-page");

  // Offline, dark mode, account
  await page.goto(tripUrl);
  await page.getByRole("heading", { name: "Jaipur in 2 days" }).waitFor();
  await context.setOffline(true);
  await page.reload();
  await page.getByText("Offline: showing the copy saved on this device.").waitFor();
  await caption("No network? Saved trips still open");
  await shot("26-offline");
  await context.setOffline(false);
  await page.reload();
  await page.getByRole("heading", { name: "Jaipur in 2 days" }).waitFor();

  await caption("Dark mode");
  await click(button("Use dark theme"));
  await shot("27-dark-mode");
  await click(button("Use light theme"));

  await click(button("Account"));
  await page.getByRole("heading", { name: "Change password" }).waitFor();
  await caption("Account: change password, recovery code, delete account");
  await shot("28-account");
  await page.goto("/privacy");
  await caption("A plain-language privacy page");
  await shot("29-privacy");

  await page.goto(`${API}/api/docs`);
  await caption("Documented REST API (OpenAPI), checked by tests");
  await shot("30-api-docs");

  // Phone
  if (!video) {
    const phoneContext = await browser.newContext({ ...options, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    const phone = await phoneContext.newPage();
    await phone.goto("/");
    await phone.getByLabel("Username or email").fill("aarav");
    await phone.getByLabel("Password").fill(PASSWORD);
    await phone.getByRole("button", { name: "Log in" }).click();
    await phone.getByRole("heading", { name: "Where to next?" }).waitFor();
    await shot("31-mobile-chat", phone);
    await phone.getByRole("button", { name: "Open menu" }).click();
    await shot("32-mobile-menu", phone);
    await phone.goto(tripUrl);
    await phone.getByRole("heading", { name: "Jaipur in 2 days" }).waitFor();
    await shot("33-mobile-trip", phone);
    await phoneContext.close();
  }

  await context.close();
  if (errors.length) throw new Error(`Script errors in the app:\n${errors.join("\n")}`);
  if (video) {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", await page.video().path(), "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", path.join(out, "locoman-demo.mp4")]);
    rmSync(videoDir, { recursive: true });
  }
}

const browser = await chromium.launch({
  executablePath: process.env.PW_EXECUTABLE || undefined,
  args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
const scratch = mkdtempSync(path.join(tmpdir(), "locoman-demo-"));
try {
  mkdirSync(path.join(out, "shots"), { recursive: true });
  const photo = path.join(scratch, "palace.png");
  await samplePhoto(browser, photo);
  const ticket = Buffer.from("%PDF-1.4\n% sample ticket used only for the demo\n");
  for (const video of [false, true]) {
    console.log(video ? "Recording the video..." : "Taking screenshots...");
    const stop = await startServers();
    try {
      await tour(browser, { video, photo, ticket });
    } finally {
      stop();
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  }
  writePages();
  console.log("Done. See public/demo/ and DEMO.md");
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true });
}
