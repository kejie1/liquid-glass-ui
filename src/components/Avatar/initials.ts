const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff]/

/** "Jony Appleseed" → "JA"; CJK names show their first character, "李雷" → "李". */
export function initialsOf(name: string) {
  const trimmed = name.trim()
  if (!trimmed) return ''
  if (CJK.test(trimmed[0])) return trimmed[0]
  const words = trimmed.split(/\s+/)
  const first = words[0][0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1][0] ?? '') : ''
  return (first + last).toUpperCase()
}
