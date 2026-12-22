# requirements-yaml

Write one line per requirement. Start with one file. Add files in subdirectories
when an app or package needs additional capabilities or constraints.

```yaml
functional:
  accounts:
    As a user, I can:
      ACC-01: regain account access after losing my sign-in credential; so that I can recover without contacting support.
```

Functional requirements describe what a role can accomplish and why it matters.
Keep both clauses independent of the solution. A role can also be a developer
or consuming application. Non-functional requirements describe qualities or
explicit mandates, including technologies, protocols and standards. Keep detailed
design, acceptance criteria and test procedures in supporting docs and tests.

## Shopping list examples

Both examples contain only requirements. They describe the same 16 items,
including one deferred capability. Choose one layout to copy. Adjust schema
comment paths to match where you keep the optional schema.

- [Flat shopping list](examples/shopping-list/flat/requirements.yaml) keeps the
  whole product together. Optional references at the end link related items
  in that same file. Its IDs start with an extra F so the two examples can
  coexist here. Keep existing IDs when splitting a real specification.
- [Monorepo](examples/shopping-list/monorepo/requirements.yaml) keeps the
  shared shopping experience at the root. [Both apps](examples/shopping-list/monorepo/apps/requirements.yaml)
  inherit accessibility and TypeScript constraints. [Mobile](examples/shopping-list/monorepo/apps/mobile/requirements.yaml)
  adds offline editing and links it to a root capability and the
  [sync package](examples/shopping-list/monorepo/packages/sync/requirements.yaml).
  [Web](examples/shopping-list/monorepo/apps/web/requirements.yaml) adds keyboard access.

## Split or reuse a specification

Use `includes` to split large files by domain or share a standard across
projects. For example, the [composed example](examples/composed/requirements.yaml)
uses this entire entry point:

```yaml
includes:
  - accounts.yaml
  - standards/requirements.tech.yaml
```

Keep a local copy of shared standards in each repository. Paths use forward
slashes and resolve relative to the file listing them. The checker rejects
absolute paths, URLs, globs, missing files, cycles and paths that escape the
project, including through symlinks.

Every section is available in an included file, including further `includes`.
Each file applies once per consuming scope, even through multiple paths.
The checker indexes each source once across the repository. Distinct files
must still use distinct IDs. Keep reference sources with their declarations
and adjust relative doc paths when moving entries.

Directory inheritance starts at each `requirements.yaml`. Other filenames
only contribute when included. Use a different filename for a shared file
unless you also want its contents to apply to its own directory tree.
Use `resolve ID` to see the consuming entry points before editing a shared rule.

## Scope and ownership

The Git root defines the project. Outside Git use the highest ancestor with
`requirements.yaml`. Every file adds to its ancestors. Directories without a file
work too. A child can contain only `non_functional` or `docs`. Each file needs
at least one section. Include a shared rule in the narrowest common ancestor.

Agents manage the selected directory and its descendants. They read inherited
rules and follow links across the project. Explicit instructions authorize the stated
work. Before changing meaning beyond the authorized task or scope, explain
the intent and affected scopes and wait for approval. Check every scope that
inherits a shared rule. Mechanical edits that preserve meaning and applicability
can be made in any relevant file. Implementation may change code
wherever necessary for the task, after checking the rules applying there.
Package dependencies alone create no inheritance. Evaluate each application's
responsibility for shared capabilities separately.

Use a permanent repository-wide ID like `ACC-01`. Never reuse a retired ID.
The checker only sees current declarations. Optional `references` map locally
declared IDs to lists of related global IDs. Use bare IDs even for deferred
targets. Cycles are allowed. A link grants no authority to implement a
deferred item or edit another project's requirements.

- Quote YAML strings when needed, including strings containing `: ` or ` #`.
  Prefer explicit entries over aliases. The parser limits expansion.
- Grouped into `functional`, `non_functional`, optional `deferred`, plus any
  project-specific domain sections.
