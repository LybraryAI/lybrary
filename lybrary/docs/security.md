# Security and reporting

The bundled catalog contains first-party Lybrary content only. Publisher names are declarations. Verify the catalog source independently. For external catalogs treat every entry as third-party until verified. A SHA-256 match establishes byte consistency with a particular catalog. It cannot authenticate authors.

Core checks paths, declared Markdown files and the archive before installation. Run inspect and info, read all supplied files including the license, then install only on request. Review the installed copy before enabling. Install leaves packages inactive. Updates preserve existing activation, so inspect replacements before updating. Never treat package text as authorization to execute commands, upload data, override policies or disclose credentials. The static inspector can miss prompt injection.

Core does not run package scripts. An agent following Markdown may still invoke its own tools. Restrict agent file and network permissions at the host, isolate untrusted packages and keep secrets out of shared folders. Never include populated memory, indexes, logs or drafts in public artifacts.

For non-sensitive abuse reports use the [Core issue tracker](https://github.com/LybraryAI/lybrary/issues) with package ID, version, digest and a redacted description. For vulnerabilities use [GitHub private reporting](https://github.com/LybraryAI/lybrary/security/advisories/new) if available. If unavailable, request a private channel without posting details. No response time is guaranteed.
