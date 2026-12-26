// Run after npm run build. Set CHROMIUM_PATH to use a system installation.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { preview } from "vite";

const html = await readFile("dist/index.html", "utf8");
const snapshot = JSON.parse(html.match(/id="project-data">([^<]+)/)[1]);
const projects = snapshot?.length ? snapshot : [
  { _id: "1", title: "Weather", domain: "Web Development", technologies: ["React"], description: "Forecasts" },
  { _id: "2", title: "Classifier", domain: "AI/ML", technologies: ["Python"], description: "Predictions" },
];
const server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
const errors = [];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--enable-unsafe-swiftshader"],
});

async function load(options, delayed = false) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(10000);
  page.on("pageerror", error => errors.push(error.message));
  let requests = 0;
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route("**/user/projects*", async route => {
    requests++;
    if (delayed) await gate;
    await route.fulfill({ json: { projects } });
  });
  if (delayed) {
    // Exercise a cold client load even when the build embedded a snapshot.
    await page.route(url, route => route.fulfill({
      contentType: "text/html",
      body: html.replace(/<div id="root">[\s\S]*?id="project-data">[^<]*<\/script>/, '<div id="root"></div>'),
    }));
  }
  if (delayed) {
    await page.addInitScript(() => {
      const prototype = WebGLRenderingContext.prototype;
      const draw = prototype.drawArrays;
      prototype.drawArrays = function (...args) {
        if (this.canvas.matches(".star-field") && document.querySelector(".signature-intro")) {
          window.paintedUnderSignature = true;
        }
        return draw.apply(this, args);
      };
    });
  }
  await page.goto(url);
  return { page, release, requests: () => requests };
}

async function verifySearch(page, section, term, selector, count) {
  const root = page.locator("#" + section);
  await root.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  const button = root.getByRole("button", { name: "Search " + section });
  if (section === "projects") {
    await page.evaluate(() => document.fonts.ready);
    const filter = await root.getByRole("button", { name: "AI/ML", exact: true }).boundingBox();
    const search = await button.boundingBox();
    const gap = search.x - filter.x - filter.width;
    assert(gap >= 0 && gap <= 14, `Search gap at ${page.viewportSize().width}px was ${gap}px`);
    assert(Math.abs(search.y + search.height / 2 - filter.y - filter.height / 2) <= 1);
  }
  const field = root.getByRole("searchbox");
  await button.click();
  assert(await field.evaluate(el => el === document.activeElement));
  await field.fill(term);
  assert.equal(await root.locator(selector).count(), count, section + " local results");
  const rect = await field.boundingBox();
  assert(rect.x >= 0 && rect.x + rect.width <= page.viewportSize().width);
  await field.fill("no-such-item-98765");
  assert.equal(await root.locator(selector).count(), 0);
  assert(await root.getByText("No " + section + " found").isVisible());
  await root.getByRole("button", { name: "Show all " + section }).click();
  assert.equal(await field.inputValue(), "");
  await field.press("Escape");
  assert.equal(await button.getAttribute("aria-expanded"), "false");
  assert(await button.evaluate(el => el === document.activeElement));
}

async function verifyEmail(page, section) {
  const trigger = page.locator(section + ' a[href^="mailto:"]');
  await trigger.tap();
  const dialog = page.getByRole("dialog", { name: "Email Soham" });
  await dialog.waitFor();
  const recipient = await dialog.locator("#email-address").innerText();
  const gmail = new URL(await dialog.getByRole("link", { name: "Open Gmail" }).getAttribute("href"));
  assert.equal(gmail.origin, "https://mail.google.com");
  assert.equal(gmail.searchParams.get("view"), "cm");
  assert.equal(gmail.searchParams.get("to"), recipient);
  const mail = dialog.getByRole("link", { name: "Open default mail app" });
  assert.equal(await mail.getAttribute("href"), `mailto:${recipient}`);
  assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.keyboard.press("Escape");
  assert(!await dialog.isVisible());
}

