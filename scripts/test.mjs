// Vitest breaks on Windows when the folder path starts with a lowercase drive letter,
// which is how VS Code often opens terminals. Start it from the uppercase path instead.
import { spawnSync } from 'node:child_process'

const root = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase())
const args = [`${root}/node_modules/vitest/vitest.mjs`, 'run', ...process.argv.slice(2)]
process.exit(spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' }).status ?? 1)
