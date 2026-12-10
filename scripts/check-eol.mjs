// Fails when a text file that goes into the npm tarball has CRLF line endings, e.g. when
// publishing from a Windows checkout made before .gitattributes forced LF. A CRLF shebang breaks
// the CLI on macOS / Linux, and the copy-paste CLI would write CRLF source into apps.
//
//   node scripts/check-eol.mjs      (run by prepublishOnly)
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const text = /\.(m?[jt]sx?|mts|json|css|md|mdx|svg|html)$|(^|\/)LICENSE$/

// The files `npm publish` would pack, minus dist/ (generated on the publishing machine; the
// api-extractor .d.ts rollups are CRLF everywhere, which is harmless for type files).
const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
  encoding: 'utf8',
  shell: process.platform === 'win32',
  stdio: ['ignore', 'pipe', 'ignore'],
})
const files = JSON.parse(out)[0]
  .files.map((f) => f.path)
  .filter((p) => !p.startsWith('dist/'))

const bad = files.filter(
  (p) => text.test(p) && existsSync(p) && readFileSync(p, 'latin1').includes('\r\n'),
)
if (bad.length) {
  console.error(`✖ ${bad.length} file(s) with CRLF line endings would be published:`)
  for (const p of bad.slice(0, 20)) console.error(`  ${p}`)
  console.error(
    '\nThe repo forces LF (.gitattributes). In a clean checkout (commit or stash first), rewrite\n' +
      'the files from git with:\n  git rm -r --cached -q . && git checkout HEAD -- .\n',
  )
  process.exit(1)
}
console.log(`✔ LF line endings in the ${files.length} published files outside dist/`)