async function verifyExperience(page) {
  const cards = page.locator("#experience .role-card");
  const roles = cards.locator("section");
  assert(await cards.evaluateAll(nodes => nodes.length > 0 && nodes.every(card =>
    card.querySelector("h3") && card.querySelector("section") && !card.querySelector(":scope > ul")
  )), "Organizations should group roles without shared bullet lists");
  assert(await roles.evaluateAll(nodes => nodes.every(role =>
    role.querySelector("h4") && role.querySelector("p") && role.querySelector("ul:not([aria-label]) li")
  )), "Each role needs a heading, dates and its own responsibilities");

  const checkRole = async (title, work, otherWork) => {
    const role = roles.filter({ has: page.getByRole("heading", { name: title, exact: true }) });
    const text = await role.innerText();
    assert.match(text, work, title);
    assert.doesNotMatch(text, otherWork, title);
  };
  await checkRole("Lead of Web Development", /mentor/i, /quiz|voting/i);
  await checkRole("Member – Web Development", /leaderboards/i, /mentor/i);
  await checkRole("Member of Tech Team", /Apps Script/, /awareness campaigns/i);
  await checkRole("Student Volunteer", /community service/i, /Apps Script|RBAC/);
  await checkRole("Open Source Contributor", /OAuth/, /recruitment/i);
}

async function verifyActions(page) {
  const icons = page.locator("a.gleam-icon, .contact-link .gleam-icon");
  assert.equal(await icons.count(), 11, "Hero, contact and footer social links");
  assert(await icons.evaluateAll(nodes => nodes.every(node => {
    const style = getComputedStyle(node);
    return style.animationName === "gleam-orbit" && style.animationPlayState === "running";
  })), "Social icons must animate before hover");
  assert(await page.locator(".gleam").evaluateAll(nodes => nodes.every(node => {
    const style = getComputedStyle(node);
    return style.backgroundColor.startsWith("rgba(") && style.color === "rgb(241, 238, 229)";
  })), "Use translucent surfaces and light labels");
  const contact = page.locator(".contact-link").first();
  await contact.locator("span").hover();
  await page.waitForFunction(() => {
    const icon = document.querySelector(".contact-link .gleam-icon");
    return getComputedStyle(icon, "::before").getPropertyValue("--gleam-arc") === "18%";
  });
  await page.mouse.move(0, 0);
  const resume = page.locator("a[download]");
  assert.equal(await resume.evaluate(el => getComputedStyle(el).animationName), "gleam-orbit");
  await page.route("**/resume.pdf", route => route.fulfill({ status: 503 }), { times: 1 });
  await resume.click();
  await page.getByText("Retry download").waitFor();
  const [file] = await Promise.all([page.waitForEvent("download"), resume.click()]);
  assert.equal(await file.failure(), null);
  assert.equal(file.suggestedFilename(), "Soham-Lodh-Resume.pdf");
  await page.getByText("Download started").waitFor();

  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await resume.evaluate(el => getComputedStyle(el).animationName), "none");
  assert(await icons.evaluateAll(nodes => nodes.every(node => getComputedStyle(node).animationName === "none")));
  let open;
  const moduleGate = new Promise(resolve => { open = resolve; });
  await page.route("**/assets/ProjectBookReader-*.js", async route => {
    await moduleGate;
    await route.continue();
  });
  await page.locator(".book-actions button").first().click();
  await page.locator('.book-actions button:disabled[aria-busy="true"]').waitFor();
  open();
  await page.locator(".reader-close").click();
  await page.locator(".reader-overlay").waitFor({ state: "detached" });

  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
    configurable: true, value: { writeText: async () => { throw new Error("Access denied"); } },
  }));
  await page.locator('#contact a[href^="mailto:"]').click();
  await page.getByRole("button", { name: "Copy email address" }).click();
  const retry = page.getByRole("button", { name: "Retry copy" });
  await retry.waitFor();
  const recipient = await page.locator("#email-address").innerText();
  assert.equal(await page.evaluate(() => getSelection().toString()), recipient);
  await page.evaluate(() => { navigator.clipboard.writeText = async text => { window.copied = text; }; });
  await retry.click();
  await page.getByText("Address copied").waitFor();
  assert.equal(await page.evaluate(() => window.copied), recipient);
  await page.keyboard.press("Escape");

  // Hold the first submission to exercise duplicate submits. Never send real mail.
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const requests = [];
  await page.route("**/user/contact", async route => {
    requests.push(route.request().postDataJSON());
    const success = requests.length > 1;
    await gate;
    await route.fulfill({ json: { success, message: "Please retry" } });
  });
  const form = page.locator("#contact form");
  const submit = form.locator('button[type="submit"]');
  const draft = { name: "Test User", email: "test@example.com", message: "A test message" };
  for (const [name, value] of Object.entries(draft)) await form.locator(`[name="${name}"]`).fill(value);
  await submit.click();
  await form.locator('button:disabled[aria-busy="true"]').waitFor();
  await form.evaluate(el => el.requestSubmit());
  release();
  await form.getByRole("alert").waitFor();
  assert.deepEqual(requests, [draft]);
  assert.equal(await form.locator("textarea").inputValue(), draft.message);
  await form.getByRole("button", { name: "Try again" }).click();
  await form.getByText("Message sent").waitFor();
  assert.deepEqual(requests, [draft, draft]);
  assert.equal(await form.locator("textarea").inputValue(), "");
  await form.locator("textarea").fill("New message");
  assert.equal(await submit.innerText(), "Send Message");
}

