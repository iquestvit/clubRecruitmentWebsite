import { useAuth } from '../../context/AuthContext'
import { PageHeader } from '../../components/ui/Page'
import { domainLabel } from '../../lib/domains'

export default function Profile() {
  const { user } = useAuth()
  const rows = [
    ['Full name', user.name],
    ['VIT email', user.email],
    ['Personal email', user.personalEmail || '-'],
    ['Phone', user.phone || '-'],
    ['WhatsApp', user.whatsapp || '-'],
    ['Instagram', user.instagram || '-'],
    ['Year', user.year || '-'],
    ['Semester', user.semester || '-'],
    ['Branch', user.branch || '-'],
    [user.cgpaIsSem1 ? 'Sem 1 GPA' : 'CGPA', user.cgpa || '-'],
    ['Interests', (user.interests || []).map(domainLabel).join(', ') || '-'],
  ]
  return (
    <div>
      <PageHeader title="Your profile" description="The details you registered with." />
      <div className="card p-6">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</dt>
              <dd className="mt-0.5 break-words text-sm text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-4 text-xs text-ink-faint">
        Need to change your details or password? Ask the recruitment team via the message board.
      </p>
    </div>
  )
}
