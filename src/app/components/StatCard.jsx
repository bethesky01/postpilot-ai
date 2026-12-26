
export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color = "violet"
}) {
  const colors = {
    violet: "bg-violet-500/10 text-violet-500",
    green: "bg-green-500/10 text-green-500",
    orange: "bg-orange-500/10 text-orange-500",
    blue: "bg-blue-500/10 text-blue-500"
  };

  return (
    <div className="panel p-5 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <p className="text-sm muted">{title}</p>

        <div className={`p-3 rounded-xl ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>

      <h3 className="text-3xl font-bold mt-5">{value}</h3>

      <p className="text-xs muted mt-2">{description}</p>
    </div>
  );
}
