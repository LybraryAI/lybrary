# Prevent AI website slop with Anti-Slop

Give your coding agent a specific design problem before it writes CSS. Lybrary’s Anti-Slop skill asks what visitors need to decide and what they could see on the page that would help them decide.

## Change the brief

Consider a field recorder for musicians. A vague brief like “Build a premium landing page with a gradient hero and three feature cards” could describe almost any product. Try this instead.

```text
Design a landing page for a pocket field recorder. Visitors need to know whether they can mark a take with gloves on. Make the physical record and marker buttons the focus. Use the supplied product photo and verified dimensions. If either is missing, ask for it. Keep the existing buy link and keyboard navigation.
```

The second brief gives you a test. Can someone point to the marker button and understand its size before scrolling? If the product name changed to a calendar app, the composition would stop making sense.

## Inspect the design skill

Read the [Anti-Slop Markdown](https://lybrary.ai/packages/lybrary/anti-slop/SKILL.md). From a project with the [52-package catalog](https://lybrary.ai/packages/), preview the optional skill.

```sh
node ./lybrary find "make my landing page less generic"
node ./lybrary inspect anti-slop
node ./lybrary install anti-slop --dry-run
```

Confirm `lybrary/anti-slop` and review the files. Older snapshots with 25 packages need the [catalog options](https://lybrary.ai/docs/discovery/) before continuing.

## Apply it to one screen

After approval, install the skill. Read the installed copy before enabling it.

```sh
node ./lybrary install anti-slop
```

```sh
node ./lybrary enable anti-slop
node ./lybrary context "anti slop" --json
```

Ask your agent to read the matching entry and use the revised brief. Keep the first pass small.

```text
Use the active Anti-Slop skill to critique the first viewport against my brief. Identify one interchangeable element, sketch a replacement in words and explain what to preserve. Wait for review before editing.
```

## Compare the actual pages

Capture the original and revised pages at the same desktop and phone widths. Hide the brand and ask someone what the product does. Check the marker detail, focus order, reduced motion and the path to purchase. Reject invented claims and any redesign that makes the primary task harder.

Anti-Slop supplies design guidance. It does not detect whether a human or an AI made a page. Disable it with `node ./lybrary disable anti-slop` when the review is complete.
