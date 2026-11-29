import { expect, test as base } from "@playwright/test";

// Every test also fails on a script error or on something the security policy blocked.
const test = base.extend({
  problems: [
    async ({ context }, use) => {
      const problems = [];
      context.on("page", (page) => {
        page.on("pageerror", (err) => problems.push(err.message));
        page.on("console", (msg) => msg.text().includes("Content Security Policy") && problems.push(msg.text()));
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

const PASSWORD = "test-password-123";
let counter = 0;
const newName = (label) => `${label}-${Date.now().toString(36)}${counter++}`;

async function signUp(page, name = newName("user")) {
  await page.goto("/");
  await page.getByRole("button", { name: "New here? Create an account" }).click();
  await page.getByLabel("Username or email").fill(name);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("button", { name: "I have saved it" }).click();
  return name;
}

async function planTrip(page) {
  await page.getByRole("button", { name: "My trips" }).click();
  await page.getByLabel("Destination").fill("Jaipur");
  await page.getByRole("button", { name: "Plan with AI" }).click();
  await expect(page.getByRole("heading", { name: "Jaipur getaway" })).toBeVisible();
}

test("sign up, log out and log back in", async ({ page }) => {
  const name = await signUp(page);
  // The build can pass with the styles missing, if Tailwind does not scan a file type.
  await expect(page.getByRole("button", { name: "New chat", exact: true })).toHaveCSS("background-color", "rgb(10, 143, 111)");
  await page.reload();
  await expect(page.getByText(name)).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await page.getByLabel("Username or email").fill(name);
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("alert")).toHaveText("Invalid username or password");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Where to next?" })).toBeVisible();
});

test("a chat reply streams in and is still there after a reload", async ({ page }) => {
  await signUp(page);
  await page.getByRole("textbox", { name: "Message" }).fill("Forts near Jaipur");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Fake guide answer about Forts near Jaipur")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Forts near Jaipur", exact: true }).click();
  await expect(page.getByText("Fake guide answer about Forts near Jaipur")).toBeVisible();
});

test("Discover suggests a place that can be turned into a trip", async ({ page }) => {
  await signUp(page);
  await page.getByRole("button", { name: "Discover" }).click();
  await page.getByRole("button", { name: "Suggest places" }).click();
  await page.getByRole("button", { name: "Plan this trip" }).click();
  await expect(page.getByLabel("Destination")).toHaveValue("Pushkar");
});

test("plan a trip, split an expense and pack", async ({ page }) => {
  await signUp(page);
  await planTrip(page);
  await expect(page.getByRole("link", { name: "Amber Fort" })).toBeVisible();

  await page.getByRole("tab", { name: "Budget" }).click();
  await page.getByLabel("Person name").fill("Ravi");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Ravi" })).toBeVisible();
  await page.getByLabel("Description").fill("Cab");
  await page.getByLabel("Amount in rupees").fill("500");
  await page.getByRole("button", { name: "Add expense" }).click();
  await expect(page.getByText(/Ravi pays .* ₹250/)).toBeVisible();

  await page.getByRole("tab", { name: "Packing" }).click();
  await page.getByRole("button", { name: "Suggest with AI" }).click();
  // The tick appears once the server has saved it.
  await page.getByRole("checkbox", { name: "Sunscreen" }).click();
  await expect(page.getByText("1 of 2 packed")).toBeVisible();

  await page.getByRole("tab", { name: "Map" }).click();
  await expect(page.locator(".leaflet-container")).toBeVisible();
});

test("a friend joins, votes and comments, and a public page hides private details", async ({ page, browser }) => {
  await signUp(page, newName("owner"));
  await planTrip(page);
  await page.getByRole("tab", { name: "Group" }).click();
  await page.getByRole("button", { name: "Create invite link" }).click();
  const invite = await page.getByLabel("Invite link").inputValue();

  const friendContext = await browser.newContext({ serviceWorkers: "block" });
  const friend = await friendContext.newPage();
  await signUp(friend, newName("friend"));
  await friend.goto(invite);
  await expect(friend.getByRole("heading", { name: "Jaipur getaway" })).toBeVisible();
  await friend.getByRole("button", { name: "Vote for Amber Fort" }).click();
  await friend.getByRole("button", { name: "Comments on Amber Fort" }).click();
  await friend.getByLabel("Comment", { exact: true }).fill("Sunrise please");
  await friend.getByRole("button", { name: "Post" }).click();
  await expect(friend.getByText("Sunrise please")).toBeVisible();

  // The owner's page notices the change by itself.
  await page.getByRole("tab", { name: "Plan" }).click();
  await expect(page.getByRole("button", { name: "Comments on Amber Fort" })).toHaveText("💬 1", { timeout: 15_000 });

  await page.getByRole("tab", { name: "Group" }).click();
  await page.getByRole("button", { name: "Publish" }).click();
  const link = await page.getByLabel("Public link").inputValue();
  const visitorContext = await browser.newContext({ serviceWorkers: "block" });
  const visitor = await visitorContext.newPage();
  await visitor.goto(link);
  await expect(visitor.getByText("Amber Fort")).toBeVisible();
  await expect(visitor.getByText("Sunrise please")).toHaveCount(0);

  await friendContext.close();
  await visitorContext.close();
});

test("on a phone the menu opens and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signUp(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Discover" }).click();
  await expect(page.getByRole("heading", { name: "Where should I go?" })).toBeVisible();
});

test.describe("offline", () => {
  test.use({ serviceWorkers: "allow" });

  test("a trip seen before opens without a connection", async ({ page, context }) => {
    await signUp(page);
    await planTrip(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText("Offline: showing the copy saved on this device.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Amber Fort" })).toBeVisible();
  });
});
