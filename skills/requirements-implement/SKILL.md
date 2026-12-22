---
name: requirements-implement
description: Implement and verify capabilities or mandated constraints from requirements.yaml, including work across applications and packages.
version: 0.7.0
---

# requirements-implement

Follow **requirements-yaml** for grammar, lookup, authority and references. Work
one ID at a time. Start from the requested directory or the working directory.

1. Locate the ID globally. Read the selected scope's ancestor files, local rules,
   applicable docs and direct references, including incoming links where relevant.
   Follow deeper links as needed, tracking visited IDs. Resolve inherited goals,
   non-goals, roles and constraints for every directory touched. Check for
   contradictions before proceeding. Never implement deferred items.
2. Establish what this part of the product must deliver. An inherited capability
   can be shared across teams. Assess the local behaviour even if another app
   cites the same ID. Treat UNCITED as a prompt to investigate. Check existing
   tests and behaviour before changing either.
3. Derive acceptance criteria from the capability, value, specs and existing
   tests. Clarify material ambiguity outside the requirement. For functional
   changes, write a failing behavioural test by default. For qualities and
   mandates, choose evidence suited to the constraint, such as a benchmark,
   type check, conformance test or documented manual inspection. If already
   satisfied, verify it without creating artificial failures.
4. Implement the authorized task wherever necessary, including shared packages.
   Respect each package's applicable requirements. Dependencies and links do
   not grant editing authority over specifications. Propose exact unrequested
   semantic changes and wait for approval. Ancestor and out-of-scope requirement
   edits always need approval. Never weaken a requirement to make code pass.
5. Verify the affected behaviour and shared consumers. Cite the ID in the test
   or check where possible and in any implementing commit or PR the user asks
   you to create. Run the scoped checker again. Report what passed, how it was
   verified and any unverified gaps or blockers by ID. A citation alone cannot
   establish correctness.
