// Mirror of server/utils/domains.js - keep the two in sync.
export const DOMAINS = [
  { key: 'technical', label: 'Technical' },
  { key: 'events', label: 'Events' },
  { key: 'design', label: 'Design' },
  { key: 'outreach', label: 'Outreach' },
]
export const domainLabel = (k) => DOMAINS.find((d) => d.key === k)?.label || k
