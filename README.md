# Lead Generator

Sanitized case study for an AI-assisted lead research and scoring system.

This repository is a public portfolio version of a private automation concept.
It explains the architecture and engineering decisions without publishing a
usable n8n export, live endpoints, server details, provider configuration,
credentials, prompts, account identifiers, sheet schemas, or production payloads.

## Case Study

### Problem
Manual lead research breaks down when the same person has to discover accounts,
collect context, evaluate fit, prepare outreach notes, and keep the pipeline
clean. The hard part is not only finding leads. It is keeping the research,
scoring, review, and handoff process consistent enough that a human can trust
the queue.

### Solution
The private system uses an automation graph to move potential accounts through
research, enrichment, AI-assisted scoring, and review handoff. This public case
study keeps only the operating model visible.

```mermaid
flowchart LR
  A["Lead Source"] --> B["Research Queue"]
  B --> C["Company Context"]
  B --> D["Profile Context"]
  C --> E["AI Fit Analysis"]
  D --> E
  E --> F["Review Queue"]
  F --> G["Outbound Handoff"]
  G --> H["Status Tracking"]
```

### Engineering Decisions

- Separate discovery, enrichment, scoring, and human review into clear stages.
- Keep scoring explainable so a reviewer can understand why a lead moved forward.
- Store only structured status and summary data in the operating queue.
- Add pacing and duplicate controls before any outbound handoff.
- Keep provider credentials and source-specific logic outside the public artifact.

### Outcome
The workflow became a reusable internal pattern for turning broad research into
reviewable, prioritized lead opportunities. The public version demonstrates the
system design without exposing any reusable scraping logic or live operating
details.

## What This Shows

- Lead intake and enrichment orchestration
- AI-assisted fit scoring with human review
- Multi-stage queue design
- Duplicate and status control
- Safe public documentation of a private automation system

## What Is Intentionally Missing

- No importable n8n workflow
- No node parameters
- No live webhook or server URL
- No provider-specific scraping configuration
- No real prompts or scoring formulas
- No sheet IDs, table names, account IDs, or production examples

## Repository Structure

```text
docs/architecture.md                     Sanitized architecture notes
scripts/validate-public-case-study.mjs   Leak and export-shape validation
SECURITY.md                              Public handling policy
package.json                             Validation command
```

## Validate

```bash
npm test
```

The validator blocks common secret formats, URLs, webhook paths, credential
blocks, local paths, n8n export shapes, and private terms supplied through
`SHOWCASE_PRIVATE_TERMS`.

## Note

This is a case study, not a template. It is designed to show judgment,
architecture, and hygiene without giving away a working implementation.
