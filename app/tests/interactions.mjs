// Run with both production builds served locally. Never forward API writes.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const site = "http://127.0.0.1:4173";
const admin = "http://127.0.0.1:4174";
const projects = ["Atlas", "Orbit", "Nova"].map((title, i) => ({
  title,
  _id: "book-" + i,
  description: "A test project.",
  domain: i === 1 ? "AI/ML" : "Web Development",
  technologies: [i === 1 ? "Python" : "TypeScript"],
  githubLink: "https://example.com/",
  liveLink: "",
}));
const errors = [];
const writes = [];
let failSend = true;
async function setup(options = {}) {
  const p = await browser.newPage(options);
  p.setDefaultTimeout(6000);
  p.on("pageerror", (error) => errors.push(error.message));
  await p.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    if (req.method() === "GET") {
      if (path.endsWith("/user/projects"))
        return route.fulfill({ json: { success: true, projects } });
      if (path.endsWith("/admin/messages"))
        return route.fulfill({
          json: {
            success: true,
            messages: [
              {
                _id: "msg",
                name: "Tester",
                message: "Test",
                email: "test@example.com",
                createdAt: "2026-11-20",
                isRead: false,
              },
            ],
          },
        });
      if ([admin, site].includes(url.origin)) return route.continue();
      return route.abort();
    }
    writes.push([req.method(), path]);
    if (path.endsWith("/user/contact")) {
      await new Promise((resolve) => setTimeout(resolve, 550));
      if (failSend)
        return route.fulfill({
          status: 500,
          json: { message: "Please retry." },
        });
    }
    return route.fulfill({ json: { success: true } });
  });
  return p;
}
try {
  for (const small of [false, true]) {
    const p = await setup(
      small
        ? {
            viewport: { width: 360, height: 780 },
            hasTouch: true,
            isMobile: true,
            reducedMotion: "reduce",
          }
        : {},
    );
    await p.goto(site);
    await p.waitForFunction(
      () => document.querySelectorAll(".book-toggle").length === 3,
    );
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const theme = p.getByRole("switch");
    await theme.click();
    assert.equal(await theme.getAttribute("aria-checked"), "true");
    const menu = p.getByRole("button", {
      name: small ? "Navigation" : "More sections",
    });
    await menu.click();
    await p.locator(".dropdown").waitFor();
    await p.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    await p.locator(".actions .primary").click();
    if (small) {
      await p.getByLabel("Next project").click();
      await p.getByLabel("Previous project").click();
    }
    await p.locator(".liquid-heart").click();
    await p.reload();
    await p.waitForFunction(
      () => document.querySelectorAll(".book-toggle").length === 3,
    );
    assert.equal(await theme.getAttribute("aria-checked"), "true");
    const filter = (name) =>
      p.locator(".project-filters").getByText(name).click();
    await filter("Saved");
    assert.equal(await p.locator(".book-toggle").count(), 1);
    await p.locator(".liquid-heart").click();
    await p.getByText("Show all projects").click();
    await filter("AI/ML");
    assert.equal(
      await p.locator(".book-toggle").getAttribute("aria-label"),
      "Orbit",
    );
    await filter("All");
    await p.getByLabel("Search projects").click();
    const input = p.getByLabel("Project or technology");
    await input.fill("python");
    assert.equal(await p.locator(".book-toggle").count(), 1);
    await input.press("Escape");
    await p.locator(".book-toggle").first().press("ArrowRight");
    await p.getByText("More details").click();
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
    await p.getByRole("dialog").waitFor({ state: "detached" });
    await p.getByLabel("Your name").fill("Tester");
    await p.getByLabel("Your email").fill("tester@example.com");
    await p.getByLabel("Your message").fill("Testing form");
    failSend = true;
    await p.locator(".send").click();
    await p.locator('.send[aria-busy="true"]').waitFor();
    await p.getByRole("alert").waitFor();
    assert.equal(
      await p.getByLabel("Your message").inputValue(),
      "Testing form",
    );
    failSend = false;
    await p.locator(".send").click();
    await p.locator(".send").getByText("Message sent").waitFor();
    assert.equal(await p.getByLabel("Your message").inputValue(), "");
    console.log("Passed", small ? "mobile, reduced motion" : "desktop");
    await p.close();
  }
  const p = await setup({
    viewport: { width: 375, height: 760 },
    hasTouch: true,
  });
  await p.addInitScript(() =>
    localStorage.setItem("adminToken", "local-fixture"),
  );
  for (const page of ["projects", "messages"]) {
    await p.goto(admin + "/" + page);
    const button = p.getByRole("button", { name: /Hold for/ }).first();
    await button.waitFor();
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const n = writes.length;
    await button.click({ delay: 260 });
    await button.focus();
    await p.keyboard.down("Space");
    await p.keyboard.press("Escape");
    await p.keyboard.up("Space");
    await p.waitForTimeout(1300);
    assert.equal(writes.length, n);
    if (page === "projects") await button.click({ delay: 1400 });
    else await button.press("Space", { delay: 1400 });
    assert.equal(writes.length, n + 1);
    assert.equal(writes[n][0], "DELETE");
    assert.ok(
      writes[n][1].endsWith(
        page === "projects" ? "/delete-project/book-0" : "/messages/msg",
      ),
    );
    console.log("Passed cancellation and hold", page);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