- Optional `goals` and `non_goals` lists at the top set the project's vision and
  its boundaries — plain one-liners, not requirements (`non_goals` is *not ever*,
  distinct from `deferred`'s *not yet*). Humans set these entries. Agents can
  draft or refine them on request and need approval before adding their wording.
- An optional `roles` map defines the actors named in `As a <role>` headings —
  each role mapped to a one-line description of who they are and their authority.
- An optional top-level `docs` map lists supporting material by filename
  (ubiquitous language, domain model, ADRs), each with a note on what it is and
  when to read it.
- Resolve docs relative to the declaring file. A leading slash selects the
  repository root. URLs remain unchanged.
- Authoring and discovery can make requested in-scope semantic changes.
  Implementation requires approval for unrequested semantic edits. An explicit
  request to implement a deferred item authorizes promoting it within scope
  while preserving its ID. Report specification changes.
  Never weaken requirements to make code pass.

## The format

Two files at the repo root define it:

- `requirements.template.yaml` — a ready-to-copy starter.
- `requirements.schema.json` — an optional, structure-only editor aid; the
  template's `$schema` field points at it.

## Skills

Three agent skills under `skills/` build on the format, each installable on its
own. The `@<skill>` selector picks one; omit it to install all three:

```
npx skills add andrioid/requirements-yaml@requirements-yaml
npx skills add andrioid/requirements-yaml@requirements-implement
npx skills add andrioid/requirements-yaml@requirements-discover
```

- **requirements-yaml** — the format: author, edit, and review a
  `requirements.yaml`.
- **requirements-implement** — build a change from a requirement: turn its
  capability into a test, implement, and cite the ID.
- **requirements-discover** — reverse-engineer a `requirements.yaml` from an
  existing codebase.

The workflow skills depend on `requirements-yaml`. Its scripts include a bundled
YAML reader. No dependency installation in the host project is needed.

## Start

Copy [the template](requirements.template.yaml) to `requirements.yaml`, keep its
header and replace the example sections. Optionally copy the schema alongside
it. The skills can also guide you through this by hand.

## Checker

Run with Node 22.18+ on the 22.x line or Node 24+. The checker runs directly
from its skill directory outside `node_modules`. No TypeScript install or
compilation is needed in the host project. Substitute the installed script path
for the example below. Run `--help` for the command list.

```sh
checker=skills/requirements-yaml/scripts/check.mts
node "$checker" check .
node "$checker" check examples/shopping-list/monorepo/apps/mobile --include-inherited
node "$checker" effective examples/shopping-list/monorepo/apps/mobile
node "$checker" resolve OFF-01
node "$checker" references SYNC-01 --json
node "$checker" check . --strict --no-coverage
```

| Command | Result |
|---|---|
| `check [directory or file]` | Global integrity and scoped findings. Directory checks include descendants. |
| `effective [directory]` | Inherited and local declarations, paths and source locations for that directory. |
| `resolve ID` | Owner, consuming entry points, statement and directly referenced requirements. |
| `references ID` | Incoming and outgoing links with locations. |
| `migrate-docs [directory]` | Preview path changes. Only explicit `--apply` writes files. |

All commands accept `--json`. A missing command defaults to `check`. The current
directory is the default scope. Discovery skips dependency and generated
directories, symlinks and nested repositories. Git discovery includes tracked
files and nonignored untracked files.

| Severity | Findings | Exit |
|---|---|---|
| Error | Invalid structure or YAML, duplicate IDs, conflicting inherited roles, unknown reference sources or targets | 1 |
| Warning | Grammar, roles, duplicate or self links, UNKNOWN-ID, DEFERRED-CITED, failed citation scan | 1 only with `check --strict` |
| Info | UNCITED and unconfirmed rationale | 0 |

Bad arguments, unknown lookups and operational failures exit 2. Citation
scanning uses Git in the selected subtree. Add `--include-inherited` to check
ancestor IDs against that same subtree. Outside Git or with `--no-coverage`,
scanning is skipped. The scanner finds exact ID tokens under known prefixes.
It excludes all YAML files (including copied specifications and CI workflows),
docs directories, common prose formats and generated paths. Other fixtures or data can still look like citations. A
citation indicates traceability. Verify behaviour separately.

## Migrating nested docs

Old nested files used repo-relative keys. Preview the selected subtree first.

```sh
node "$checker" migrate-docs apps
node "$checker" migrate-docs apps --apply
```

If only the old root target exists, `docs/auth.md` becomes `/docs/auth.md`.
A valid local-only path stays local. Review ambiguous, missing or colliding
paths manually. The migration skips URLs and shared YAML mappings. It checks every proposed
rewrite and destination file before writing. A failure during writes reports
completed files. There is no automatic rollback.
See the [changelog](CHANGELOG.md) for CLI changes.

## Developing

Use erasable TypeScript syntax in authored `.mts` files and explicit extensions in
relative imports. Node strips types at runtime. Strict checking runs separately
with `tsc --noEmit`. The generated `vendor/yaml.mjs` stays JavaScript.

Run `npm ci`, `npm run typecheck`, `npm test` and `npm run build` here to test and regenerate the
vendored bundle. Commit the generated file and licence with dependency updates.
See [parser selection](scripts/README.md) for the comparison and rebuild checks.
The [format skill](skills/requirements-yaml/SKILL.md) contains the authoring rules.
