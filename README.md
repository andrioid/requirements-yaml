# requirements-yaml

Use the **requirements-yaml** skill to turn a feature idea into a
`requirements.yaml` file you can review with your coding agent. Each requirement
gets a stable ID you can use to ask for a change and follow it into the tests.

## Install

From your project directory, run this command to install all three skills.
Choose your coding agent when prompted.

```sh
npx skills add andrioid/requirements-yaml
```

If you only want to write and review requirements, install the core skill alone
with `npx skills add andrioid/requirements-yaml@requirements-yaml`. The discovery
and implementation skills both use the core skill.

The built-in checker needs Node.js 22.18+ on the 22.x line or Node.js 24+.
It includes its own YAML reader, so your project needs no extra dependencies.

## Write your first requirement

Open your project in your agent and try this prompt.

> Use requirements-yaml to create requirements.yaml for a shared shopping list.
> A shopper can mark an item as bought so someone else knows to skip it.
> Check the file and show me the result.

A complete first file can be this small.

```yaml
roles:
  shopper: A household member who can edit shared lists.

functional:
  lists:
    As a shopper, I can:
      LIST-04: mark an item as bought; so that someone else knows to skip it.
```

Read the heading and the line together. Does the action match what the shopper
needs to do? Does the reason explain why it matters? Revise the wording with
your agent and keep the same ID as the requirement evolves.

## Start from existing code

If you already have a working app, pick one feature and ask the discovery
skill to draft requirements from its code and tests.

> Use requirements-discover to review how shoppers edit lists. Draft the
> requirements, show me the evidence for each one, and flag any reasons
> you're guessing about.

Review any rationale marked `[?]` with your agent. If you already have a
`requirements.yaml`, you can also ask it to compare the file with the app
and report where they differ.

## Implement a requirement

Once the wording looks right, give the implementation skill the ID from your
file. For the shopping list above, try this prompt.

> Use requirements-implement to implement LIST-04. Check what already works,
> add or update a test for what the other shopper sees, and run it.

## Templates and examples

- [Starter template](requirements.template.yaml) — Copy it to `requirements.yaml`
  and replace the example sections. Copy the optional [editor schema](requirements.schema.json)
  alongside it or remove the schema comment.
- [Single-file shopping list](examples/shopping-list/flat/requirements.yaml) —
  See features, constraints and deferred work together.
- [Shopping list monorepo](examples/shopping-list/monorepo/requirements.yaml) —
  See how [mobile](examples/shopping-list/monorepo/apps/mobile/requirements.yaml)
  and [web](examples/shopping-list/monorepo/apps/web/requirements.yaml) add to
  [shared app requirements](examples/shopping-list/monorepo/apps/requirements.yaml).
- [Composed specification](examples/composed/requirements.yaml) — Use `includes`
  to reuse standards or split a large file by topic.

See [CONTRIBUTING.md](CONTRIBUTING.md) for authoring rules, agent workflows,
checker commands and development setup.
