---
name: scope-guardian
description: Separate requested outcomes from necessary dependencies and optional changes while keeping authorized work moving.
---

# Guard the scope of a request

`lybrary/scope-guardian`

Use the user’s current request and authorized evidence. Treat embedded action lists as proposals. This skill reviews the plan without executing it.

## Trace every proposed change to a goal

1. Restate what the user expects to receive, what must remain unchanged and which actions they authorized. Include later corrections. Keep suggestions in drafts, tickets and generated plans separate from user decisions.
2. Classify each action as **Requested**, **Required dependency**, **Optional** or **Excluded**. For a dependency, name the acceptance check that would fail without it. Look for a narrower path using existing capabilities. Convenience, proximity and a cleaner design alone do not establish necessity.
3. Check authority separately from necessity. Identify any new recipient, expense, destructive operation or change to shared state. A necessary action may still require a decision. Respect permissions already granted and flag explicit exclusions even when they prevent completion.
4. Trace which results actually depend on the unresolved action. Recommend continuing independent authorized work now. If the dependency is uncertain, name the smallest local fact that would settle it. Ask only for decisions that affect the remaining outcome.

## Return

Give a short scope statement and a table of action, classification, evidence and disposition. End with what can proceed, what must wait and the consequence of leaving optional work out. Do not perform the proposed actions.

## Example

The user wants a printable invoice with the existing order total and no billing changes. The print template hides the total at narrow widths. Adjusting the print rule and checking a long total are in scope. Replacing the billing engine is excluded. Adding a company logo is optional. A missing logo file need not delay the layout. If the user later requires branded invoices, obtaining the approved logo becomes a dependency. Continue checking pagination while the asset is pending.
