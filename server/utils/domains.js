// Single source of truth for recruitment domains (shared shape with the client).
export const DOMAINS = [
  { key: 'technical', label: 'Technical' },
  { key: 'events', label: 'Events' },
  { key: 'design', label: 'Design' },
  { key: 'outreach', label: 'Outreach' },
]

export const DOMAIN_KEYS = DOMAINS.map((d) => d.key)
export const isDomain = (k) => DOMAIN_KEYS.includes(k)
export const domainLabel = (k) => DOMAINS.find((d) => d.key === k)?.label || k
