import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

for (const name of ['onboarding','check', 'packages', 'manager', 'publishing', 'hub', 'short','discovery','brief','indexing','focus','passages','evidence','auto','locations','navigation','requests','client','investigate']) {
  const suite = fileURLToPath(new URL('./' + name + '.mjs', import.meta.url))
  execFileSync(process.execPath, [suite], { stdio: 'inherit' })
}
execFileSync(process.execPath,[fileURLToPath(new URL('./repair.mjs',import.meta.url))],{stdio:'inherit'})


execFileSync(process.execPath,[fileURLToPath(new URL('./adaptive.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./testing.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./refine.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./defaults.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./integrations.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./resilience.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./continuity.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./guide.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./candidate.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./releasefixes.mjs',import.meta.url))],{stdio:'inherit'})
execFileSync(process.execPath,[fileURLToPath(new URL('./stock.mjs',import.meta.url))],{stdio:'inherit'})
