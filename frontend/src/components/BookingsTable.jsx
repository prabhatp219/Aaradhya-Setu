import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Plus,
  SearchX,
  Sparkles,
} from 'lucide-react';
import {
  BOOKING_STATUSES,
  STATUS_CONFIG,
  formatDate,
  formatINR,
  getInitials,
} from '../utils/formatters';
import StatusBadge from './StatusBadge';

function SortHeader({ label, field, sortBy, sortOrder, onSort, align = 'left' }) {
  const isActive = sortBy === field;
  const Icon = !isActive
    ? ArrowUpDown
    : sortOrder === 'asc'
    ? ArrowUp
    : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase transition hover:text-sacred-maroon ${
        isActive ? 'text-sacred-maroon' : 'text-sacred-muted'
      } ${align === 'right' ? 'justify-end' : ''}`}
    >
      <span>{label}</span>
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

export default function BookingsTable({
  bookings,
  loading,
  totalInDb,
  pagination,
  sortBy,
  sortOrder,
  updatingId,
  onSortColumn,
  onPageChange,
  onSelectBooking,
  onQuickStatusChange,
  onResetFilters,
  onOpenNewBooking,
}) {
  if (loading && bookings.length === 0) {
    return (
      <div className="rounded-2xl border border-sacred-border bg-white p-6 shadow-card">
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-14 animate-pulse rounded-xl bg-sacred-sand/70"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!loading && bookings.length === 0) {
    const isDatabaseEmpty = totalInDb === 0;
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-sacred-border bg-white px-6 py-14 text-center shadow-card">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sacred-sand text-sacred-maroon">
          {isDatabaseEmpty ? (
            <Sparkles className="h-7 w-7" />
          ) : (
            <SearchX className="h-7 w-7" />
          )}
        </div>
        <h3 className="mt-4 text-base font-bold text-sacred-ink">
          {isDatabaseEmpty
            ? 'No puja bookings in your live database yet'
            : 'No puja bookings match these filters'}
        </h3>
        <p className="mt-1 max-w-sm text-sm text-sacred-muted">
          {isDatabaseEmpty
            ? 'Create your first booking using the button below, or send a POST request to /api/bookings.'
            : 'Try clearing your search query or switching to "All" status to see all devotee bookings.'}
        </p>
        {isDatabaseEmpty ? (
          <button
            type="button"
            onClick={onOpenNewBooking}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sacred-maroon to-sacred-saffron px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Create First Booking
          </button>
        ) : (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-xl border border-sacred-border bg-sacred-cream px-4 py-2 text-sm font-semibold text-sacred-maroon hover:bg-sacred-sand"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  const startIndex = (pagination.page - 1) * pagination.limit + 1;
  const endIndex = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <section className="overflow-hidden rounded-2xl border border-sacred-border bg-white shadow-card">
      {/* Desktop Table View */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-sacred-border">
          <thead className="bg-sacred-sand/55">
            <tr>
              <th scope="col" className="px-5 py-3.5 text-left">
                <SortHeader
                  label="Booking ID"
                  field="bookingId"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={onSortColumn}
                />
              </th>
              <th scope="col" className="px-5 py-3.5 text-left">
                <SortHeader
                  label="Devotee"
                  field="devotee"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={onSortColumn}
                />
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-semibold tracking-wider text-sacred-muted uppercase"
              >
                Puja &amp; Temple
              </th>
              <th scope="col" className="px-5 py-3.5 text-left">
                <SortHeader
                  label="Date"
                  field="date"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={onSortColumn}
                />
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                <SortHeader
                  label="Amount"
                  field="amount"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={onSortColumn}
                  align="right"
                />
              </th>
              <th scope="col" className="px-5 py-3.5 text-left">
                <SortHeader
                  label="Status"
                  field="status"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={onSortColumn}
                />
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-right text-xs font-semibold tracking-wider text-sacred-muted uppercase"
              >
                Details
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-sacred-border/70 bg-white">
            {bookings.map((booking) => {
              const isUpdating = updatingId === booking._id;
              const statusStyle =
                STATUS_CONFIG[booking.status] || STATUS_CONFIG.Pending;

              return (
                <tr
                  key={booking._id || booking.bookingId}
                  onClick={() => onSelectBooking(booking)}
                  className="cursor-pointer transition-colors hover:bg-sacred-cream/70"
                >
                  {/* Booking ID */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-lg border border-sacred-border bg-sacred-cream px-2.5 py-1 font-mono text-xs font-semibold text-sacred-maroon">
                      {booking.bookingId}
                    </span>
                  </td>

                  {/* Devotee */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-orange-100 text-xs font-bold text-sacred-maroon">
                        {getInitials(booking.devotee?.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-sacred-ink">
                          {booking.devotee?.name}
                        </p>
                        <p className="truncate text-xs text-sacred-muted">
                          {booking.devotee?.city
                            ? `${booking.devotee.city}${
                                booking.devotee.country &&
                                booking.devotee.country !== 'India'
                                  ? `, ${booking.devotee.country}`
                                  : ''
                              } • `
                            : ''}
                          {booking.devotee?.phone}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Puja */}
                  <td className="max-w-[260px] px-5 py-4">
                    <p className="truncate text-sm font-semibold text-sacred-ink">
                      {booking.puja?.name}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-sacred-muted">
                      <MapPin className="h-3 w-3 shrink-0 text-sacred-saffron" />
                      <span className="truncate">{booking.puja?.temple}</span>
                      <span className="rounded bg-sacred-sand px-1.5 py-0.5 text-[10px] font-medium text-sacred-maroon">
                        {booking.puja?.serviceType}
                      </span>
                    </div>
                  </td>

                  {/* Date */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <p className="text-sm font-medium text-sacred-ink">
                      {formatDate(booking.date)}
                    </p>
                    <p className="max-w-[160px] truncate text-xs text-sacred-muted">
                      {booking.puja?.muhurat}
                    </p>
                  </td>

                  {/* Amount */}
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <p className="text-sm font-bold text-sacred-ink">
                      {formatINR(booking.amount)}
                    </p>
                    <p
                      className={`text-[11px] font-medium ${
                        booking.paymentStatus === 'Paid'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {booking.paymentStatus || 'Paid'}
                    </p>
                  </td>

                  {/* Inline Status Selector */}
                  <td
                    className="px-5 py-4 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      value={booking.status}
                      disabled={isUpdating}
                      aria-label={`Change status for ${booking.bookingId}`}
                      onChange={(e) =>
                        onQuickStatusChange(booking, e.target.value)
                      }
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold transition focus:ring-2 focus:outline-none disabled:opacity-50 ${statusStyle.badge} ${statusStyle.ring}`}
                    >
                      {BOOKING_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-white text-sacred-ink">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Actions */}
                  <td
                    className="px-5 py-4 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectBooking(booking)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sacred-border bg-white px-3 py-1.5 text-xs font-semibold text-sacred-maroon transition hover:border-sacred-saffron hover:bg-sacred-cream"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Responsive Card View */}
      <div className="divide-y divide-sacred-border md:hidden">
        {bookings.map((booking) => {
          const isUpdating = updatingId === booking._id;
          const statusStyle =
            STATUS_CONFIG[booking.status] || STATUS_CONFIG.Pending;

          return (
            <div
              key={booking._id || booking.bookingId}
              onClick={() => onSelectBooking(booking)}
              className="space-y-3 p-4 transition active:bg-sacred-cream"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="inline-block rounded-md border border-sacred-border bg-sacred-cream px-2 py-0.5 font-mono text-xs font-semibold text-sacred-maroon">
                    {booking.bookingId}
                  </span>
                  <h3 className="text-sm font-bold text-sacred-ink">
                    {booking.devotee?.name}
                  </h3>
                  <p className="text-xs text-sacred-muted">
                    {booking.devotee?.phone} • {booking.devotee?.city || 'India'}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-sacred-ink">
                    {formatINR(booking.amount)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-sacred-muted">
                    {formatDate(booking.date)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-sacred-cream/70 p-2.5">
                <p className="text-xs font-semibold text-sacred-ink">
                  {booking.puja?.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-sacred-muted">
                  <MapPin className="h-3 w-3 shrink-0 text-sacred-saffron" />
                  <span className="truncate">{booking.puja?.temple}</span>
                </p>
              </div>

              <div
                className="flex items-center justify-between gap-2 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2">
                  <StatusBadge status={booking.status} size="sm" />
                  <select
                    value={booking.status}
                    disabled={isUpdating}
                    aria-label={`Change status for ${booking.bookingId}`}
                    onChange={(e) =>
                      onQuickStatusChange(booking, e.target.value)
                    }
                    className={`rounded-lg border px-2 py-1 text-xs font-semibold ${statusStyle.badge}`}
                  >
                    {BOOKING_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-white text-sacred-ink">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectBooking(booking)}
                  className="inline-flex items-center gap-1 rounded-lg border border-sacred-border bg-white px-2.5 py-1.5 text-xs font-semibold text-sacred-maroon"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Details
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-sacred-border bg-sacred-cream/40 px-5 py-3.5 sm:flex-row">
        <p className="text-xs text-sacred-muted">
          Showing <span className="font-semibold text-sacred-ink">{startIndex}</span> to{' '}
          <span className="font-semibold text-sacred-ink">{endIndex}</span> of{' '}
          <span className="font-semibold text-sacred-ink">{pagination.total}</span>{' '}
          bookings
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-sacred-border bg-white px-2.5 text-xs font-semibold text-sacred-ink transition hover:bg-sacred-sand disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          <span className="px-2.5 text-xs font-semibold text-sacred-ink">
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-sacred-border bg-white px-2.5 text-xs font-semibold text-sacred-ink transition hover:bg-sacred-sand disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
