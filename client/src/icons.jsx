const base = { width: '1em', height: '1em', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }

export const ArrowIcon = (p) => (
  <svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)

export const LockIcon = (p) => (
  <svg {...base} {...p}><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
)

export const LayersIcon = (p) => (
  <svg {...base} {...p}><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></svg>
)

export const NetworkIcon = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="M12 7v6M12 13L6 18M12 13l6 5" /></svg>
)

export const PinIcon = (p) => (
  <svg {...base} {...p}><path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.3" /></svg>
)

export const MailIcon = (p) => (
  <svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
)

export const PhoneIcon = (p) => (
  <svg {...base} {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></svg>
)

export const BoltIcon = (p) => (
  <svg {...base} {...p} strokeWidth={1.6}><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" /></svg>
)

export const LinkedInIcon = (p) => (
  <svg {...base} fill="currentColor" stroke="none" {...p}><path d="M6.94 5a2 2 0 11-4-.02 2 2 0 014 .02zM3.2 8.75h3.5V21H3.2V8.75zm6.2 0h3.36v1.68h.05c.47-.88 1.6-1.8 3.3-1.8 3.53 0 4.18 2.32 4.18 5.35V21h-3.5v-5.9c0-1.4-.03-3.2-1.95-3.2-1.96 0-2.26 1.53-2.26 3.1V21H9.4V8.75z" /></svg>
)

export const XIcon = (p) => (
  <svg {...base} fill="currentColor" stroke="none" {...p}><path d="M18.9 3h3.1l-6.8 7.8L23 21h-6.3l-4.9-6.4L6.2 21H3.1l7.3-8.3L2 3h6.4l4.4 5.9L18.9 3zm-1.1 16.2h1.7L7.3 4.7H5.5l12.3 14.5z" /></svg>
)

export const YouTubeIcon = (p) => (
  <svg {...base} fill="currentColor" stroke="none" {...p}><path d="M22 12s0-3.2-.4-4.6a2.8 2.8 0 00-2-2C17.9 5 12 5 12 5s-5.9 0-7.6.4a2.8 2.8 0 00-2 2C2 8.8 2 12 2 12s0 3.2.4 4.6a2.8 2.8 0 002 2C6.1 19 12 19 12 19s5.9 0 7.6-.4a2.8 2.8 0 002-2C22 15.2 22 12 22 12zM10 15.3V8.7l6 3.3-6 3.3z" /></svg>
)

export const PlayIcon = (p) => (
  <svg {...base} fill="currentColor" stroke="none" {...p}><path d="M8 5.5v13l11-6.5-11-6.5z" /></svg>
)

export const CalendarIcon = (p) => (
  <svg {...base} {...p}><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
)

export const PauseIcon = (p) => (
  <svg {...base} fill="currentColor" stroke="none" {...p}><rect x="6.5" y="5" width="4" height="14" rx="1" /><rect x="13.5" y="5" width="4" height="14" rx="1" /></svg>
)
