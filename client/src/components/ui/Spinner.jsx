export default function Spinner({ label = 'Loading', full = false }) {
  const spinner = (
    <span
      role="status"
      aria-label={label}
      className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-line border-t-brand motion-reduce:animate-none"
    />
  )
  if (!full) return spinner
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center">
      {spinner}
    </div>
  )
}
