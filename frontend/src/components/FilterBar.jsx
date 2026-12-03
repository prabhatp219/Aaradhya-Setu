import { Search, X, ArrowUpDown, SlidersHorizontal } from 'lucide-react';
import { BOOKING_STATUSES, SERVICE_TYPES } from '../utils/formatters';

const SORT_OPTIONS = [
  { label: 'Puja Date (Newest first)', sortBy: 'date', sortOrder: 'desc' },
  { label: 'Puja Date (Oldest first)', sortBy: 'date', sortOrder: 'asc' },
  { label: 'Amount (High to Low)', sortBy: 'amount', sortOrder: 'desc' },
  { label: 'Amount (Low to High)', sortBy: 'amount', sortOrder: 'asc' },
  { label: 'Devotee Name (A–Z)', sortBy: 'devotee', sortOrder: 'asc' },
  { label: 'Booking ID (Newest)', sortBy: 'bookingId', sortOrder: 'desc' },
  { label: 'Status (A–Z)', sortBy: 'status', sortOrder: 'asc' },
];

export default function FilterBar({
  filters,
  stats,
  onChangeFilter,
  onChangeSort,
  onResetFilters,
}) {
  const counts = stats?.statusCounts || {};
  const statusTabs = ['All', ...BOOKING_STATUSES];

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== 'All' ||
    filters.serviceType !== 'All' ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo);

  const currentSortValue = `${filters.sortBy}:${filters.sortOrder}`;

  return (
    <section className="rounded-2xl border border-sacred-border bg-white p-4 shadow-card space-y-4">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {statusTabs.map((status) => {
            const isActive = filters.status === status;
            const count =
              status === 'All' ? stats?.totalBookings ?? 0 : counts[status] ?? 0;

            return (
              <button
                key={status}
                type="button"
                onClick={() => onChangeFilter('status', status)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-sacred-maroon text-white shadow-xs'
                    : 'bg-sacred-sand/70 text-sacred-muted hover:bg-sacred-sand hover:text-sacred-ink'
                }`}
              >
                <span>{status}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-sacred-ink/80'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sacred-saffron hover:text-sacred-maroon"
          >
            <X className="h-3.5 w-3.5" />
            Clear all filters
          </button>
        )}
      </div>

      {/* Search + Service Filter + Date Range + Sort */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Search Input */}
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sacred-muted" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChangeFilter('search', e.target.value)}
            placeholder="Search Booking ID, devotee, phone, puja or temple..."
            className="h-10 w-full rounded-xl border border-sacred-border bg-sacred-cream/50 pr-9 pl-10 text-sm text-sacred-ink placeholder:text-sacred-muted/70 focus:border-sacred-saffron focus:bg-white focus:ring-2 focus:ring-orange-500/15 focus:outline-none"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChangeFilter('search', '')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-sacred-muted hover:bg-sacred-sand"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Service Type Filter */}
        <div className="relative md:col-span-2">
          <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-sacred-muted" />
          <select
            value={filters.serviceType}
            onChange={(e) => onChangeFilter('serviceType', e.target.value)}
            aria-label="Filter by service type"
            className="h-10 w-full appearance-none rounded-xl border border-sacred-border bg-sacred-cream/50 pr-7 pl-8 text-xs font-medium text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:ring-2 focus:ring-orange-500/15 focus:outline-none"
          >
            <option value="All">All Seva Types</option>
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-2 md:col-span-3">
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChangeFilter('dateFrom', e.target.value)}
            aria-label="From date"
            title="From date"
            className="h-10 w-full rounded-xl border border-sacred-border bg-sacred-cream/50 px-2.5 text-xs text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:outline-none"
          />
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChangeFilter('dateTo', e.target.value)}
            aria-label="To date"
            title="To date"
            className="h-10 w-full rounded-xl border border-sacred-border bg-sacred-cream/50 px-2.5 text-xs text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:outline-none"
          />
        </div>

        {/* Sort Selector */}
        <div className="relative md:col-span-2">
          <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-sacred-muted" />
          <select
            value={currentSortValue}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(':');
              onChangeSort(sortBy, sortOrder);
            }}
            aria-label="Sort bookings"
            className="h-10 w-full appearance-none rounded-xl border border-sacred-border bg-sacred-cream/50 pr-6 pl-8 text-xs font-medium text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:ring-2 focus:ring-orange-500/15 focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option
                key={`${opt.sortBy}:${opt.sortOrder}`}
                value={`${opt.sortBy}:${opt.sortOrder}`}
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
