/* Role Radar requirements: required vs preferred (RR-REQ).
 * A gap is only a missing REQUIRED item. Preferred items are never gaps and never lower fit or score;
 * the ones the candidate has add a small bonus (criteria.yaml preferred_bonus). Pure, no dependencies. */

export interface Split { required: string[]; preferred: string[]; other: string[] }
export type GapKind = "required" | "preferred";
export interface ClassifiedGap { gap: string; kind: GapKind }
export interface PreferredBonusSpec { preferred_bonus?: { per_hit?: number | string | null; max?: number | string | null } | null }

const PREFERRED_HEAD = /preferred|nice[- ]to[- ]have|bonus|desired|\bpluses\b|\bplus\b/i;
const REQUIRED_HEAD = /essential|about you|who you are|we(?:'|’)re looking for|you(?:'|’)ll bring|minimum|basic qualification|required|requirements?|must[- ]have|what you(?:'|’)?(?:ll)? (?:bring|need)|qualifications/i;
// A single bullet that marks itself optional, even under a required heading.
const PREFERRED_ITEM = /\ba plus\b|\bpreferred\b|\bideally\b|nice[- ]to[- ]have|\bbonus\b/i;

const ENTITIES: Record<string, string> = { amp: "&", nbsp: " ", quot: '"', lt: "<", gt: ">", apos: "'", rsquo: "’", lsquo: "‘" };
const decode = (s: string): string =>
  s.replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n))).replace(/&([a-z]+);/gi, (m, n: string) => ENTITIES[n.toLowerCase()] ?? m);
const clean = (s: string): string => decode(s.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

/** HTML or plain text to lines; headings are prefixed "#H ", bullets "- ". */
function toLines(text: string): string[] {
  let t = String(text ?? "");
  t = t.replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, h: string) => "\n#H " + clean(h) + "\n");
  t = t.replace(/<p[^>]*>\s*<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>\s*<\/p>/gi, (_, h: string) => "\n#H " + clean(h) + "\n");
  t = t.replace(/<li[^>]*>/gi, "\n- ").replace(/<\/(?:li|p|ul|ol|div)>|<br\s*\/?>/gi, "\n");
  return t.split(/\r?\n/).map((l) => (l.startsWith("#H ") ? l : l.replace(/^[ \t]*[•*·]\s+/, "- "))).map((l) => (l.startsWith("#H ") ? l : clean(l.replace(/^(\s*)-\s+/, "$1- ")))).filter(Boolean);
}

const isHeadingLine = (l: string): boolean => {
  if (/^[-•*]\s/.test(l)) return false;
  if (/:$/.test(l) && l.length <= 90) return true;
  return l.length <= 60 && !/[.!?;,]$/.test(l) && l.split(/\s+/).length <= 7;
};

function kindOfHeading(h: string): "required" | "preferred" | "other" {
  if (PREFERRED_HEAD.test(h)) return "preferred";
  if (/\bduties|responsibilit|about\b(?! you)|benefit/i.test(h) && !/qualifications|requirements/i.test(h)) return "other";
  return REQUIRED_HEAD.test(h) ? "required" : "other";
}

// Boilerplate that ends a requirements list: pay, benefits, sponsorship and equal-opportunity text.
const BOILERPLATE = /final offer amounts|total rewards|equal (?:employment )?opportunity|unable to (?:consider )?sponsor|401\(?k\)?|parental leave|flexible pto|stock options|research shows that|salary range|pay range|compensation range/i;

function push(out: Split, kind: "required" | "preferred" | "other", item: string): void {
  const it = item.replace(/^-\s*/, "").trim();
  if (!it) return;
  if (kind === "required" && PREFERRED_ITEM.test(it)) out.preferred.push(it);
  else out[kind].push(it);
}

/** Splits a posting (HTML or plain text) into required, preferred and other items.
 *  Unknown headings and heading-less text are never required. */
export function splitRequirements(text: string): Split {
  const out: Split = { required: [], preferred: [], other: [] };
  let kind: "required" | "preferred" | "other" = "other";
  for (const raw of toLines(text)) {
    if (raw.startsWith("#H ")) { kind = kindOfHeading(raw.slice(3)); continue; }
    if (isHeadingLine(raw)) { kind = kindOfHeading(raw.replace(/:$/, "")); continue; }
    if (BOILERPLATE.test(raw)) { kind = "other"; }
    push(out, kind, raw);
  }
  return out;
}

interface LeverList { text?: unknown; content?: unknown }
/** A Lever posting: each `lists` entry is a heading (text) plus <li> content. Description and additional text go to other. */
export function splitLever(posting: unknown): Split {
  const p = (posting && typeof posting === "object" ? posting : {}) as { lists?: unknown; descriptionPlain?: unknown; additionalPlain?: unknown };
  const out: Split = { required: [], preferred: [], other: [] };
  for (const l of Array.isArray(p.lists) ? (p.lists as LeverList[]) : []) {
    const kind = kindOfHeading(clean(String(l?.text ?? "")).replace(/:$/, ""));
    const html = String(l?.content ?? "");
    const lis = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => clean(m[1]));
    const items = lis.length ? lis : toLines(html).map((x) => x.replace(/^-\s*/, ""));
    let k = kind;
    for (const it of items) { if (BOILERPLATE.test(it)) k = "other"; push(out, k, it); }
  }
  for (const k of ["descriptionPlain", "additionalPlain"] as const) {
    const s = typeof p[k] === "string" ? (p[k] as string).trim() : "";
    if (s) out.other.push(s);
  }
  return out;
}

const STOP = new Set(["the", "and", "for", "with", "of", "as", "or", "an", "on", "in", "to", "a", "is", "are", "be", "at", "by", "any", "such", "experience", "familiarity", "knowledge", "exposure"]);
const tokens = (s: string): string[] =>
  s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 2 && !STOP.has(w)).map((w) => w.replace(/s$/, ""));
const overlap = (gap: string, item: string): number => {
  const g = tokens(gap);
  if (!g.length) return 0;
  const i = new Set(tokens(item));
  return g.filter((w) => i.has(w)).length / g.length;
};
const best = (gap: string, items: string[]): number => items.reduce((m, it) => Math.max(m, overlap(gap, it)), 0);

/** Marks each gap preferred only when it matches a preferred item better than any required one; no match means required. */
export function classifyGaps(gaps: string[], split: Split): ClassifiedGap[] {
  return gaps.map((gap) => {
    const p = best(gap, split.preferred), r = best(gap, split.required);
    return { gap, kind: p >= 0.5 && p > r ? "preferred" : "required" };
  });
}

/** Fit from required gaps only: 0 strong, 1-2 maybe, 3+ stretch. Preferred gaps never count. */
export function fitFromGaps(gaps: ClassifiedGap[]): "strong" | "maybe" | "stretch" {
  const n = gaps.filter((g) => g.kind === "required").length;
  return n === 0 ? "strong" : n <= 2 ? "maybe" : "stretch";
}

/** Bonus points for preferred items the candidate has: per_hit each, capped at max. 0 without spec.preferred_bonus. */
export function preferredBonus(hits: string[] | null | undefined, spec?: PreferredBonusSpec | null): number {
  const b = spec && spec.preferred_bonus;
  if (!b || typeof b !== "object") return 0;
  const n = Array.isArray(hits) ? hits.length : 0;
  const per = Number(b.per_hit) || 0, max = b.max == null || b.max === "" ? Infinity : Number(b.max);
  return Math.max(0, Math.min(n * per, isFinite(max) ? max : Infinity));
}
