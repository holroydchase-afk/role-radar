// Browser tests: the real page on demo data, in headless Chromium.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import type { Browser } from "playwright";
import { buildDemo } from "../scripts/build-demo.mjs";
import { openDemo as open, openTab, openAdvanced } from "../scripts/browser.mjs";

let browser: Browser;
const openDemo = (opts = {}) => open(browser, { ...opts, file: "dist/test-demo.html" });
// RR-M4.3: Values/Culture, the score math, dates and the source moved from the card into its Details sheet.
// Opens Details for the first card matching `has` (or every card on the tab) and returns each sheet's text.
async function detailsText(page: import("playwright").Page, has?: string, sel = "#detailsSheet"): Promise<string[]> {
  const cards = has ? page.locator("#view article.job", { hasText: has }).first() : page.locator("#view article.job");
  const n = has ? 1 : await cards.count(), out: string[] = [];
  for (let i = 0; i < n; i++) {
    await (has ? cards : cards.nth(i)).locator("button[data-details]").click();
    await page.locator("#detailsSheet").waitFor({ state: "visible" });
    out.push(...(await page.locator(sel).allInnerTexts()));
    await page.keyboard.press("Escape");
  }
  return out;
}

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

test("every tab renders on demo data without errors", async () => {
  const { page, errors } = await openDemo();
  for (const id of ["home", "inbox", "pipeline", "all", "people", "criteria", "watch", "filters"]) {
    await openTab(page, id);
    assert.ok((await page.locator("#view").innerText()).trim().length > 0, id);
  }
  assert.deepEqual(errors, []);
  await page.close();
});

test("demo pages say they are demo data", async () => {
  const { page } = await openDemo();
  // Issue #62: the Demo bar replaced the #demoNote chip.
  assert.ok(await page.getByRole("region", { name: "Demo" }).isVisible());
  await page.close();
});

test("the filter bar keeps its styles (stray <style> tag fixed)", async () => {
  const { page } = await openDemo();
  await page.click("#tab-inbox");
  // RR-DS: content sits on the plain page, so the bar's style is its divider line, not a grey box.
  const line = await page.evaluate(() => getComputedStyle(document.querySelector(".fbar")!).borderBottomWidth);
  assert.notEqual(line, "0px");
  await page.close();
});

test("Details explains each score with the criteria rules", async () => {
  const { page } = await openDemo();
  await page.click("#tab-all");
  const lines = await detailsText(page, undefined, "#detailsSheet .why-score");
  assert.ok(lines.length >= 10);
  // UX-H2-R2: the groups add up to the tile, then one line per group with its parts.
  assert.ok(lines.some((l) => /^Fit 45 \+ Values 45 \+ Culture 0 = 90$/.test(l)), lines.join("\n"));
  assert.ok(lines.some((l) => /^Fit: experience 35 \+ pay 10\b/.test(l)), lines.join("\n"));
  assert.ok(lines.some((l) => /^Values: sector 45\b/.test(l)), lines.join("\n"));
  assert.ok(!lines.some((l) => /scan said/.test(l)), "demo scores match the rules");
  await page.close();
});
test("digest preview re-ranks live as the criteria are edited", async () => {
  const { page } = await openDemo();
  await openTab(page, "criteria");
  await openAdvanced(page); // UX-R5: the editor is folded under Advanced
  const first = () => page.locator("#digestPreview li").first().innerText();
  assert.match(await first(), /Gridlark.*\n.*dream role/, "a dream-role anchor tops the digest");
  const text = await page.locator("#critText").inputValue();
  // Make fintech the top priority, with no dream-role bonus, and watch it move up.
  const edited = text.replace(/(- id: fintech\n(?:.*\n)*?\s+weight: )1/, "$13").replace(/bonus: 15/, "bonus: 0");
  assert.notEqual(edited, text);
  await page.locator("#critText").fill(edited);
  await page.waitForFunction(() => /Ledgerly/.test(document.querySelector("#digestPreview li")?.textContent || ""));
  assert.match(await first(), /Ledgerly/);
  await page.close();
});

test("alerts preview lists the rules and updates live as the criteria are edited", async () => {
  const { page, errors } = await openDemo();
  await openTab(page, "criteria");
  await openAdvanced(page); // UX-R5: the editor is folded under Advanced
  const preview = () => page.locator("#alertsPreview").innerText();
  assert.match(await preview(), /recruiter or hiring manager emails or replies: alert right away/);
  assert.match(await preview(), /scoring 85\+: alert right away/);
  const text = await page.locator("#critText").inputValue();
  const edited = text.replace("min_score: 85, level: loud", "min_score: 70, level: off");
  assert.notEqual(edited, text);
  await page.locator("#critText").fill(edited);
  await page.waitForFunction(() => /scoring 70\+: do nothing/.test(document.querySelector("#alertsPreview")?.textContent || ""));
  assert.deepEqual(errors, []);
  await page.close();
});

