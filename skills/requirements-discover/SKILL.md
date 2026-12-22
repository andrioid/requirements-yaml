---
name: requirements-discover
description: Discover requirements from code and tests or reconcile existing requirements.yaml files with actual behaviour across a project subtree.
version: 0.8.0
---

# requirements-discover

Use **requirements-yaml** for grammar, inheritance, authority and global IDs.
Work within the requested subtree, defaulting to the current directory. Read
ancestor context, relevant docs and direct references first. Follow further
links when useful, tracking visited IDs. Check which scopes each proposed
edit affects. For semantic changes beyond the authorized task or scope, explain
the intent and impact and wait for approval. Never infer goals or non-goals.

## Discover

1. Map observable behaviour from routes, public APIs, jobs, UI actions, CLI
   commands and tests. Use workspace manifests to understand boundaries.
   Package dependencies do not imply inheritance.
2. Respect existing file boundaries and follow nested includes.
   Check all consumers before changing a shared declaration. With no existing specification, start with
   one file. Suggest useful splits before creating nested files. Avoid duplicating
   inherited capabilities. Check the global index before allocating IDs.
3. Describe what a role can accomplish and why it matters. Developers and
   consuming applications can be roles. Ground the capability in evidence.
   Source rationale or mark a best guess with `so that [?] …`.
4. Inspect configuration, middleware and CI for evidence of qualities. Record
   technology mandates only when confirmed by the human or project policy.
   Keep observed implementation choices in discovery notes.
5. Include relevant existing docs. Link related IDs from their owning file.

## Reconcile

Compare the same surface map against existing requirements. Preserve IDs and
confirmed rationale. Distinguish missing requirements, implementation drift,
conflicts, duplication and possible changes of ownership. Apply requested
in-scope semantic work. Flag ambiguous intent for review and never rewrite a
requirement just to match the code. Treat UNKNOWN-ID as a lead to investigate.

## Done

Check the selected scope, review unconfirmed rationale and report evidence,
unmapped behaviours and intentional exclusions. Use the schema when available.
