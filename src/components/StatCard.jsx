export default function StatCard({ label, value, sub, color, icon, delay = 0 }) {
  return (
    <div className="stat-card" style={{ "--row-delay": `${delay}ms` }}>
      <div className="stat-card__top">
        <p className="stat-card__label">{label}</p>
        {icon && (
          <span className="stat-card__icon" style={{ color }}>
            {icon}
          </span>
        )}
      </div>
      <p className="stat-card__value" style={{ color }}>
        {value}
      </p>
      <p className="stat-card__sub">{sub}</p>
    </div>
  );
}
