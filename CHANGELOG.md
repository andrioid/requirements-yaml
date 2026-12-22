# Changelog

Tags track the `requirements-yaml` skill version; workflow skills version
independently.

## v0.11.0

- Compose specifications with `includes`. Rename any custom domain section
  called `includes` before upgrading. ID lookups now report consuming entry points.
- Workflow skills 0.8.0 base approval on the task and affected scopes.
  Explicit implementation
  requests can promote deferred items. Humans can approve requested drafts
  of goals and non-goals.

## v0.10.0

- The checker, build and tests now run directly as TypeScript ES modules
  on Node 22.18+ (22.x) or 24+. Keep the skill outside `node_modules`.
  The bundled parser stays JavaScript. TypeScript is a development dependency.

- Nested specifications inherit additively. IDs are global. Reserve the
  `references` section for local ID keys and lists of related IDs. Rename an
  existing custom domain section with that name before upgrading.
- Keep functional lines solution-independent. Explicitly mandated technologies
  and standards are valid non-functional constraints. Workflow skills 0.7.0
  distinguish discovery from reconciliation and verification from citation.
- Root-level paths keep their meaning. For existing nested files preview
  `migrate-docs [dir]` and review ambiguous entries before `--apply`.
- Replace `check.mjs [file]` with `check.mts check [file]`. No arguments now
  check the working subtree. JSON consumers should use `files`, `scope`,
  per-finding `file` and `line`, and `counts.errors/warnings/info` instead
  of the old single file and integrity/grammar/coverage counts. Unconfirmed
  items appear in findings. Use UNCITED and UNKNOWN-ID in place of UNCOVERED
  and DANGLING. Warnings fail only under `check --strict`.
- The checker bundles yaml and validates YAML before scanning citations.
  Update all installed skill files together, including lib and vendor.

## v0.9.3

- Schema: the `requirementText` description no longer calls the capability the
  acceptance criterion (a v0.7.0 leftover); it now says to state the ability
  only and keep limits, edge cases, and acceptance criteria in specs and tests.
- Schema: `roleName` accepts underscores (`company_admin`), matching snake_case
  area keys.
- Sensor: a citation must be an exact ID. `DEL-552C` or `xDEL-10` no longer
  counts as citing `DEL-552` / `DEL-10`, which previously hid `UNCOVERED`
  requirements, and neither does `ACC-01ACC-02`. `test_ACC-01` still cites
  `ACC-01`.

## v0.9.2

- **Coverage is scoped to the requirements file's directory.** The sensor used
  to scan the whole git repository, so in a monorepo another project's citations
  counted as coverage. A file at the repo root behaves as before; a file in a
  subdirectory no longer sees code outside that directory.

## v0.9.1

- **`goals` and `non_goals` belong to the human.** Agents never write, infer, or
  reword them; they record an entry only when the human dictates it, word for
  word, and suggest candidates only when asked — in conversation, never in the
  file. Neither list carries `[?]`.
- `requirements-discover` 0.6.1 no longer synthesizes goals or transcribes
  non-goals from the README or ADRs.
- New-project steps in the format skill's Scaffolding section: clear the
  template's examples, ask the human for goals, then fill roles, areas,
  requirements, `non_functional`, `deferred`, and `docs`.
- README, template header, and schema descriptions state the ownership rule.

## v0.9.0

- **Looser approval.** Mechanical and requested edits to `requirements.yaml` are
  applied directly; unrequested changes to meaning are applied and called out by
  ID for review at commit. Fixed rules: never weaken or remove a requirement to
  make code pass; change `goals`/`non_goals` only when asked. AGENTS.md may
  tighten this.
- `requirements-discover` 0.6.0 writes the file directly; `[?]` marks what is
  unconfirmed. `requirements-implement` 0.6.0 follows the new change rule.
- Skills condensed: each rule stated once in the format skill; the review
  checklist replaced by the sensor table; migration notes live here.
- Sensor labels unresolved `[?]` as "unconfirmed".

## v0.8.0

- Requirements now explicitly contain only the **what** (ability) and **why**
  (value). Authoring and discovery reject technologies, protocols, components,
  data models, algorithms, UI controls, test methods, and other implementation
  choices.
- Limits, edge cases, measurable boundaries, and acceptance criteria now live
  outside the requirement instead of being compressed into its capability.
- Examples were raised from solution-specific wording to implementation-independent
  capabilities.
- `requirements-implement` and `requirements-discover` 0.5.0 preserve the
  ability/design boundary in their workflows.

Migrate by reducing each capability to the ability itself; move limits,
thresholds, edge cases, and proof to acceptance criteria, specs, or tests.

## v0.7.0

- **Breaking: dropped the `verified when` clause.** A line is now
  `<ID>: <observable capability>; so that <value>.` The capability carries its own
  limits, so it doubles as the acceptance criterion.
- Sensor: `NO-VERIFIED-WHEN` replaced by `LEGACY-VERIFIED-WHEN` (advisory) — your
  migration worklist.
- `requirements-implement` 0.4.0, `requirements-discover` 0.4.0 build the test
  from the capability.

Migrate by folding each old proof into its capability; drop whatever only
described a test method.

## v0.6.1

- Coverage sensor scans untracked files and excludes `*.md`.

## v0.6.0

- Optional `roles` map, cross-checked against `As a <role>` headings.

## v0.5.0

- Optional `goals` / `non_goals` lists; human-approval rule for the file.

## v0.4.0

- Read-only `check.mjs` sensor: integrity, grammar, and ID coverage.

## v0.3.0

- Split into three installable skills; format artifacts moved to the repo root.
