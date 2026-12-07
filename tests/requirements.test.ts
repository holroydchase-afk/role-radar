// RR-REQ: required vs preferred requirements. Preferred items are never gaps and never lower fit or score;
// they only add a small bonus. Unit tests for src/requirements.ts plus the scoring hook and the scan prompt rule.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as yaml from "js-yaml";

import * as R from "../src/requirements.ts";
import * as S from "../src/scoring.ts";

const lever = JSON.parse(readFileSync(new URL("../demo/fixtures/lever-northwind.json", import.meta.url), "utf8"));
const has = (list: string[], re: RegExp) => list.some((x) => re.test(x));
const spec = yaml.load(readFileSync(new URL("../criteria.yaml", import.meta.url), "utf8")) as Record<string, any>;
const job = (o?: Record<string, unknown>) => ({ company: "Acme", title: "Senior Product Manager", location: "Remote, US", fit: "maybe", ...o });

test("RR-REQ-1 splitRequirements: headed plain-text bullets split into required and preferred", () => {
  const s = R.splitRequirements(
    "About us\nWe build things.\n\nMinimum Qualifications:\n- 8+ years product management\n- Agile and Jira\n\nPreferred Qualifications:\n- MLOps\n- Clinical data literacy\n\nBenefits\n- Dental"
  );
  assert.equal(s.required.length, 2);
  assert.ok(has(s.required, /8\+ years/));
  assert.deepEqual(s.preferred.length, 2);
  assert.ok(has(s.preferred, /MLOps/));
  assert.ok(!has(s.required, /Dental|MLOps/));
  assert.ok(has(s.other, /Dental|build things/));
});

test("RR-REQ-2 splitRequirements: HTML headings and lists, every required heading name", () => {
  for (const h of ["Basic Qualifications", "Required Qualifications", "Requirements", "Must have", "What you bring", "What you'll need", "Qualifications"]) {
    const s = R.splitRequirements(`<h3>${h}</h3><ul><li>Ship products</li></ul>`);
    assert.deepEqual(s.required, ["Ship products"], h);
    assert.deepEqual(s.preferred, [], h);
  }
});

test("RR-REQ-3 splitRequirements: every preferred heading name", () => {
  for (const h of ["Preferred Knowledge, Skills and/or Abilities", "Preferred Qualifications", "Nice to have", "Bonus", "Bonus points", "Desired", "Pluses"]) {
    const s = R.splitRequirements(`<h3>${h}</h3><ul><li>Know Rust</li></ul>`);
    assert.deepEqual(s.preferred, ["Know Rust"], h);
    assert.deepEqual(s.required, [], h);
  }
});

test("RR-REQ-4 splitRequirements: duties, about and benefits go to other; unknown headings are never required", () => {
  const s = R.splitRequirements(
    "<h3>Primary Duties</h3><ul><li>Own roadmap</li></ul><h3>About the team</h3><ul><li>We are 5</li></ul><h3>Benefits</h3><ul><li>Dental</li></ul><h3>Our vibe</h3><ul><li>Friendly</li></ul>"
  );
  assert.deepEqual(s.required, []);
  assert.deepEqual(s.preferred, []);
  assert.equal(s.other.length, 4);
});

test("RR-REQ-5 splitRequirements: a bullet marked preferred, a plus, ideally or nice to have is preferred even under a required heading", () => {
  const s = R.splitRequirements(
    "Requirements:\n- 5+ years in product\n- Experience with healthcare data is a plus\n- SQL skills preferred\n- Ideally some ML exposure\n- Fintech background (nice to have)\n- Knowledge of APIs are a plus"
  );
  assert.deepEqual(s.required, ["5+ years in product"]);
  assert.equal(s.preferred.length, 5);
});

test("RR-REQ-6 splitRequirements: empty and heading-less input never throws and never invents required items", () => {
  assert.deepEqual(R.splitRequirements(""), { required: [], preferred: [], other: [] });
  const s = R.splitRequirements("We are a company. We like people.");
  assert.deepEqual(s.required, []);
  assert.deepEqual(s.preferred, []);
});

test("RR-REQ-7 splitLever: Northwind Health fixture puts MLOps, data-science background and clinical data in preferred, none in required", () => {
  const s = R.splitLever(lever);
  assert.ok(has(s.preferred, /MLOps/i));
  assert.ok(has(s.preferred, /data scientist/i));
  assert.ok(has(s.preferred, /clinical data/i));
  assert.ok(!has(s.required, /MLOps|data scientist|clinical|healthcare technology|LLM/i));
  assert.equal(s.preferred.length, 6);
  assert.equal(s.required.length, 6);
  assert.ok(has(s.required, /8\+ years/));
  assert.ok(has(s.required, /Agile/));
  assert.ok(has(s.other, /roadmap and backlog/), "Primary Duties go to other");
  assert.ok(!has(s.required, /roadmap and backlog/));
});

test("RR-REQ-8 classifyGaps: gaps matching only preferred items are preferred; required match or no match is required", () => {
  const s = R.splitLever(lever);
  const out = R.classifyGaps(["MLOps", "data scientist background", "clinical data", "8+ years product management", "Kubernetes certification"], s);
  const kind = (g: string) => out.find((x) => x.gap === g)?.kind;
  assert.equal(kind("MLOps"), "preferred");
  assert.equal(kind("data scientist background"), "preferred");
  assert.equal(kind("clinical data"), "preferred");
  assert.equal(kind("8+ years product management"), "required");
  assert.equal(kind("Kubernetes certification"), "required", "no match defaults to required");
  assert.equal(out.length, 5);
});

