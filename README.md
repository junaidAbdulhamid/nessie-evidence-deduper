# Evidence Ledger · Nessie concept

**Three hits may have only one origin.** Evidence Ledger groups copied summaries by where the claim actually started, keeps independent confirmations separate, and shows disputes and gaps without hiding them.

This is an independent, local-only portfolio prototype inspired by [Nessie's Library and source metadata](https://nessielabs.com/docs/library) and [Nessie's cross-tool context product](https://nessielabs.com/). It uses a synthetic fixture, has no affiliation with Nessie and does not connect to an account. Nessie's public materials document grounding in original sources; this project demonstrates a distinct, explicitly modeled counting policy without asserting what their private product does.

## Run it

No dependencies or credentials. Use Node.js 20+.

```sh
npm test
npm run demo
node cli.mjs ./sample.json
cat sample.json | node cli.mjs -
```

For the visual demo, run `npm start` with Python 3 installed and open http://127.0.0.1:8000. The bundled story loads immediately. Edit any record's `refs`, click **Run audit**, and see the affected results recover or become unresolved. **Reset example** restores the example. The app is static and deployable from the repository root without a build step. It never uploads inputs.

### What to look for

| Audit of the bundled synthetic example | Result |
| --- | --- |
| Total retrieved records | 6 |
| Independent supporting origins | 2 |
| Independent disputing origins | 1 |
| Unresolved records | 1 |

The architecture review and two downstream summaries contribute **one** supporting origin. A separate deployment audit adds another. An on-call report independently disputes the claim. A planning thread without provenance stays visible but contributes zero origins.

## Input and behavior

Pass a JSON object containing `records`. Each row requires a unique nonempty string `id`, a caller-supplied `claim` identifier, a `label`, and a `stance` of `supports` or `disputes`:

- `kind: "primary"` → supply a canonical `sourceId`. Separate documents are only independent if their canonical source IDs are independently grounded. Use the same canonical ID across repeated ingest imports.
- `kind: "copy"` → supply `refs`, a list of record IDs. References may be transitive or point to multiple original sources. An empty list is allowed but unresolved. Sort order is irrelevant.
- A missing link, cycle, cross-claim link, or stance mismatch marks the referring record unresolved. A partially invalid lineage does not contribute through that record even if it includes one valid reference. Repeating a verified primary source or referencing it through multiple paths does not add to its count.
- Distinct origins on each side are shown separately. If one canonical origin is labeled both ways for one claim, it is flagged rather than counted as two sources.
- Output is deterministic for a given input. The CLI exits 1 on malformed input and 0 on a completed audit, even when some records are unresolved.

This is not a truth judge or automatic lineage extractor. Counts are conditional on caller-supplied claim IDs, source IDs, stances and links. Claims are not matched semantically, generic text similarity is not used, and the system cannot discover hidden common origins or revocations by itself. The input caps at 500 records and 50 links per copy. A real integration should use only authorized provenance from retrieval and avoid displaying inaccessible origins.

## Verification

Run `npm test` for fixture logic, source aliases, diamonds, transitive lineage, empty and malformed input, unknown references, cycles, claim separation, contradictory stances, ordering and the CLI. The same ES module powers the browser and CLI.
