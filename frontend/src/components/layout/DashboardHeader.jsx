export default function DashboardHeader({
  icon,
  title,
  subtitle,
  userName,
  actionLabel,
  onAction
}) {
  return (
    <div className="sd-hero">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <h1 className="sd-hero-title" style={{ margin: '0 0 0.5rem 0' }}>
              {icon ? `${icon} ` : ''}{title}
            </h1>
            <p className="sd-hero-sub" style={{ margin: 0 }}>
              {subtitle}
              {userName ? <strong> {userName}</strong> : null}
            </p>
          </div>
          {actionLabel && onAction ? (
            <button className="sd-button-ghost" onClick={onAction}>
              {actionLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