test("non-http links from scan data are not clickable", async () => {
  const html = buildDemo().replace("https://example.com/jobs/sunfield-utility-data", "javascript:alert(1)");
  const { page } = await openDemo({ html });
  await page.click("#tab-all");
  assert.equal(await page.locator('a[href^="javascript:"]').count(), 0);
  await page.close();
});

test("criteria tab explains itself when the YAML reader can't load", async () => {
  const { page } = await openDemo({ blockYaml: true });
  await openTab(page, "criteria");
  assert.match(await page.locator("#view").innerText(), /YAML reader didn't load/);
  await page.close();
});

test("no horizontal scroll at phone width", async () => {
  const { page } = await openDemo({ width: 390 });
  for (const id of ["inbox", "people", "criteria"]) {
    await openTab(page, id);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(over <= 0, `${id} overflows by ${over}px`);
  }
  await page.close();
});

test("the search box stays inside the filter bar", async () => {
  const { page } = await openDemo({ query: "?tab=inbox" });
  const [bar, box] = await Promise.all([page.locator("#fbar").boundingBox(), page.locator("#q").boundingBox()]);
  assert.ok(box!.x + box!.width <= bar!.x + bar!.width, `search ends at ${box!.x + box!.width}, bar at ${bar!.x + bar!.width}`);
  await page.close();
});

test("recruiter details are hidden until the viewer shows them", async () => {
  const seed = JSON.parse(readFileSync(new URL("../demo/seed.json", import.meta.url), "utf8"));
  const recs = Object.values<{ name: string; company: string; lastNote?: string }>(seed.recruiters);
  const { page, errors } = await openDemo();
  // Rendered markup and text only: the demo build also embeds the seed in a script tag.
  const shown = () => page.evaluate(() => document.querySelector<HTMLElement>("#app, main, body")!.innerText + document.querySelector("#view")!.innerHTML);
  await openTab(page, "people");
  let html = await shown();
  for (const r of recs) {
    assert.ok(!html.includes(r.name), `name visible: ${r.name}`);
    if (r.lastNote) assert.ok(!html.includes(r.lastNote), "note visible");
  }
  assert.equal(await page.locator("#view a[href*='mail']").count(), 0);
  assert.ok(await page.locator("#view").getByText(recs[0].company).first().isVisible());

  await page.click("#recPrivacy");
  html = await shown();
  for (const r of recs) assert.ok(html.includes(r.name), `name missing: ${r.name}`);

  // The choice is remembered for this viewer.
  await page.reload();
  await page.waitForSelector(".job");
  await openTab(page, "people");
  assert.ok((await shown()).includes(recs[0].name));
  await page.click("#recPrivacy");
  assert.ok(!(await shown()).includes(recs[0].name));
  assert.deepEqual(errors, []);
  await page.close();
});

test("on a phone, filters fold away behind one button", async () => {
  const { page } = await openDemo({ width: 390, height: 844 });
  await page.click("#tab-inbox");
  assert.ok(await page.locator("#q").isVisible());
  assert.ok(!(await page.locator("#fv-lane").isVisible()));
  const firstCard = (await page.locator(".job").first().boundingBox())!;
  assert.ok(firstCard.y < 844, `first card starts below the fold at ${firstCard.y}`);
  await page.click("#ftoggle");
  assert.ok(await page.locator("#fv-lane").isVisible());
  await page.close();
});

// Superseded by RR-UX4-1 (2026-10-28): filters fold behind the toggle at every width. The toggle still opens them.
test("on a wide screen, filters fold behind the toggle and open on demand", async () => {
  const { page } = await openDemo({ width: 1100, query: "?tab=inbox" });
  assert.ok(await page.locator("#ftoggle").isVisible());
  assert.ok(!(await page.locator("#fv-lane").isVisible()));
  await page.click("#ftoggle");
  assert.ok(await page.locator("#fv-lane").isVisible());
  await page.close();
});

test("Details shows Values and Culture badges with a reason", async () => {
  const { page, errors } = await openDemo();
  await page.click("#tab-all");
  const card = async (co: string) => (await detailsText(page, co, "#detailsSheet .fitr"))[0];
  assert.match(await card("Sunfield Energy"), /Values\s+Great[\s\S]*Culture\s+Great/i);
  assert.match(await card("Ledgerly"), /Values\s+Neutral[\s\S]*Culture\s+Good[\s\S]*but launch crunch risk/i);
  assert.match(await card("Pebblepay"), /Culture\s+No/i);
  assert.match(await card("Orbitline"), /rated up after research/);
  assert.match(await card("Gridlark"), /Unrated[\s\S]*Not checked yet/i);
  assert.deepEqual(errors, []);
  await page.close();
});
// Since RR-FS (2026-10-30) Values and Culture are quick chips ("good or better"), not dropdowns.
test("Values and Culture filters narrow the list", async () => {
  const { page } = await openDemo({ width: 1100 });
  await page.click("#tab-all");
  await page.click('#fbar [data-chip="culture"]');
  await page.waitForFunction(() => document.querySelectorAll<HTMLElement>("article.job").length === 2);
  const cos = await page.locator("article.job .co").allTextContents();
  assert.deepEqual(cos.sort(), ["Ledgerly", "Sunfield Energy"]);
  await page.click('#fbar [data-chip="values"]');
  await page.waitForFunction(() => document.querySelectorAll<HTMLElement>("article.job").length === 1);
  await page.close();
});

test("the Criteria tab explains the fit ratings", async () => {
  const { page } = await openDemo();
  await openTab(page, "criteria");
  const card = page.locator("div.ccard", { has: page.locator("h2", { hasText: "Fit ratings" }) });
  assert.match(await card.innerText(), /\+2\s+calm pace/);
  assert.match(await card.innerText(), /−1\s+launch crunch risk/);
  // SET-1: the Search settings card replaced "At a glance"; home state CO with the planned move to UT still shows.
  assert.equal(await page.locator("#settings").getByLabel("Home state").inputValue(), "CO");
  assert.match(await page.locator("#set-more").innerText(), /Moving to UT/);
  await page.close();
});

// Preview panel: the description the scan stored with the role (RR-M4.3: nothing is fetched from the board).
test("clicking a role opens its description in a side panel on wide screens", async () => {
  const { page, errors } = await openDemo({ width: 1300, height: 900 });
  await page.click("#tab-all");
  const card = page.locator(".job", { hasText: "Ledgerly" });
  await card.locator("h2 a").click();
  const panel = page.locator("#preview");
  await panel.locator("#pvBody li").first().waitFor();
  assert.match(await panel.locator("#pvTitle").innerText(), /Checkout/);
  assert.match(await panel.innerText(), /Own checkout conversion end to end/);
  assert.match(await panel.innerText(), /Sample description written for this demo/);
  const pb = (await panel.boundingBox())!, cb = (await card.boundingBox())!;
  assert.ok(pb.x > cb.x + cb.width - 1, "panel sits to the right of the list");
  assert.equal(Math.round(pb.y), 0);
  assert.ok(await card.evaluate((el) => el.classList.contains("sel")));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), 0);
  // Another stored description replaces it.
  await page.locator(".job", { hasText: "Gridlark" }).locator("button[data-details]").click();
  await page.locator("#detailsSheet").getByRole("button", { name: "Preview posting" }).click(); // UX-H2-R3: Preview lives in Details
  await page.waitForFunction(() => /Virtual Power Plants/.test(document.querySelector("#pvTitle")?.textContent!) && /three product teams/.test(document.querySelector("#pvBody")?.textContent || ""));
  await page.keyboard.press("Escape");
  assert.ok(await panel.isHidden());
  assert.deepEqual(errors, []);
  await page.close();
});
test("Gmail import: finds recruiters, skips known ones and job boards, adds only the picked", async () => {
  const { page, errors } = await openDemo();
  await openTab(page, "people");
  await page.click("#recPrivacy");
  await page.locator("details.gmail summary").click();
  await page.click("#gmFind");
  await page.waitForSelector(".gmlist");
  const rows = await page.locator(".gmlist li").allInnerTexts();
  assert.equal(rows.length, 4, rows.join("\n"));
  assert.ok(!rows.some((r) => /Ledgerly|ashby/i.test(r)), "job board mail skipped");
  assert.match(rows.find((r) => /Jordan Reyes/.test(r))!, /already added/);
  // The long thread was read in full, so the last contact is the newest email, not the preview's.
  const riley = rows.find((r) => /Riley Chen/.test(r))!;
  const d = new Date(Date.now() - 2 * 864e5);
  assert.match(riley, new RegExp(d.toLocaleDateString(undefined, { month: "short" }) + "\\s+" + d.getDate()));
  // Only read-only Gmail tools were called.
  const tools = await page.evaluate(() => window.__RR_MCP_CALLS__.map((c) => c.tool));
  assert.deepEqual([...new Set(tools)].sort(), ["batch_get_threads", "search_threads"]);
  // Untick the friend, add the other two.
  await page.locator(".gmlist li", { hasText: "Taylor Morgan" }).locator("input").uncheck();
  assert.match(await page.locator("#gmAdd").innerText(), /Add 2 recruiters/);
  await page.click("#gmAdd");
  await page.waitForFunction(() => document.querySelectorAll<HTMLElement>(".rec").length === 7);
  const list = await page.locator(".list").innerText();
  assert.match(list, /Riley Chen/);
  assert.match(list, /Avery Brooks/);
  assert.doesNotMatch(list, /Taylor Morgan/);
  assert.match(list, /NORTHSTAR TALENT[\s\S]*AGENCY/i);
  assert.deepEqual(errors, []);
  await page.close();
});