test("RR-REQ-9 fitFromGaps: only required gaps count (0 strong, 1-2 maybe, 3+ stretch); preferred gaps never change it", () => {
  const s = R.splitLever(lever);
  assert.equal(R.fitFromGaps(R.classifyGaps(["MLOps", "data scientist background", "clinical data"], s)), "strong");
  assert.equal(R.fitFromGaps(R.classifyGaps(["MLOps", "data scientist background", "clinical data", "8+ years product management"], s)), "maybe");
  assert.equal(R.fitFromGaps([]), "strong");
  const req = (gap: string) => ({ gap, kind: "required" as const });
  assert.equal(R.fitFromGaps([req("a"), req("b")]), "maybe");
  assert.equal(R.fitFromGaps([req("a"), req("b"), req("c")]), "stretch");
  assert.equal(R.fitFromGaps([req("a"), req("b"), req("c"), { gap: "p", kind: "preferred" as const }]), "stretch");
  assert.equal(R.fitFromGaps([{ gap: "p1", kind: "preferred" as const }, { gap: "p2", kind: "preferred" as const }, { gap: "p3", kind: "preferred" as const }, { gap: "p4", kind: "preferred" as const }]), "strong");
});

test("RR-REQ-10 preferredBonus: 0 without preferred_bonus; per_hit times hits, capped at max", () => {
  assert.equal(R.preferredBonus(["MLOps", "LLMs"], {}), 0);
  assert.equal(R.preferredBonus(["MLOps"], { preferred_bonus: { per_hit: 2, max: 6 } }), 2);
  assert.equal(R.preferredBonus(["a", "b"], { preferred_bonus: { per_hit: 2, max: 6 } }), 4);
  assert.equal(R.preferredBonus(["a", "b", "c", "d", "e"], { preferred_bonus: { per_hit: 2, max: 6 } }), 6);
  assert.equal(R.preferredBonus([], { preferred_bonus: { per_hit: 2, max: 6 } }), 0);
});

test("RR-REQ-11 scoreJob: preferredHits add parts.preferred only when spec.preferred_bonus is set", () => {
  const withBonus = { ...spec, preferred_bonus: { per_hit: 2, max: 6 } };
  const base = S.scoreJob(job(), withBonus);
  const hit = S.scoreJob(job({ preferredHits: ["MLOps", "LLMs"] }), withBonus);
  assert.equal((hit.parts as any).preferred, 4);
  assert.equal(hit.raw, base.raw + 4);
  const capped = S.scoreJob(job({ preferredHits: ["a", "b", "c", "d", "e"] }), withBonus);
  assert.equal((capped.parts as any).preferred, 6);
});

test("RR-REQ-12 scoreJob: without spec.preferred_bonus or preferredHits the score is unchanged and preferred never subtracts", () => {
  const plain = S.scoreJob(job(), spec);
  const ignored = S.scoreJob(job({ preferredHits: ["MLOps", "LLMs"] }), spec);
  assert.equal(ignored.raw, plain.raw);
  assert.equal(ignored.score, plain.score);
  assert.ok(((ignored.parts as any).preferred ?? 0) === 0);
  const withBonus = { ...spec, preferred_bonus: { per_hit: 2, max: 6 } };
  assert.equal(S.scoreJob(job(), withBonus).raw, plain.raw, "no hits, no change");
  assert.ok(S.scoreJob(job({ preferredHits: [] }), withBonus).score >= plain.score);
});

test("RR-REQ-13 scan prompt: states preferred items are never gaps and never lower fit", () => {
  const p = readFileSync(new URL("../scan/scan-prompt.template.md", import.meta.url), "utf8");
  assert.match(p, /preferred/i);
  assert.match(p, /never[^.\n]{0,60}\bgaps?\b/i, "mentions preferred items are never gaps");
  assert.match(p, /never[^.\n]{0,80}(lower|reduce)[^.\n]{0,30}\b(fit|score)\b/i, "mentions preferred never lowers fit");
  assert.match(p, /required/i);
});

test("RR-REQ-14 benefits, sponsorship and EEO lines after a preferred list are not preferred items", () => {
  const html = "<p><strong>Preferred Qualifications</strong></p><ul><li>Telehealth experience</li></ul>" +
    "<p>Final offer amounts are determined by multiple factors including scope.</p>" +
    "<p>As an employee, you'll enjoy our Total Rewards Program.</p><ul><li>Medical, Dental and Vision</li><li>401K match</li><li>Flexible PTO</li><li>Stock options</li></ul>" +
    "<p>Research shows that underrepresented groups typically apply only if they meet 100% of the criteria listed.</p>";
  const s = R.splitRequirements(html);
  assert.deepEqual(s.preferred, ["Telehealth experience"]);
  assert.ok(!s.required.some((x) => /401K/.test(x)));
});

test("RR-REQ-15 Essential, About you, Who you are and We're looking for are required headings; Highly Desired is preferred", () => {
  const t = [
    "Essential Skills & Experience", "- 5+ years in product management", "- Bachelor's degree or equivalent practical experience",
    "Highly Desired Skills & Experience", "- Experience in catalysis end markets",
    "About you:", "- 7+ years of hands-on product management",
    "Who You Are:", "- You have shipped ML ranking systems",
    "We're looking for", "- Fluency with OpenTelemetry",
  ].join("\n");
  const s = R.splitRequirements(t);
  assert.equal(s.required.length, 5);
  assert.deepEqual(s.preferred, ["Experience in catalysis end markets"]);
});
