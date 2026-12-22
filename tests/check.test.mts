import type {
  Finding,
  Requirement,
  Link,
} from "../skills/requirements-yaml/scripts/lib/types.mts";
import type { Change } from "../skills/requirements-yaml/scripts/lib/docs.mts";
import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  cpSync,
  symlinkSync,
  linkSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync, execFileSync } from "node:child_process";
import { Ajv2020 as Ajv } from "ajv/dist/2020.js";
import { parse } from "yaml";
const cli = resolve("skills/requirements-yaml/scripts/check.mts");
const base =
  "non_functional:\n  technology:\n    FIX-01: use TypeScript; so that types are shared.\n";
// Fields asserted by the CLI fixtures, keyed by subcommand.
type Responses = {
  check: {
    files: string[];
    counts: Record<string, number>;
    coverageRan: boolean;
    cited?: string[];
  };
  effective: {
    files: string[];
    requirements: Requirement[];
    docs: { target: string }[];
  };
  resolve: { direct: Requirement[]; consumers: string[] };
  references: { incoming: Link[] };
  "migrate-docs": { changes: Change[]; applied: boolean };
};
function repo(t: TestContext, git = true) {
  const cwd = mkdtempSync(join(tmpdir(), "ry-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  if (git) execFileSync("git", ["init", "-q"], { cwd });
  function put(file: string, text: string | Buffer) {
    const path = join(cwd, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  function run<C extends keyof Responses>(command: C, ...args: string[]) {
    const r = spawnSync(process.execPath, [cli, command, ...args, "--json"], {
      cwd,
      encoding: "utf8",
    });
    assert.ok(r.stdout, r.stderr);
    const data: Responses[C] & { findings: Finding[]; error?: string } =
      JSON.parse(r.stdout);

    return {
      ...data,
      status: r.status,
      kinds: data.findings.map((f) => f.kind),
    };
  }
  return { cwd, put, run };
}
test("quoted duplicates and comments", (t) => {
  const { put, run } = repo(t);
  put(
    "requirements.yaml",
    base + "    'FIX-01': repeat; so that duplication is visible.\n",
  );
  assert.ok(run("check").kinds.includes("DUPLICATE-ID"));
  put(
    "requirements.yaml",
    "deferred: # later\n  area:\n    '[deferred] FUT-01': 'try it; so that it works.' # ok\n",
  );
  const x = run("check");
  assert.equal(x.counts.deferred, 1);
  assert.deepEqual(x.kinds, []);
});
test("fatal git errors never masquerade as missing citations", (t) => {
  const { put, run, cwd } = repo(t);
  put("requirements.yaml", base);
  execFileSync("git", ["config", "grep.patternType", "bogus"], { cwd });
  const x = run("check");
  assert.equal(x.coverageRan, false);
  assert.ok(!x.kinds.includes("UNCITED"));
});
test("shopping list examples and starter validate, portable offline execution", (t) => {
  const { put, run, cwd } = repo(t);
  cpSync("examples/shopping-list", cwd, { recursive: true });
  cpSync(dirname(cli), join(cwd, "scripts"), { recursive: true });
  const validate = new Ajv({ strict: false }).compile(
    JSON.parse(readFileSync("requirements.schema.json", "utf8")),
  );
  const x = run("check", "--no-coverage");
  assert.equal(x.status, 0, JSON.stringify(x));
  assert.equal(x.files.length, 6);
  for (const f of [...x.files, "requirements.template.yaml"]) {
    const text = readFileSync(
      f === "requirements.template.yaml" ? f : join(cwd, f),
      "utf8",
    );
    assert.ok(validate(parse(text)), JSON.stringify(validate.errors));
  }
  const a = run("check", "flat"),
    b = run("check", "monorepo");
  assert.equal(a.counts.requirements, 16);
  assert.equal(b.counts.requirements, 16);
  assert.equal(a.counts.info, 15);
  assert.equal(b.counts.info, 15);
  assert.equal(
    run("effective", "monorepo/apps/mobile").requirements.length,
    14,
  );
  assert.equal(run("resolve", "OFF-01").direct.length, 2);
  assert.equal(run("references", "SYNC-01").incoming[0].source, "OFF-01");
  put("requirements.template.yaml", readFileSync("requirements.template.yaml"));
  assert.equal(
    run("check", "requirements.template.yaml").counts.requirements,
    6,
  );
  execFileSync(process.execPath, ["scripts/check.mts", "check", "--strict"], {
    cwd,
  });
});
test("global identity, local citations, inherited roles and scoped checks", (t) => {
  const { put, run } = repo(t);
  put("requirements.yaml", "roles:\n  shopper: a shopper.\n" + base);
  put(
    "apps/web/requirements.yaml",
    "functional:\n  item:\n    As a shopper, I can:\n      FIX-02: add an item; so that I remember.\nreferences:\n  FIX-02: [FIX-01]\n",
  );
  put("apps/mobile/test.ts", "FIX-01");
  put("apps/web/test.ts", "FIX-02X test_FIX-01Y xFIX-01 FIX-02");
  put("apps/web/docs/note.txt", "FIX-01");
  put("apps/web/dist/out.js", "FIX-01");
  put("node_modules/x/requirements.yaml", base);
  put(".gitignore", "other/\n");
  put("other/requirements.yaml", base);
  assert.deepEqual(run("check").kinds, []);
  assert.deepEqual(run("check", "apps/web").kinds, []);
  const inherited = run("check", "apps/web", "--include-inherited");
  assert.deepEqual(inherited.kinds, ["UNCITED"]);
  assert.equal(inherited.findings[0].id, "FIX-01");
  assert.equal(run("check", "apps").counts.requirements, 1);
  put("apps/web/test.ts", "FIX-21");
  assert.equal(run("check", "apps/web", "--strict").status, 1);
  assert.equal(run("check", "apps/web").status, 0);
  put("apps/mobile/requirements.yaml", base);
  assert.ok(run("check", "apps/web").kinds.includes("DUPLICATE-ID"));
});
test("references, role conflicts, strictness and deferred citations", (t) => {
  const { put, run } = repo(t);
  put("requirements.yaml", base + "references:\n  FIX-01: [FIX-02]\n");
  put(
    "sub/requirements.yaml",
    base.replace("01", "02") +
      "references:\n  FIX-02: [FIX-01, FIX-01, FIX-02]\n",
  );
  assert.deepEqual(run("check", "--no-coverage").kinds, [
    "DUPLICATE-REFERENCE",
    "SELF-REFERENCE",
  ]);
  put(
    "sub/requirements.yaml",
    "roles:\n  user: A person.\nreferences:\n  FIX-01: [BAD-01]\n",
  );
  put(
    "requirements.yaml",
    "roles:\n  user: Someone else.\n" +
      base +
      'deferred:\n  x:\n    "[deferred] X-01": try it; so that it works.\n',
  );
  put("src.ts", "X-01");
  const x = run("check");
  for (const k of [
    "ROLE-CONFLICT",
    "UNKNOWN-SOURCE",
    "BROKEN-REFERENCE",
    "DEFERRED-CITED",
  ])
    assert.ok(x.kinds.includes(k), k);
  assert.equal(x.status, 1);
});
test("preview, apply, preserve comments and ambiguous paths, repeat safely", (t) => {
  const { put, run, cwd } = repo(t);
  put("requirements.yaml", base);
  const file = "apps/web/requirements.yaml";
  const before =
    "docs:\n  guide.md: 'a guide' # note\n  a.md: both\n  b.md: local\n  https://example.org: url\n";
  put(file, before);
  for (const f of ["guide.md", "a.md", "apps/web/a.md", "apps/web/b.md"])
    put(f, "");
  assert.equal(run("migrate-docs", "apps/web").changes.length, 2);
  assert.equal(readFileSync(join(cwd, file), "utf8"), before);
  assert.equal(run("migrate-docs", "apps/web", "--apply").applied, true);
  assert.equal(
    readFileSync(join(cwd, file), "utf8"),
    before.replace("guide.md", '"/guide.md"'),
  );
  assert.equal(
    run("migrate-docs", "apps/web").changes.filter((c) => c.to).length,
    0,
  );
  assert.equal(
    run("effective", "apps/web").docs[0].target,
    join(cwd, "guide.md"),
  );
});
test("non-Git root, invalid YAML, aliases, grammar and symlinks", (t) => {
  const { put, run, cwd } = repo(t, false);
  put("requirements.yaml", "goals: [Share]\n");
  put("a/requirements.yaml", "docs:\n  a: &desc text\n  b: *desc\n");
  symlinkSync(cwd, join(cwd, "a/loop"), "dir");
  assert.equal(run("effective", "a").files.length, 2);
  put("a/requirements.yaml", "goals: [");
  assert.ok(run("check").kinds.includes("INVALID-YAML"));
  put("a/requirements.yaml", "goals: [&x something," + "*x,".repeat(105) + "]");
  assert.ok(run("check").kinds.includes("INVALID-YAML"));
  put(
    "a/requirements.yaml",
    base.replace("use TypeScript; so that types are shared.", "missing"),
  );
  assert.deepEqual(run("check").kinds, ["NO-SO-THAT", "NO-PERIOD"]);
});
test("nested YAML and prose never count as code even after git add", (t) => {
  const { put, run, cwd } = repo(t);
  put("requirements.yaml", base);
  put(
    "apps/web/requirements.yaml",
    base.replace("01", "02") + "references:\n  FIX-02: [FIX-01]\n",
  );
  put("apps/web/guide.md", "FIX-01 FIX-02");
  put("apps/web/docs/example.js", "FIX-01 FIX-02");
  execFileSync("git", ["add", "."], { cwd });
  const x = run("check", "--strict");
  assert.equal(x.status, 0);
  assert.deepEqual(x.kinds, ["UNCITED", "UNCITED"]);
});
test("unconfirmed rationale, custom groups, unknown command and no Git root", (t) => {
  const { put, run } = repo(t, false);
  assert.equal(run("check").status, 2);
  put(
    "requirements.yaml",
    "domain:\n  policy:\n    DATA-01: share lists; so that [?] shoppers can coordinate.\n",
  );
  assert.equal(run("check", "--strict").counts.unresolved, 1);
  assert.equal(run("resolve", "BAD-01").status, 2);
  assert.equal(run("migrate-docs", "--force").status, 2);
  assert.equal(run("check", "--apply").status, 2);
});
test("migration skips aliases, collisions and missing paths", (t) => {
  const { put, run, cwd } = repo(t);
  put("requirements.yaml", base);
  put("guide.md", "doc");
  const text =
    "docs:\n  guide.md: original\n  /guide.md: root\n  missing.md: missing\n";
  put("app/requirements.yaml", text);
  const x = run("migrate-docs", "app", "--apply");
  assert.equal(x.changes.filter((x) => x.skipped).length, 2);
  assert.equal(readFileSync(join(cwd, "app/requirements.yaml"), "utf8"), text);
});

test("migration never renames IDs via a shared docs map", (t) => {
  const { put, run, cwd } = repo(t);
  const file = "app/requirements.yaml";
  const text =
    "docs: &shared\n  GUIDE-01: share lists; so that shoppers coordinate.\nnon_functional:\n  area: *shared\n";
  put(file, text);
  put("GUIDE-01", "shared guide");
  for (const flags of [[], ["--apply"]]) {
    const result = run("migrate-docs", "app", ...flags);
    assert.deepEqual(result.kinds, ["DOC-REVIEW"]);
    assert.ok(result.changes[0].skipped);
    assert.equal(readFileSync(join(cwd, file), "utf8"), text);
  }
  assert.equal(run("resolve", "GUIDE-01").status, 0);
});

test("migration preflights later hard links before writing earlier files", (t) => {
  const { put, run, cwd } = repo(t);
  const text = "docs: {guide.md: guide}\n";
  put("guide.md", "shared guide");
  const files = ["a/requirements.yaml", "b/requirements.yaml"];
  for (const file of files) put(file, text);
  linkSync(join(cwd, files[1]), join(cwd, "linked"));
  const result = run("migrate-docs", "--apply");
  assert.equal(result.status, 2);
  assert.match(result.error ?? "", /b[/\\]requirements.yaml/);
  for (const file of files)
    assert.equal(readFileSync(join(cwd, file), "utf8"), text);
});

test("explicit check ignores renamed YAML copies and retains real code citations", (t) => {
  const { put, run } = repo(t);
  put("requirements.template.yaml", base);
  put("requirements.copy.yaml", base);
  put("fixtures/starter.yml", base);
  const check = () => run("check", "requirements.template.yaml");
  assert.deepEqual(check().kinds, ["UNCITED"]);
  put("src/test.ts", "// FIX-01");
  assert.deepEqual(check().cited, ["FIX-01"]);
});

test("nested includes preserve sources, deduplicate diamonds and inherit by consumer", (t) => {
  const { put, run, cwd } = repo(t);
  put("requirements.yaml", "goals: [Common goal]\n");
  put("app/requirements.yaml", "includes: [left.yaml, right.yaml]\n");
  put("app/left.yaml", "includes: [../shared/tech.yaml]\nroles: {user: Customer}\n");
  put("app/right.yaml", "includes: [../shared/./tech.yaml]\n" + base);
  put("shared/tech.yaml", `functional:
  accounts:
    As a user, I can:
      ACC-01: sign in; so that I can view orders.
references: {ACC-01: [FIX-01]}
docs: {notes.md: Read first}
non_goals: [No ads]
deferred:
  future:
    "[deferred] FUT-01": wait; so that planning can finish.
`);
  put("other/requirements.yaml", "includes: [../shared/tech.yaml]\nroles: {admin: Owner}\n");
  put("app/sub/requirements.yaml", "includes: [../../shared/tech.yaml]\n");
  const x = run("effective", "app/sub");
  assert.equal(x.status, 0);
  assert.equal(x.requirements.length, 3);
  assert.equal(x.requirements[0].file, "shared/tech.yaml");
  assert.equal(x.docs[0].target, join(cwd, "shared/notes.md"));
  assert.equal(run("effective", "shared").requirements.length, 0);
  assert.equal(run("check", "app", "--no-coverage").counts.deferred, 1);
  assert.deepEqual(run("check", "app", "--no-coverage").kinds, []);
  assert.ok(run("check", "other").kinds.includes("ROLE-UNDEFINED"));
  const resolved = run("resolve", "ACC-01");
  assert.equal(resolved.direct[0].id, "FIX-01");
  assert.deepEqual(resolved.consumers, [
    "app/requirements.yaml",
    "app/sub/requirements.yaml",
    "other/requirements.yaml",
  ]);
  assert.equal(run("references", "FIX-01").incoming.length, 1);
  put("app/sub/requirements.yaml", "roles: {user: Conflicting}\n");
  assert.ok(run("check").kinds.includes("ROLE-CONFLICT"));
  put("other/extra.yaml", base);
  put("other/requirements.yaml", "includes: [extra.yaml]\n");
  assert.ok(run("check").kinds.includes("DUPLICATE-ID"));
});

test("includes reject cycles, missing paths, globs and repository escapes", (t) => {
  const { put, run, cwd } = repo(t, false);
  const outside = repo(t, false);
  outside.put("outside.yaml", base);
  symlinkSync(join(outside.cwd, "outside.yaml"), join(cwd, "link.yaml"));
  put("requirements.yaml", `includes:
  - cycle.yaml
  - missing.yaml
  - "../outside.yaml"
  - link.yaml
  - "*.yaml"
  - https://example.com/file.yaml
  - /absolute.yaml
`);
  put("cycle.yaml", "includes: [requirements.yaml]\n");
  const x = run("check");
  assert.equal(x.status, 1);
  assert.equal(x.counts.requirements, 0);
  assert.equal(x.kinds.filter((k) => k === "INVALID-INCLUDE").length, 6);
  assert.ok(x.findings.some((f) => f.kind === "INCLUDE-CYCLE" && f.file === "cycle.yaml"));
  put("requirements.yaml", "includes: []\n");
  assert.ok(run("check").kinds.includes("INVALID-STRUCTURE"));
});

test("schema accepts the composed example and rejects malformed includes", () => {
  const validate = new Ajv({ strict: false }).compile(
    JSON.parse(readFileSync("requirements.schema.json", "utf8")),
  );
  for (const file of [
    "requirements.yaml",
    "accounts.yaml",
    "standards/requirements.tech.yaml",
  ]) {
    const doc = parse(readFileSync(join("examples/composed", file), "utf8"));
    assert.ok(validate(doc), JSON.stringify(validate.errors));
  }
  for (const includes of [[], [42], "file.yaml", ["*.yaml"], ["/file.yaml"]])
    assert.equal(validate({ includes }), false);
});