test("roles without a stored description have no Preview; Details offers the posting instead (UX-H-R7)", async () => {
  const { page } = await openDemo({ width: 1300 });
  await page.click("#tab-all");
  for (const co of ["Carbonmark", "Watermark Climate"]) {
    const card = page.locator(".job", { hasText: co });
    assert.equal(await card.getByRole("button", { name: "Preview" }).count(), 0, `${co}: no Preview`);
    await card.locator("button[data-details]").click();
    // Demo roles are made up, so Details offers "Sample posting" instead of linking to example.com (RR-P1-2).
    const sheet = page.locator("#detailsSheet");
    assert.equal(await sheet.locator('a[href*="example.com"]').count(), 0);
    assert.equal(await sheet.getByRole("button", { name: "Sample posting" }).count(), 1);
    assert.equal(await sheet.getByRole("button", { name: "Preview posting" }).count(), 0, `${co}: no Preview posting without a stored description`);
    await page.keyboard.press("Escape");
  }
  await page.close();
});
test("on a phone the preview is a full-screen sheet that closes back to the card", async () => {
  const { page, errors } = await openDemo({ width: 390, height: 844 });
  await page.click("#tab-all");
  await page.locator(".job", { hasText: "Ledgerly" }).locator("button[data-details]").click();
  await page.locator("#detailsSheet").getByRole("button", { name: "Preview posting" }).click(); // UX-H2-R3: Preview lives in Details
  const panel = page.locator("#preview");
  await panel.locator("#pvBody").waitFor();
  const b = (await panel.boundingBox())!;
  assert.deepEqual([b.x, b.y, b.width, b.height].map(Math.round), [0, 0, 390, 844]);
  assert.equal(await page.evaluate(() => document.activeElement!.id), "pvClose");
  assert.ok(await panel.locator("#pvBody").evaluate((el) => el.scrollWidth <= el.clientWidth));
  await page.click("#pvClose");
  assert.ok(await panel.isHidden());
  assert.equal(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.details), "greenhouse-1005", "focus is back on the card's Details button");
  assert.deepEqual(errors, []);
  await page.close();
});

