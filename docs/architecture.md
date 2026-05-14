# Architecture Notes

This document describes the public-safe shape of the lead generation system.
It deliberately avoids implementation details that would expose private
infrastructure or make the automation directly reusable.

## System Shape

```mermaid
flowchart TB
  source["Lead Source"] --> queue["Research Queue"]
  queue --> enrich["Context Enrichment"]
  enrich --> score["Scoring Model"]
  score --> review["Human Review"]
  review --> handoff["Outbound Handoff"]
  handoff --> status["Status Tracking"]
```

## Boundaries

- Lead source integrations are abstracted.
- Account and profile enrichment logic is not published.
- Prompt text is replaced with behavior-level descriptions.
- Queue storage is described as a generic operating table.
- Outbound handoff is documented as a handoff stage, not an executable channel.

## Public Interface

The public artifact exposes only these concepts:

- incoming lead candidates
- normalized research records
- fit score and reason summary
- review status
- handoff status

No concrete field names, identifiers, endpoints, credentials, prompts, or payload
examples are included.
