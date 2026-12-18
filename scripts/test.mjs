// Windows 上從小寫磁碟代號（d:\，例如 VSCode 終端機）執行時，vitest 會把自己載入兩份而失敗。
// 這裡固定用大寫磁碟代號的路徑啟動。
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase())
const cli = join(root, 'node_modules', 'vitest', 'vitest.mjs')
const run = spawnSync(process.execPath, [cli, 'run', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' })
process.exit(run.status ?? 1)
