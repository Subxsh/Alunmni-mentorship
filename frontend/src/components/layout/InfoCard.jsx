export default function InfoCard({ icon, title, value, subtitle }) {
  return (
    <article className="sd-card" style={{ borderRadius: '16px', padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '1.35rem' }}>{icon}</span>
        <span style={{ fontSize: '1.7rem', fontWeight: 700 }}>{value}</span>
      </div>
      <h3 style={{ margin: '0 0 0.3rem 0', fontSize: '1.05rem', fontWeight: 700 }}>{title}</h3>
      {subtitle ? <p style={{ margin: 0, color: '#a7b2c6', fontSize: '0.9rem' }}>{subtitle}</p> : null}
    </article>
  );
}