test("Gmail import explains a missing connector instead of failing silently", async () => {
  const seed = JSON.parse(readFileSync(new URL("../demo/seed.json", import.meta.url), "utf8"), (k, v) => (typeof v === "string" && v.startsWith("@file:") ? readFileSync(new URL("../" + v.slice(6), import.meta.url), "utf8") : v));
  seed.gmail.error = "server_not_connected";
  const { page } = await openDemo({ html: buildDemo({ seed }) });
  await openTab(page, "people");
  await page.click("#recPrivacy");
  await page.locator("details.gmail summary").click();
  await page.click("#gmFind");
  assert.match(await page.locator("details.gmail .err").innerText(), /Add the Gmail connector/);
  await page.close();

  delete seed.gmail;
  const { page: p2 } = await openDemo({ html: buildDemo({ seed }) });
  await openTab(p2, "people");
  await p2.click("#recPrivacy");
  await p2.locator("details.gmail summary").click();
  assert.match(await p2.locator("details.gmail").innerText(), /works when this page is open in Claude/);
  await p2.close();
});

test("Gmail status check suggests pipeline updates and saves only the ticked ones", async () => {
  const { page, errors } = await openDemo();
  await page.click("#tab-pipeline");
  await page.locator("details.gmail-status summary").click();
  await page.click("#gsFind");
  await page.waitForSelector("details.gmail-status .gmlist");
  const rows = await page.locator("details.gmail-status .gmlist li").allInnerTexts();
  assert.equal(rows.length, 3, rows.join("\n"));
  assert.match(rows.find((r) => /Brightwell/.test(r))!, /Applied\s*→\s*Rejected/i);
  assert.match(rows.find((r) => /Pebblepay/.test(r))!, /Screen\s*→\s*Interviewing/i);
  assert.match(rows.find((r) => /HelioHome/.test(r))!, /Applying\s*→\s*Applied/i);
  assert.ok(!rows.some((r) => /Watermark/.test(r)), "an email from before the role was tracked is ignored");
  assert.ok(!rows.some((r) => /Ledgerly|Sunfield/.test(r)), "roles outside the pipeline are left alone");
  // The search named the pipeline companies and used only read-only tools.
  const calls = await page.evaluate(() => window.__RR_MCP_CALLS__);
  assert.match(calls[0].input.query, /"pebblepay"/);
  assert.deepEqual([...new Set(calls.map((c) => c.tool))].sort().filter((t) => t !== "batch_get_threads"), ["search_threads"]);
  // Leave Pebblepay alone, update the other two.
  await page.locator("details.gmail-status .gmlist li", { hasText: "Pebblepay" }).locator("input").uncheck();
  assert.match(await page.locator("#gsApply").innerText(), /Update 2 roles/);
  await page.click("#gsApply");
  await page.waitForFunction(() => document.querySelectorAll<HTMLElement>("details.gmail-status .gmlist li").length === 1);
  const jobs = await page.evaluate(async () => {
    const db = await window.claude.use("db");
    const get = async (id: string) => (await db.doc("jobs/" + id).get()).data()!;
    return { bw: await get("greenhouse-1007"), hh: await get("manual-heliohome-sr-pm"), pp: await get("ashby-1008") };
  });
  assert.equal(jobs.bw.status, "rejected");
  assert.match(jobs.bw.statusAt, /^\d{4}-\d{2}-\d{2}$/, "status date is the email's date");
  assert.equal(jobs.bw.statusEmail.subject, "Update on your application");
  assert.equal(jobs.hh.status, "applied");
  assert.equal(jobs.hh.appliedAt, jobs.hh.statusAt);
  assert.ok(jobs.hh.followUpDue);
  assert.equal(jobs.pp.status, "screen", "unticked role unchanged");
  assert.deepEqual(errors, []);
  await page.close();
});

