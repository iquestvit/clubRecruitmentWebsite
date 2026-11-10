// Mirror of server/utils/domains.js - keep the two in sync.
export const DOMAINS = [
  { key: 'technical', label: 'Technical' },
  { key: 'management', label: 'Management' },
  { key: 'design', label: 'Design' },
  { key: 'research', label: 'Research' },
  { key: 'electrical-electronics', label: 'Electrical & Electronics' },
  { key: 'outreach', label: 'Outreach' },
]
export const domainLabel = (k) => DOMAINS.find((d) => d.key === k)?.label || k
