import InfoCard from './InfoCard';

export default function DashboardCard({ title, value, subtitle, icon }) {
  return <InfoCard icon={icon} title={title} value={value} subtitle={subtitle} />;
}