test("Gmail status check is not on the public demo", async () => {
  const { page } = await openDemo({ html: buildDemo({ publicDemo: true }) });
  await page.click("#tab-pipeline");
  assert.equal(await page.locator("details.gmail-status").count(), 0);
  await page.close();
});

test("Gmail import is hidden while recruiter details are hidden", async () => {
  const { page } = await openDemo();
  await openTab(page, "people");
  assert.equal(await page.locator("details.gmail").count(), 0);
  await page.close();
});

test("the Watchlist shows board health from the last scan", async () => {
  const { page, errors } = await openDemo();
  await openTab(page, "watch");
  const strip = page.locator(".health");
  const t = await strip.innerText();
  assert.match(t, /Boards: 7\/9 read \(solar\/climate 4\/5\)/);
  assert.match(t, /full scan/); // RR-UX-13 plain words
  assert.ok(await strip.evaluate((el) => el.classList.contains("low")), "80% priority coverage is flagged");
  assert.equal(await strip.locator(".hchip.bad").first().getAttribute("title"), "404 from board API (demo)");
  assert.match(t, /Orbitline moved its job board \(Greenhouse → Lever\)/);
  const dot = async (co: string) => (await page.locator(".row", { hasText: co }).locator(".hdot").getAttribute("class"))!;
  assert.match(await dot("Sunfield Energy"), /green/);
  assert.match(await dot("Gridlark"), /amber/);
  assert.match(await dot("Watermark Climate"), /red/);
  assert.match(await dot("Copperleaf Insurance"), /grey/);
  assert.equal(await page.locator(".row", { hasText: "QuickCash" }).locator(".hdot").count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test("public demo: radar only, no resume or recruiter tools anywhere", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page, errors } = await openDemo({ html });
  assert.equal(await page.locator('#moreSheet [data-tab="people"]').count(), 0, "no Recruiters tab");
  for (const id of ["home", "inbox", "pipeline", "ruled", "all", "criteria", "watch", "filters"]) {
    await openTab(page, id);
    const text = await page.locator("#view").innerText();
    assert.doesNotMatch(text, /resume|intake/i, `${id} mentions resume tooling`);
    assert.equal(await page.locator("#view .apply").count(), 0, `${id} has an Apply button`);
  }
  await page.click("#tab-all");
  assert.match(await page.locator("#lede").innerText(), /my own call/);
  for (const t of await detailsText(page)) assert.doesNotMatch(t, /resume|intake/i, "Details mentions resume tooling");
  assert.match((await detailsText(page, "Sunfield", "#detailsSheet .why-score")).join("\n"), /Values: sector/);
  await openTab(page, "filters");
  assert.equal(await page.locator("#cCmd, #cInstr").count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test("public demo with ?full shows the resume and recruiter tools", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page, errors } = await openDemo({ html, query: "?full" });
  assert.equal(await page.locator('#moreSheet [data-tab="people"]').count(), 1);
  await page.click("#tab-all");
  assert.ok((await page.locator("#view .apply").count()) > 0);
  await openTab(page, "filters");
  assert.equal(await page.locator("#cCmd, #cInstr").count(), 2);
  await openTab(page, "people");
  assert.match(await page.locator("#view").innerText(), /Show details/);
  assert.deepEqual(errors, []);
  await page.close();
});

test("a remembered Recruiters tab falls back to the default tab (Home since RR-M4.4) in the public demo", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page } = await openDemo({ html, query: "?full" });
  await openTab(page, "people");
  await page.goto(page.url().split("?")[0]);
  await page.waitForSelector("#tab-home");
  assert.equal(await page.locator("#tab-home").getAttribute("aria-selected"), "true");
  assert.equal(await page.locator("#view article.job.rec").count(), 0, "no recruiter cards");
  await page.close();
});

