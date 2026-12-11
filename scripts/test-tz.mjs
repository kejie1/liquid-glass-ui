// Runs the date and time picker tests under different process time zones (TZ), including
// half-hour and +13 / +14 zones and ones with daylight saving, to catch code that quietly
// depends on the machine's zone. `npm run test:tz [-- <zone>...]`
import { spawnSync } from 'node:child_process'

const zones = process.argv.slice(2)
const list = zones.length
  ? zones
  : [
      'UTC',
      'America/New_York',
      'America/Los_Angeles',
      'Europe/London',
      'Asia/Kolkata',
      'Asia/Shanghai',
      'Pacific/Auckland',
      'Pacific/Kiritimati',
    ]
const win = process.platform === 'win32'
let failed = false
for (const TZ of list) {
  console.log(`\n=== TZ=${TZ} ===`)
  const r = spawnSync(
    'npx',
    ['vitest', 'run', 'src/components/DatePicker', 'src/components/TimePicker'],
    {
      stdio: 'inherit',
      shell: win,
      env: { ...process.env, TZ },
    },
  )
  if (r.status !== 0) failed = true
}
process.exit(failed ? 1 : 0)