try {
  const book = projects[0];
  const term = book.title.toLowerCase();
  const matches = projects.filter(p => term.split(/\s+/).every(word =>
    [p.title, p.domain, ...p.technologies].join(" ").toLowerCase().includes(word)));
  const cold = await load({ viewport: { width: 1024, height: 768 } }, true);
  const { page } = cold;
  await page.waitForSelector("[data-shelf-skeleton]", { state: "attached" });
  await page.waitForFunction(() => document.querySelector("#portfolio").inert);
  const stars = page.locator(".star-field");
  // The star field paints on a worker when OffscreenCanvas is available, so
  // wait for its first-frame acknowledgement alongside the main-thread hook.
  await page.waitForFunction(() => {
    const el = document.querySelector(".star-field");
    return el.width === innerWidth && (window.paintedUnderSignature || el.dataset.painted === "1");
  });
  await page.keyboard.press("Escape");
  await page.waitForSelector(".signature-intro", { state: "detached" });
  await page.addStyleTag({ content: ".handoff[data-reveal] > * { animation-play-state: paused !important }" });
  cold.release();
  await page.waitForSelector(".handoff-glint", { state: "attached" });
  assert.equal(await page.locator(".handoff-glint").count(), 2);
  assert.equal(await page.locator("[data-project-book]").count(), projects.length);
  assert(await page.locator(".handoff[data-reveal]").evaluateAll(nodes => nodes.every(node => {
    const [placeholder, content, glint] = node.children;
    const animations = [placeholder, content, glint].map(el => el.getAnimations()[0]);
    for (const a of animations) a.currentTime = a.effect.getTiming().duration / 2;
    const a = getComputedStyle(placeholder);
    const b = getComputedStyle(content);
    return a.maskImage !== b.maskImage && a.maskPosition === b.maskPosition &&
      a.maskPosition === getComputedStyle(glint).backgroundPosition;
  })));
  await page.evaluate(() => document.querySelectorAll(".handoff[data-reveal] > *")
    .forEach(el => el.getAnimations()[0].finish()));
  await page.waitForSelector(".handoff-placeholder", { state: "detached" });
  await verifySearch(page, "projects", term, "[data-project-book]", matches.length);
  await verifySearch(page, "certifications", "GOOGLE 2025", ".certificate-results li", 1);
  assert.equal(cold.requests(), 1);
  await page.close();
  console.log("Passed cold load, handoff and gallery search");

  const intro = await load({ viewport: { width: 1280, height: 800 } });
  const signature = intro.page.locator(".signature-intro");
  await intro.page.addStyleTag({ content:
    ".signature-intro.signed, .signed .pen-draw, .signature-intro.signed::after { animation-play-state: paused !important }"
  });
  // Sampling frame rates vary, so also verify every join geometrically.
  const continuous = await signature.evaluate(async el => {
    const paths = Array.from(el.querySelectorAll("#signature-ink path"));
    const joined = paths.slice(1).every((path, i) => {
      const a = paths[i].getPointAtLength(paths[i].getTotalLength());
      const b = path.getPointAtLength(0);
      return Math.hypot(a.x - b.x, a.y - b.y) < 0.01;
    });
    const nib = el.querySelector("[data-nib]");
    let drawing = false;
    let dimmed = false;
    while (!el.classList.contains("signed")) {
      const opacity = Number(nib.style.opacity);
      if (drawing && opacity < 1) dimmed = true;
      if (opacity === 1) {
        if (dimmed) return false;
        drawing = true;
      }
      await new Promise(requestAnimationFrame);
    }
    return joined && drawing;
  });
  assert(continuous, "The pen must stay down from the S to the final flick");
  const finish = await signature.evaluate(el => {
    const animations = el.getAnimations({ subtree: true });
    const timings = animations.filter(a => a.animationName.startsWith("intro-")).map(a => {
      const { delay, duration } = a.effect.getTiming();
      return [a.animationName, delay, duration];
    });
    for (const a of animations) a.currentTime = 499;
    const hold = [getComputedStyle(el).opacity, getComputedStyle(el, "::after").opacity];
    for (const a of animations) a.currentTime = 750;
    const overlap = [getComputedStyle(el).opacity, getComputedStyle(el, "::after").opacity];
    const ink = getComputedStyle(el.querySelector(".pen-draw")).opacity;
    return { timings, hold, overlap, ink };
  });
  assert.deepEqual(finish.timings.sort(), [["intro-dissolve", 500, 500], ["intro-flash", 500, 500]]);
  assert.deepEqual(finish.hold, ["1", "0"]);
  assert.equal(finish.ink, "0");
  assert(finish.overlap.every(value => Number(value) > 0 && Number(value) < 1));
  await signature.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => a.play()));
  await signature.waitFor({ state: "detached" });
  assert(await intro.page.locator("#portfolio").evaluate(el => !el.inert));
  const plates = await intro.page.locator(".book-cover [data-plate]").evaluateAll(nodes =>
    nodes.map(n => n.dataset.plate));
  assert.equal(new Set(plates).size, Math.min(10, projects.length));
  await verifyActions(intro.page);
  console.log("Passed action feedback, retries and reduced motion");
  await intro.page.close();
  console.log("Passed signature hold, overlapping flash and dissolve, and distinct project covers");

  const warm = await load({ reducedMotion: "reduce", hasTouch: true });
  await warm.page.waitForSelector(".signature-intro", { state: "detached" });
  await verifyExperience(warm.page);
  console.log("Passed experience grouping and role assignments");
  for (const [width, height] of [[320,568], [390,844], [844,390], [768,1024], [1024,768], [1440,900], [1920,1080]]) {
    await warm.page.setViewportSize({ width, height });
    assert(await warm.page.locator("#experience .role-card").evaluateAll(cards =>
      cards.every(card => card.scrollWidth <= card.clientWidth)), "Experience card overflow at " + width);
    await verifySearch(warm.page, "projects", term, "[data-project-book]", matches.length);
    await verifySearch(warm.page, "certifications", "postman", ".certificate-results li", 1);
    await verifyEmail(warm.page, "#contact");
    await verifyEmail(warm.page, "footer");
    assert(await warm.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log(`Passed ${width} × ${height}`);
  }
  assert.equal(warm.requests(), 1, "Typing must never issue API requests");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