test("public demo says what it is and links back to the portfolio in the first screen (RR-P0-1)", async () => {
  const html = buildDemo({ publicDemo: true });
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    for (const query of ["", "?full"]) {
      const { page, errors } = await openDemo({ html, width, height, query });
      // Issue #62: the way back is the Demo bar's "← Portfolio" link; the old #showcase strip (and its
      // "More of my work" link to the portfolio home) is gone, so only one demo mark remains.
      const back = page.getByRole("region", { name: "Demo" }).locator('a[href="https://chaseholroyd.com/role-radar.html"]').first();
      assert.ok(await back.isVisible(), `back link ${width} ${query}`);
      const box = await back.boundingBox();
      assert.ok(box && box.y + box.height <= height, `back link in first screen at ${width}`);
      const lede = page.locator("#lede");
      assert.ok(await lede.isVisible());
      assert.match(await lede.innerText(), /job-search radar I built/);
      const lb = (await lede.boundingBox())!;
      assert.ok(lb.y + lb.height <= height, `lede in first screen at ${width}`);
      assert.deepEqual(errors, []);
      await page.close();
    }
  }
});

test("the app outside the public demo has no showcase bar", async () => {
  const { page } = await openDemo();
  assert.ok(!(await page.locator("#showcase").isVisible()));
  assert.ok(!(await page.locator("#lede").isVisible()));
  await page.close();
});

test("public demo says 'my own call' once, not on every card (RR-P2-1)", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page } = await openDemo({ html });
  await page.click("#tab-all");
  assert.doesNotMatch(await page.locator("#view").innerText(), /my own call/);
  assert.match(await page.locator("#lede").innerText(), /my own call/);
  await page.close();
});

test("a role added on Pipeline shows up right away (RR-P1-1)", async () => {
  const { page, errors } = await openDemo();
  await page.click("#tab-pipeline");
  await page.locator("#addRole summary").click();
  await page.fill("#aj-co", "Quillfern Labs");
  await page.fill("#aj-ti", "Senior PM, Test Role");
  await page.locator("#addJob button[type=submit]").click();
  await page.waitForFunction(() => /Quillfern Labs/i.test(document.querySelector<HTMLElement>("#view")!.innerText), null, { timeout: 2000 });
  assert.deepEqual(errors, []);
  await page.close();
});

test("a company added to the watchlist shows up right away (RR-P1-1)", async () => {
  const { page } = await openDemo();
  await openTab(page, "watch");
  await page.fill("#coName", "Quillfern Labs");
  await page.fill("#coSlug", "quillfern");
  await page.locator("#addCo button[type=submit]").click();
  await page.waitForFunction(() => /Quillfern Labs/i.test(document.querySelector<HTMLElement>("#view")!.innerText), null, { timeout: 2000 });
  await page.close();
});

test("a recruiter added on ?full shows up right away (RR-P1-1)", async () => {
  const { page } = await openDemo();
  await openTab(page, "people");
  await page.click("#recPrivacy");
  const form = page.locator("#addRec");
  if (!(await form.isVisible())) await page.locator("details:has(#addRec) summary").click();
  await page.fill("#ar-n", "Quill Fernsby (demo)");
  await page.fill("#ar-c", "Quillfern Labs");
  await form.locator("button[type=submit]").click();
  await page.waitForFunction(() => /Quill Fernsby/i.test(document.querySelector<HTMLElement>("#view")!.innerText), null, { timeout: 2000 });
  await page.close();
});

test("demo roles have no example.com links; 'Sample posting' explains itself (RR-P1-2)", async () => {
  const { page, errors } = await openDemo();
  await page.click("#tab-all");
  assert.equal(await page.locator('a[href*="example.com"]').count(), 0);
  await page.locator("#view article.job").first().locator("button[data-details]").click();
  assert.equal(await page.locator('#detailsSheet a[href*="example.com"]').count(), 0);
  const btn = page.locator("#detailsSheet button", { hasText: "Sample posting" });
  await btn.click();
  assert.match(await page.locator("#toast").innerText(), /made-up role/);
  assert.deepEqual(errors, []);
  await page.close();
});

test("a stored description's HTML is sanitized before it is shown", async () => {
  const seed = JSON.parse(readFileSync(new URL("../demo/seed.json", import.meta.url), "utf8"));
  const evil = `<p onclick="window.__x=1">Real words <b>stay</b>.</p><script>window.__x=2<\/script><img src=x onerror="window.__x=3"><a href="javascript:window.__x=4">bad link</a><a href="https://example.com/benefits">good link</a><style>body{display:none}</style><iframe src="https://example.com"></iframe>`;
  seed.jobs["greenhouse-777"] = { company: "Acme", title: "Senior Product Manager", ats: "greenhouse", source: "greenhouse", status: "new", firstSeen: "@t-1", url: "https://job-boards.greenhouse.io/acmetest/jobs/777", descriptionHtml: evil };
  const { page, errors } = await openDemo({ html: buildDemo({ seed }), width: 1300, ready: "#view" });
  await page.click("#tab-all");
  await page.locator(".job", { hasText: "Acme" }).locator("button[data-details]").click();
  await page.locator("#detailsSheet").getByRole("button", { name: "Preview posting" }).click(); // UX-H2-R3: Preview lives in Details
  await page.locator("#pvBody b").waitFor();
  const body = page.locator("#pvBody");
  assert.match(await body.innerText(), /Real words stay\./);
  assert.equal(await body.locator("script, img, style, iframe, [onclick]").count(), 0);
  assert.equal(await body.locator("a").first().getAttribute("href"), null);
  assert.equal(await body.locator("a").nth(1).getAttribute("rel"), "noopener noreferrer");
  await body.locator("p").click();
  assert.equal(await page.evaluate(() => window.__x), undefined);
  assert.deepEqual(errors, []);
  await page.close();
});

