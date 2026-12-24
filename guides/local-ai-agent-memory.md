# Keep AI agent memory local to your project

Lybrary Core stores a decision and the next step in a Markdown file inside your project. The local CLI needs Node.js 22+ and runs without a cloud account, a vector database or a background server.

## Choose where memory lives

Try a disposable folder first. Use the [installation guide](https://lybrary.ai/docs/quickstart/) or transfer a verified standalone launcher to an offline machine. Keep the launcher outside the project. Manual mode leaves client instruction files alone.

From the project root, check the installation and read the current state.

```sh
node ./lybrary doctor
node ./lybrary resume
```

If a checkpoint exists, leave it intact. The following example assumes an empty handoff and memory enabled.

## Save a first checkpoint

Preview a decision and a concrete follow-up. Use non-sensitive examples because terminal history can retain command arguments.

```sh
node ./lybrary checkpoint --decision "Keep exports offline." --next "Test export in airplane mode."
```

Check the preview and destination. To save that first checkpoint, run the approved command with `--apply`.

```sh
node ./lybrary checkpoint --decision "Keep exports offline." --next "Test export in airplane mode." --apply
```

## Recover it without a network

Close the terminal. Open a new terminal in the same project and run this command with network access turned off.

```sh
node ./lybrary resume
```

Look for both “Keep exports offline” and “Test export in airplane mode” in the result. Compare it with `lybrary/memory/handoff.md`. This check only needs Core and your files.

## Check what leaves the machine

A connected coding agent may send file contents to its provider. Review its settings before granting access. The bundled catalog works locally. Requests with `--online` contact the public catalog.

Check what Git tracks before sharing the repository.

```sh
git ls-files -- lybrary/memory
git status --short -- lybrary
```

The starter includes a checkpoint file that may already be tracked. An ignore rule alone will not protect tracked changes. Keep handoffs, generated indexes, logs and backups private. See [security and reporting](https://lybrary.ai/docs/security/) for more detail.
