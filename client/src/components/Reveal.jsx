/*
  Sections no longer fade in as you scroll: one authored moment per page beats an entrance on every
  section (Taste motion rules; frontend-design; Emil's choreograph). These stay as plain wrappers so
  the markup keeps its structure.
*/
export default function Reveal({ children, className, as: Tag = 'div' }) {
  return <Tag className={className}>{children}</Tag>
}

export function Stagger({ children, className }) {
  return <div className={className}>{children}</div>
}

export function StaggerItem({ children, className, as: Tag = 'div' }) {
  return <Tag className={className}>{children}</Tag>
}
