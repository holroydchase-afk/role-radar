# Docs index: what exists, where it lives, how it is used

Written 2026-12-03 for the Atlas project (portfolio work on chaseholroyd.com). Projects only share through GitHub, so this index lists every doc in the three studio repos with a link, plus the private career docs by path only.

All three repos are PUBLIC: [role-radar](https://github.com/holroydchase-afk/role-radar), [pm-tools](https://github.com/holroydchase-afk/pm-tools), [studio-agents](https://github.com/holroydchase-afk/studio-agents). Nothing private is copied here and none of it should be: no real recruiter, application, salary or Gmail data, and no live criteria.

**Use modes** (the last column of each table):
- **Full**: load the whole file into a thread as context (short, always relevant).
- **Section**: read only the section you need (long, or only part applies).
- **Run**: executed or checked by a script, not read as prose.
- **Ref**: read only when that topic comes up.

**Source of truth**: "Yes" means edit this file, nothing else; "Copy" means another file owns it.

## 1. Public docs in GitHub (Atlas can read these)

### role-radar (the job-search radar, public demo at chaseholroyd.com/role-radar/)

| Doc | What it holds | How we use it | Truth? | Mode |
|---|---|---|---|---|
| [CLAUDE.md](https://github.com/holroydchase-afk/role-radar/blob/main/CLAUDE.md) | Hard rules (public repo, live-page gate), the studio-agents table, session rules | Every session reads it first (a hook prints it); every thread follows it | Yes | Full |
| [HANDOFF.md](https://github.com/holroydchase-afk/role-radar/blob/main/HANDOFF.md) | Done, in progress, exact next step, decisions for Chase, blockers | Read at session start; updated in every PR (CI `handoff-check` enforces) | Yes | Section (top status block, then the item you need) |
| [README.md](https://github.com/holroydchase-afk/role-radar/blob/main/README.md) | What Role Radar is, layout, how to run | Recruiter-facing front door; read before describing the product | Yes | Full |
| [docs/DOCS-INDEX.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/DOCS-INDEX.md) | This file | Start here | Yes | Full |
| [docs/SETUP.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/SETUP.md) | How to run your own copy | Read when onboarding a friend or the plugin | Yes | Ref |
| [docs/settings.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/settings.md) | Search settings and work/pay filters (RR-SET, RR-FA) | Read before changing filters | Yes | Ref |
| [docs/ruled-out.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/ruled-out.md) | Ideas considered and rejected, with why | Check before proposing something that may already be ruled out | Yes | Ref |
| [docs/REUSE.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/REUSE.md) | Pieces that could be promoted to studio-agents | Read when extracting shared code | Yes | Ref |
| [docs/private-recruiters.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/private-recruiters.md) | Explains where recruiter data lives (privately) and why it is not in the repo | Read before touching recruiter features | Yes | Ref |
| [docs/product/SPEC-AGENT.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/product/SPEC-AGENT.md) | Spec for the job-hunt agent (AG-1..28) | staff-pm spec; qa-tdd writes tests from it | Yes | Section |
| [docs/product/DECISIONS.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/product/DECISIONS.md) | Product decision log (RR-DEC-n) | Append after each call Chase makes | Yes | Section |
| [docs/product/MARKETING.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/product/MARKETING.md) | Claims register: what is true today about the product | `positioning` checks copy against it before README/portfolio text ships | Yes | Full (for copy work) |
| [docs/product/ACCOUNTS.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/product/ACCOUNTS.md) | Which services/accounts the product touches | Read before adding a vendor | Yes | Ref |
| [docs/eng/ADR-AGENT.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/eng/ADR-AGENT.md) | Architecture decision for the agent harness | architect reads before stack changes | Yes | Ref |
| [docs/eng/AGENT-NOTES.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/eng/AGENT-NOTES.md) | Project facts for the studio agents (never a custom agent file) | All agents read at start | Yes | Full |
| [docs/eng/LESSONS.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/eng/LESSONS.md) | Lessons learned | Append when something breaks and is fixed | Yes | Ref |
| [docs/internal/PLAN.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/internal/PLAN.md) | Role Radar v1 plan | Background only | Yes | Ref |
| [docs/intakes/2026-10-28-reusable-blocks.md](https://github.com/holroydchase-afk/role-radar/blob/main/docs/intakes/2026-10-28-reusable-blocks.md) | Intake to Product Studio: reusable blocks | Historical hand-off | Yes | Ref |
| [docs/reviews/](https://github.com/holroydchase-afk/role-radar/tree/main/docs/reviews) (4 files: recruiter-ready, showcase, settings-filters, agent-privacy) | Review write-ups with finding IDs (UX-R, PS-R) | Written by ux-reviewer/privacy-security; read to see what was fixed and why | Yes | Section |
| [criteria.yaml](https://github.com/holroydchase-afk/role-radar/blob/main/criteria.yaml) | PUBLIC DEMO scoring criteria for a made-up candidate | Used by demo and tests only. Never score real roles from it | Copy of format only | Run |
| [plugin/](https://github.com/holroydchase-afk/role-radar/tree/main/plugin) (README, commands, skills, example-criteria) | The Claude plugin: /radar-setup, /scan, /radar, /assess | Friends install it; skills are read by the plugin's Claude | Yes | Run |
| [scan/scan-prompt.template.md](https://github.com/holroydchase-afk/role-radar/blob/main/scan/scan-prompt.template.md) | Public template of the weekday scan prompt (scoring rules, required vs preferred) | Rendered by `scripts/render-scan-prompt.mjs`; the live prompt is a private copy | Template only | Section |
| [CONTRIBUTING.md](https://github.com/holroydchase-afk/role-radar/blob/main/CONTRIBUTING.md), [SECURITY.md](https://github.com/holroydchase-afk/role-radar/blob/main/SECURITY.md), [SUPPORT.md](https://github.com/holroydchase-afk/role-radar/blob/main/SUPPORT.md), [CODE_OF_CONDUCT.md](https://github.com/holroydchase-afk/role-radar/blob/main/CODE_OF_CONDUCT.md) | Standard public-repo files | Linked from the repo front page | Yes | Ref |
| [.claude/agents/](https://github.com/holroydchase-afk/role-radar/tree/main/.claude/agents), [.claude/design-rules.md](https://github.com/holroydchase-afk/role-radar/blob/main/.claude/design-rules.md) | Synced copies of the studio agents and design rules | Never edit here; re-sync from studio-agents | Copy | Run |

### pm-tools (PM templates, routines, demo build at chaseholroyd.com/pm-tools/)

| Doc | What it holds | How we use it | Truth? | Mode |
|---|---|---|---|---|
| [CLAUDE.md](https://github.com/holroydchase-afk/pm-tools/blob/main/CLAUDE.md), [HANDOFF.md](https://github.com/holroydchase-afk/pm-tools/blob/main/HANDOFF.md) | Hard rules and current state | Read first every session | Yes | Full / Section |
| [STUDIO-STATUS.md](https://github.com/holroydchase-afk/pm-tools/blob/main/STUDIO-STATUS.md) | Cross-project status: Done and Waiting on Chase | Every thread reads it before asking Chase anything; the only cross-project status | Yes | Full |
| [BOARD.md](https://github.com/holroydchase-afk/pm-tools/blob/main/BOARD.md), [PLAN.md](https://github.com/holroydchase-afk/pm-tools/blob/main/PLAN.md), [DECISIONS.md](https://github.com/holroydchase-afk/pm-tools/blob/main/DECISIONS.md), [STACK.md](https://github.com/holroydchase-afk/pm-tools/blob/main/STACK.md) | Studio board, plan, decision log, standard tech stack | orchestrator/staff-pm read; architect checks STACK before new dependencies | Yes | Section |
| [README.md](https://github.com/holroydchase-afk/pm-tools/blob/main/README.md) | What the PM tools are and the demo | Front door | Yes | Full |
| [docs/IDEAS.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/IDEAS.md), [docs/ONBOARDING.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/ONBOARDING.md), [docs/ANCILLARY-TOOLS.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/ANCILLARY-TOOLS.md), [docs/DEMO-BANNER.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/DEMO-BANNER.md) | Ideas inbox, new-project checklist, side tools, the "this is a demo" banner standard | Read when starting a project or publishing a demo | Yes | Ref |
| [docs/INTAKE.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/INTAKE.md), [docs/INTAKE-NIGHTLY.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/INTAKE-NIGHTLY.md), [docs/intakes/](https://github.com/holroydchase-afk/pm-tools/tree/main/docs/intakes) | How a request moves between projects as a GitHub issue labeled `intake` | Any project files an issue instead of editing another repo | Yes | Section |
| [docs/PLAN-9-OF-10.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/PLAN-9-OF-10.md), [docs/PLAN-STANDARD-STACK.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/PLAN-STANDARD-STACK.md) | Plans: pipeline quality and stack conversion | staff-pm reads at planning | Yes | Section |
| [docs/linkedin-voice.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/linkedin-voice.md), [docs/linkedin-ab-test.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/linkedin-ab-test.md) | LinkedIn voice and posting rules, A/B test plan | `positioning` reads before any LinkedIn or portfolio story | Yes | Full (for copy work) |
| [docs/reviewers/](https://github.com/holroydchase-afk/pm-tools/tree/main/docs/reviewers) (README, review-process, 4 personas: recruiter on a phone, hiring manager, senior engineer, least tech-savvy user) | Public reviewer personas and the numbered review-round process | ux-reviewer plays a persona; `review-rounds` skill runs the loop. **Use these to review the portfolio site.** | Yes | Full (one persona + process) |
| [docs/security/2026-10-24-audit.md](https://github.com/holroydchase-afk/pm-tools/blob/main/docs/security/2026-10-24-audit.md) | Security audit | privacy-security reference | Yes | Ref |
| [routines/](https://github.com/holroydchase-afk/pm-tools/tree/main/routines) (night-shift, shared-doc-inbox) | Generic routines | Run by schedule/Chase's "night shift" paste | Yes | Ref |
| [templates/](https://github.com/holroydchase-afk/pm-tools/tree/main/templates) (HANDOFF, PLAN, DECISION-LOG, GATE-REVIEW, UAT-LOG, LESSONS, architecture/, ...) | Generic PM docs to copy into a product repo | Copied once when a repo is set up; edit the copy, not the template | Yes | Ref |

### studio-agents (the shared kit; product repos copy from here on sync)

| Doc | What it holds | How we use it | Truth? | Mode |
|---|---|---|---|---|
| [CLAUDE.md](https://github.com/holroydchase-afk/studio-agents/blob/main/CLAUDE.md), [HANDOFF.md](https://github.com/holroydchase-afk/studio-agents/blob/main/HANDOFF.md) | Rules and state for the kit | Read first every session | Yes | Full / Section |
| [docs/studio-standard.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/studio-standard.md) | The one studio standard: how to work with Chase, the team, docs every repo keeps, test-first, PR queue | Followed by every project; section 2a defines how a thread opens | Yes | Section |
| [docs/session-rules.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/session-rules.md) | Session and PR rules | Every thread follows it | Yes | Section |
| [docs/design-rules.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/design-rules.md), [docs/design-references/](https://github.com/holroydchase-afk/studio-agents/tree/main/docs/design-references), [docs/references/ux/](https://github.com/holroydchase-afk/studio-agents/tree/main/docs/references/ux), [docs/ux-agent-bar.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/ux-agent-bar.md) | Design rules, dark-mode/contrast/clean-UI sources, the ux-reviewer bar | Read for any screen work; the portfolio site should follow them (the visual system itself is hearth `docs/design/STUDIO-CORE.md`) | Yes | Full (design-rules) / Ref |
| [docs/repo-standards.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/repo-standards.md) | What a public repo must have | Checked before a repo goes public | Yes | Ref |
| [docs/agent-harness.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/agent-harness.md), [agent-template.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/agent-template.md), [agent-audit.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/agent-audit.md), [agent-training-plan.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/agent-training-plan.md), [eval-findings.md](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/eval-findings.md) | How agents are built, audited and evaluated | Read when adding or changing an agent | Yes | Ref |
| [docs/product/SPEC-*.md](https://github.com/holroydchase-afk/studio-agents/tree/main/docs/product) (about 30 specs), [docs/adr/](https://github.com/holroydchase-afk/studio-agents/tree/main/docs/adr), [docs/runs/](https://github.com/holroydchase-afk/studio-agents/tree/main/docs/runs), [docs/reviews/](https://github.com/holroydchase-afk/studio-agents/tree/main/docs/reviews), [docs/evals/](https://github.com/holroydchase-afk/studio-agents/tree/main/docs/evals) | Specs, architecture decisions, agent run receipts, reviews and eval results for the studio tooling | Evidence and history; not needed for portfolio copy | Yes | Ref |
| Plans: [mvp-o-matic-plan](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/mvp-o-matic-plan.md), [pipeline-plan](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/pipeline-plan.md), [release-train](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/release-train.md) (includes the portfolio drift check), [factory-rulebook](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/factory-rulebook.md), [feedback-loop](https://github.com/holroydchase-afk/studio-agents/blob/main/docs/feedback-loop.md) | Roadmaps for the studio's own tooling | Read the release-train doc for how the portfolio is kept in sync with products | Yes | Ref |
| [.claude/agents/](https://github.com/holroydchase-afk/studio-agents/tree/main/.claude/agents) (staff-pm, qa-tdd, engineer, ux-reviewer, privacy-security, architect, release-captain, positioning, story-keeper, orchestrator) | The agent prompts | Used by name via the Agent tool; never copied into a product repo | Yes | Run |

## 2. Private docs (NOT in GitHub, NOT for any public repo)

These live in the Role Radar project's shared folder (`/mnt/project-files/`). They hold personal career facts, application history, pay and recruiter data. **Atlas cannot read them through GitHub, and they must not be copied into a public repo.** If Atlas needs a fact from one, Chase (or a Role Radar thread) pastes only that fact, or exports a scrubbed excerpt for the portfolio.

| Path (pattern) | What it holds | How we use it | Truth? | Mode |
|---|---|---|---|---|
| `knowledge/claude/career-master.md` | Index of the career master: what each career-* file covers | Every resume/intake thread reads it first, then opens only the section it needs | Yes (index) | Full |
| `knowledge/claude/career-impacts.md` | The impact bank: every measured result with proof | All resume writers and reviewers read it; every number on a resume must trace here | Yes | Section (by role and tag) |
| `knowledge/claude/career-exp-*.md` (Palmetto, ADT x3, Patter x3, other) | Role-by-role experience detail | Writers read the one employer a bullet is about | Yes | Section |
| `knowledge/claude/career-positioning.md`, `career-stories.md`, `career-skills.md`, `career-capabilities.md`, `career-targets.md`, `career-solar-primer.md` | Summaries and headlines, interview stories, skills inventory, capabilities, target research, solar-finance primer | Read per task: positioning and summaries when drafting, stories for interviews and portfolio | Yes | Section |
| `knowledge/claude/career-rules-honesty.md`, `career-rules-writing.md`, `career-rules-target.md` | Honesty guardrails, writing rules, target role | Read before writing any claim; the resume gate enforces many of them | Yes | Full for writers |
| `knowledge/claude/career-gaps.md`, `career-records.md`, `career-tools.md`, `career-style-scan.md`, `career-intake-workflow.md`, `career-interview-prep.md`, `career-changelog.md`, `career-apps-*.md` | Open questions, employment records, job-search tooling, style scan, intake workflow, interview prep, change log, one file per application | Reference and bookkeeping; application files record what was submitted | Yes | Ref |
| `knowledge/claude/pending/` (README, THREAD-PROMPT, inbox files) | The inbox for career-fact changes | Threads write new facts here (never into the master); a merge pass applies them when Chase says "merge" or 10+ entries are open | Yes | Section |
| `knowledge/claude/refine/` (resume-rules, intake-pipeline, chase-lens, reviewer, writer, eng-manager, hiring-manager, mentor, winner-compare, intake-lessons) | The resume pipeline: rules card, stages, reviewer briefs | resume-rules is read by every writer; each reviewer brief runs in a fresh subagent; intake-pipeline defines the checkpoint | Yes | Full (resume-rules), Section (rest) |
| `knowledge/claude/gate/` (resume_gate.py, claims.txt, tests) | The resume gate: must print `RESULT: PASS` before "Ready" | Run (script), never read as prose | Yes | Run |
| `knowledge/claude/evals/`, `impacts/`, `bank/`, `bases/`, `sweeps/`, `winning/` | Pipeline evals, tagged impacts and base resumes, approved bullet bank, weekly drift check, resumes that earned screens | Evals and sweeps are scripts; winning resumes are compared against at Stage 2 | Yes | Run / Ref |
| `knowledge/*.pdf` | Chase's older resumes | Source material only | Yes | Ref |
| `portfolio/impact-stories.md`, `portfolio/intake-target-roles-to-impact-bank.md` | Impact stories written for the portfolio site, and the earlier intake for it | **Most useful for Atlas.** Written for portfolio use, still private until Chase scrubs and approves | Yes | Full (for portfolio work) |
| `linkedin/linkedin-kit-*.md` | LinkedIn profile kits | Source for headline/About copy | Yes | Ref |
| `shared/resume-optimizer-prompt.md` | A standalone resume-review prompt | Paste into any chat | Yes | Full |
| `atlas/reviewers/` | The private reviewer set (resume writer, reviewer, eng manager, hiring manager, mentor) | Already prepared for Atlas | Copy of `refine/` | Full |
| `role-radar/criteria.yaml`, `scan-prompt.txt`, `scan-lite/`, `fetch-boards.py`, other scan files | LIVE scoring criteria and scan machinery (pay floor, targets) | Read only by the scan and assess threads. **Never copy into a public repo; never score from the public criteria.yaml** | Yes | Run |
| `role-radar/` dream, health, family-report, network, recruiter-watch, backup | Private lists, recruiter and personal data, backups | Private threads only | Yes | Do not share |
| `applications/` | One folder per application: posting, requirements map, drafts, gate output, review rounds, form answers | One resume thread per folder; never re-opened after submission | Yes | Section |
| `handoff/handoff-plan.md`, `interview-prep/`, `interview-prep-tool/`, `pmo/`, `night-shift.md`, `UPGRADE-NOTES.md` | Hand-off plan, interview prep, studio digest carry, night-shift paste | Reference by those workstreams | Yes | Ref |
| `*.csv` in the folder root (Profile, Education, Learning, Endorsements, PhoneNumbers, messages, ...) | A LinkedIn data export, includes personal data | Source only. Never commit | Yes | Do not share |

## 3. Flags

1. **The career master is not on GitHub.** The facts Atlas most needs for the portfolio (impacts, stories, positioning) are private. This is on purpose: the repos are public. A scrubbed public excerpt (no employer-internal numbers Chase has not approved, no application data) can be added later on Chase's say-so.
2. **Public rules still apply to Atlas's output.** Portfolio copy must pass the honesty rules in section 2 (for example no hedged metrics, no unconfirmed claims); `positioning` checks copy against the public claims register above.
3. **The portfolio site repo is not attached to this project**, so this index cannot link it.
