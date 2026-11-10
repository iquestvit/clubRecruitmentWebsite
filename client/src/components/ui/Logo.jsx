// The wordmark image lives in /public so it works in dev and in the build.
export default function Logo({ className = '', size = 'md' }) {
const h = size === 'lg' ? 'h-28 sm:h-36' : size === 'sm' ? 'h-11' : 'h-16'  
return (
    <img
      src="/iquest-logo.png"
      alt="Innovators Quest"
      className={`${h} w-auto select-none ${className}`}
      draggable="false"
    />
  )
}
