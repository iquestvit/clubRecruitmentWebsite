// Accept only GitHub repo/gist links or public Google Drive/Docs links.
const PATTERNS = [
  /^https:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+(\/.*)?$/i,
  /^https:\/\/gist\.github\.com\/[\w.-]+\/[\w-]+([/?#].*)?$/i,
  /^https:\/\/(drive|docs)\.google\.com\/.+/i,
]

export function isValidSubmissionLink(url = '') {
  const trimmed = String(url).trim()
  return PATTERNS.some((re) => re.test(trimmed))
}
