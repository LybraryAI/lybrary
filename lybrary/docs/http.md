# Anonymous package access

GET https://lybrary.ai/catalog/catalog.json for the existing schemaVersion 1 package records. Each filename is relative to /catalog/. See [JSON Schema](https://lybrary.ai/catalog/schema.json). The enriched [discovery index](https://lybrary.ai/catalog/discovery.json) adds absolute links, category, tags, provenance, use cases and compatibility without changing strict CLI records. Null dates indicate unavailable publication history.

    curl -fsS https://lybrary.ai/catalog/discovery.json
    curl -fsS https://lybrary.ai/packages/lybrary/release-notes/metadata.json
    curl -fsS https://lybrary.ai/packages/lybrary/release-notes/1.0.0/SKILL.md

For example the metadata includes id lybrary/release-notes and version 1.0.0. Filter packages locally by category, tags, description or id. Read versions for known builds, then use the versioned metadata, entryUrl and downloadUrl. Compute SHA-256 on downloaded bytes and compare against sha256 from the trusted catalog before opening. Fetch release.json for Core. Unknown static paths return HTTP 404. Re-fetch latest metadata and compare semantic versions before an update. No query API, cookies, authentication or JavaScript are needed. Use direct .md URLs instead of Accept negotiation.

See [security](security.md) before activating any package.