// RR-M4.3: the Experience chip became the Fit sub-score under the title; its label still names what it rates.
test("RR-UX-1 the Fit part beside the score names what it rates (experience), so 90 + Fit never reads as a contradiction", async () => {
  const { page } = await openDemo();
  await page.click("#tab-all");
  const labels = await page.locator('#view .subscores [data-part="fit"]').evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") || ""));
  assert.ok(labels.length >= 10);
  for (const l of labels) assert.match(l, /^Fit -?\d+ of 60(, (Strong|Partial|Stretch))?$/);
  assert.ok(labels.some((l) => /Strong$/.test(l)) && labels.some((l) => /Partial$/.test(l)));
  assert.match((await page.locator("#view .score").first().getAttribute("title"))!, /Criteria score, 0.100/);
  assert.equal(await page.locator('#fbar [data-chip="strong"]').innerText(), "Strong fit");
  await page.close();
});
test("header new count agrees with the New tab (RR-P1-4)", async () => {
  // RR-M4.1: the header is `Scan <time> · N new`; the board count moves to Home (M4.4), so only the New half stays here.
  const { page } = await openDemo();
  const line = await page.locator("#scanLine").innerText();
  const [, fresh] = /· (\d+) new\b/.exec(line) || [];
  assert.ok(fresh, line);
  const newCount = await page.locator("#tab-inbox .n").innerText();
  assert.equal(fresh, newCount.trim(), "new matches = New tab");
  assert.doesNotMatch(line, /demo data/i, "the badge already says demo");
  assert.equal(await page.locator("#scanLine .mono").count(), 0, "one font in the scan line (RR-P2-2)");
  await page.close();
});

test("light theme chips meet 4.5:1 contrast (RR-P1-5)", async () => {
  const { page } = await openDemo();
  const ratio = await page.evaluate(() => {
    const lum = (c: string) => { const v = c.match(/\d+/g)!.slice(0, 3).map((x: any) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const r = (el: Element | null) => { const s = getComputedStyle(el!); const a = lum(s.color), b = lum(s.backgroundColor); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
    // RR-M4.3: the Experience chip (.fit-strong) is gone; its Fit sub-score is checked in tests/card.test.ts CARD-4.
    // Issue #62: the #demoNote chip is gone; the Demo bar's contrast is checked in tests/demo-bar.test.ts DEMO-BAR-6.
    return { score: r(document.querySelector(".score.hi")) };
  });
  for (const [k, v] of Object.entries(ratio)) assert.ok(v >= 4.5, `${k} ${v.toFixed(2)}`);
  await page.close();
});

test("phone controls are at least 44px tall (RR-P1-6)", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page } = await openDemo({ html, width: 390, height: 844 });
  for (const id of ["inbox", "pipeline", "watch", "filters"]) {
    await openTab(page, id);
    if (id === "pipeline") await page.locator("#addRole summary").click();
    const small = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("button, a.btn, select, input:not([type=checkbox]):not([type=radio]), [role=tab], section[aria-label=Demo] a, summary")]
      .filter((el) => el.offsetParent !== null)
      .map((el): [string, number] => [el.id || el.textContent!.trim().slice(0, 20), Math.round(el.getBoundingClientRect().height)])
      .filter(([, h]) => h < 44));
    assert.deepEqual(small, [], id);
  }
  await page.close();
});

test("public demo inlines js-yaml without a dangling sourceMappingURL (RR-P2-9b)", () => {
  const html = buildDemo({ publicDemo: true });
  assert.doesNotMatch(html, /sourceMappingURL=js-yaml/, "the .map file is not shipped, so the comment would 404");
});

