// Fails when a text file that goes into the npm tarball has CRLF line endings, e.g. when
// publishing from a Windows checkout made before .gitattributes forced LF. A CRLF shebang breaks
// the CLI on macOS / Linux, and the copy-paste CLI would write CRLF source into apps.
//
//   node scripts/check-eol.mjs      (run by prepublishOnly)
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const roots = ['cli', 'src', 'README.md', 'CHANGELOG.md', 'LICENSE', 'package.json']
const text = /\.(m?[jt]sx?|mts|d\.mts|json|css|md|mdx|svg|html)$|^(LICENSE)$/

const bad = []
const walk = (p) => {
  const s = statSync(p)
  if (s.isDirectory()) {
    for (const name of readdirSync(p)) walk(join(p, name))
    return
  }
  if (!text.test(p.split(/[\\/]/).pop())) return
  if (readFileSync(p, 'latin1').includes('\r\n')) bad.push(p)
}
for (const r of roots) walk(r)

if (bad.length) {
  console.error(`✖ ${bad.length} file(s) with CRLF line endings would be published:`)
  for (const p of bad.slice(0, 20)) console.error(`  ${p}`)
  console.error(
    '\nThe repo forces LF (.gitattributes). In a clean checkout, refresh the files with:\n' +
      '  git rm -r --cached -q . && git reset -q && git checkout-index -f -a\n',
  )
  process.exit(1)
}
console.log('✔ LF line endings in every published text file')
