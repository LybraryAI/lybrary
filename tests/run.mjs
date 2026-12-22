import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

for (const name of ['check', 'packages', 'manager', 'publishing', 'hub', 'short']) {
  const suite = fileURLToPath(new URL('./' + name + '.mjs', import.meta.url))
  execFileSync(process.execPath, [suite], { stdio: 'inherit' })
}
