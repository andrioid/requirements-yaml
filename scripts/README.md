# YAML reader

[Read the original yaml 2.9.1 source on GitHub](https://github.com/eemeli/yaml/tree/1440ecd3d1bff41e4ac399f8f6839e810328bd16/src).

The comparison used duplicate quoted keys, a quoted scalar with a trailing
comment and an alias, and a nested alias fixture with an expansion budget of 4.

| Candidate | Duplicate keys | Source-preserving edits | Alias fixture | Minified Node bundle | Licence |
|---|---|---|---|---|---|
| yaml 2.9.1 | Diagnostic and retained pairs | Document nodes expose source ranges | Exceeded budget and stopped | ~116 KB | ISC |
| js-yaml 4.1.1 | Load failed with location | Plain loaded values lacked ranges | Loaded with the same option | ~40 KB | MIT |

Choose yaml for source locations, comment-preserving edits and bounded aliases.
The checker keeps pairs visible for ID-specific diagnostics. It checks expansion
with a limit of 100 before traversing the format. Only explicit migration applies
source edits, using key ranges from the original text.

The shipped bundle uses the portable ESM entry to avoid dynamic CommonJS
imports in Node. It is minified (about 98 KB). The build uses the installed
version to link its source tag in the first line of the bundle. No parser is installed in consumer repos.

From the project root, run `npm ci`, `npm run typecheck`, `npm run build`, then `npm test`.
Rebuild once more and compare the bundle and licence with the first build.
Review any differences in `skills/requirements-yaml/scripts/vendor/` before
updating the pinned package and lockfile. The comparison candidate is not a
development dependency.
