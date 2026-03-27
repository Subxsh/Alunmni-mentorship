export default function ProfileCard({ title = 'Profile', children, className = '', style }) {
  return (
    <section className={`profile-card sd-profile-card ${className}`} style={style}>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