test("public demo works with the CDN blocked: js-yaml is inlined (RR-P2-9)", async () => {
  const html = buildDemo({ publicDemo: true });
  assert.doesNotMatch(html, /cdnjs\.cloudflare\.com\/ajax\/libs\/js-yaml/);
  // The js-yaml version package.json pins exact is the one installed, and its inlined <script> opens with the MIT notice.
  const pinned = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).dependencies["js-yaml"];
  assert.match(pinned, /^\d+\.\d+\.\d+$/, "js-yaml must be pinned to an exact version");
  const installed = JSON.parse(readFileSync(new URL("../node_modules/js-yaml/package.json", import.meta.url), "utf8")).version;
  assert.equal(installed, pinned);
  const v = pinned.replace(/\./g, "\\.");
  assert.match(html, new RegExp(`<script>/\\*! js-yaml ${v} https://github\\.com/nodeca/js-yaml @license MIT \\*/\\n(?:!function|\\(function)`));
  const { page, errors } = await openDemo({ html, blockYaml: true });
  await openTab(page, "criteria");
  assert.ok((await page.locator("#digestPreview li").count()) > 0);
  assert.deepEqual(errors, []);
  await page.close();
});

// RR-M4.3 (UX-H-R7): Preview no longer fetches from the board, so "a board that can't be reached falls back to the
// posting link" was dropped with that feature. Details always offers Open posting.
// RR-M4.3: the source moved from the card's meta line into Details ("Found via Greenhouse").
test("Details names sources in plain words (RR-P2-3)", async () => {
  const { page } = await openDemo();
  await page.click("#tab-all");
  const text = (await detailsText(page)).join("\n");
  assert.match(text, /Greenhouse/);
  assert.match(text, /ZipRecruiter/);
  assert.doesNotMatch(text, /\b(greenhouse|ziprecruiter|himalayas)\b/);
  await page.close();
});
test("no date repeats as '<status> since' in a role's Details (RR-P2-7)", async () => {
  const { page } = await openDemo();
  await page.click("#tab-pipeline");
  const all = await detailsText(page, undefined, "#detailsSheet .dates");
  assert.ok(all.length >= 3);
  for (const d of all) {
    const m = /Applied\s+(\w+ \d+).*Applied since\s+(\w+ \d+)/s.exec(d);
    assert.ok(!m || m[1] !== m[2], d);
  }
  await page.close();
});
test("public demo on a laptop folds filters so the first role shows (RR-P2-4)", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page } = await openDemo({ html, width: 1280, height: 800, query: "?tab=inbox" });
  assert.ok(!(await page.locator("#fbar .fields").isVisible()));
  const first = (await page.locator(".job").first().boundingBox())!;
  assert.ok(first.y < 800, `first role at ${first.y}`);
  await page.click("#ftoggle");
  assert.ok(await page.locator("#fbar .fields").isVisible());
  await page.close();
});

test("page has a main landmark and valid headings (RR-P2-5)", async () => {
  const { page } = await openDemo();
  assert.equal(await page.locator("main").count(), 1);
  await openTab(page, "criteria");
  assert.equal(await page.locator(".ccard h3").count(), 0);
  assert.equal(await page.locator(".pips:not([role=img])").count(), 0);
  await page.close();
});

// RR-M4.3 (UX-H-R3): sector and lane pills are cut from the card; the sector shows in Details' Values reason.
test("public demo cards show no category pills; the sector is in Details (RR-P2-11)", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page } = await openDemo({ html });
  await page.click("#tab-all");
  const first = page.locator(".job").first();
  assert.equal(await first.locator(".chip").count(), 0);
  const fitr = (await detailsText(page, (await first.locator("h2").innerText()).trim(), "#detailsSheet .fitr"))[0];
  assert.match(fitr.toLowerCase(), /solar, storage & distributed energy/);
  await page.close();
});
test("Recruiters tab says its number is next steps due (RR-P2-12)", async () => {
  const { page } = await openDemo();
  await openTab(page, "people");
  const due = await page.locator("#view .rec .next", { hasText: "due" }).count();
  assert.equal(((await page.locator('#moreSheet [data-tab="people"] .n').textContent()) ?? ""), `${due} due`);
  await page.close();
});

// SET-1 replaced "At a glance" with the Search settings card; its values must still read as plain words, not YAML ids.
test("Criteria Search settings reads as plain words (RR-P2-13)", async () => {
  const { page } = await openDemo();
  await openTab(page, "criteria");
  const more = page.locator("#set-more");
  const levels = page.locator('#settings button[data-level][aria-pressed="true"]');
  for (const el of [more, levels.first()]) assert.doesNotMatch(await el.evaluate((e) => getComputedStyle(e).fontFamily), /Plex Mono/);
  assert.match(await more.innerText(), /Work: Fully remote, US/);
  assert.doesNotMatch(await more.innerText(), /fully_remote_us/);
  assert.match((await levels.allInnerTexts()).join(", "), /^Senior, Staff/);
  await page.close();
});

test("the Filters button's text is centered", async () => {
  const html = buildDemo({ publicDemo: true });
  const { page } = await openDemo({ html, width: 390, height: 844, query: "?tab=inbox" });
  assert.equal(await page.locator("#ftoggle").evaluate((el) => getComputedStyle(el).alignItems), "center");
  await page.close();
});
