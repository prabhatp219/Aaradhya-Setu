import { CalendarCheck2, Clock, Flame, IndianRupee } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function StatsCards({ stats, activeStatus, onSelectStatus }) {
  const counts = stats?.statusCounts || {
    Pending: 0,
    Confirmed: 0,
    'In Progress': 0,
    Completed: 0,
  };

  const cards = [
    {
      title: 'Total Bookings',
      value: stats?.totalBookings ?? 0,
      subtitle: `${counts.Confirmed ?? 0} confirmed upcoming`,
      icon: CalendarCheck2,
      iconBg: 'bg-sacred-maroon/10 text-sacred-maroon',
      filterStatus: 'All',
    },
    {
      title: 'Pending Sankalp',
      value: counts.Pending ?? 0,
      subtitle: 'Needs priest / slot review',
      icon: Clock,
      iconBg: 'bg-amber-100 text-amber-700',
      filterStatus: 'Pending',
    },
    {
      title: 'In Progress',
      value: counts['In Progress'] ?? 0,
      subtitle: 'Rituals active at temples',
      icon: Flame,
      iconBg: 'bg-orange-100 text-orange-700',
      filterStatus: 'In Progress',
    },
    {
      title: 'Total Seva Value',
      value: formatINR(stats?.totalRevenue ?? 0),
      subtitle: `${counts.Completed ?? 0} completed (${formatINR(
        stats?.completedRevenue ?? 0
      )})`,
      icon: IndianRupee,
      iconBg: 'bg-emerald-100 text-emerald-700',
      filterStatus: 'Completed',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeStatus === card.filterStatus;
        return (
          <button
            key={card.title}
            type="button"
            onClick={() => onSelectStatus(card.filterStatus)}
            className={`group rounded-2xl border bg-white p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-amber-300 ${
              isSelected
                ? 'border-sacred-saffron ring-2 ring-orange-500/15'
                : 'border-sacred-border'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-wide text-sacred-muted uppercase">
                  {card.title}
                </p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-sacred-ink">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2.5 text-xs text-sacred-muted">{card.subtitle}</p>
          </button>
        );
      })}
    </section>
  );
}
