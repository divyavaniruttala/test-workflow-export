---
name: read-confluence
description: >
  Search Confluence for relevant pages and load them as context
  before running a workflow step.
---

# Read Confluence (space `https://chaitrapatgar.atlassian.net/wiki/spaces/~7120201b249577171c4b2ba22d47121e33ce16/pages/164078/Explore+Confluence+Features`)

> **User-triggered**: Run `/read-confluence` before any step where
> existing Confluence documentation should inform the output.

## How to use

Describe what you are looking for. Example:

```
/read-confluence
Find any existing architecture decisions and API contracts for the booking feature.
```

## Steps

Use the **Confluence MCP** tools in this order:

1. Call `search_content` with keywords from the user's request to find matching pages.
2. For each relevant result, call `get_page` to load the full page content.
3. Summarise what was found and confirm it has been loaded as context.
4. Proceed with the next workflow step using this content as grounding.

> If no pages match, say so clearly and ask the user whether to proceed without Confluence context.

