import { Menu, Plus, RefreshCw, Database } from 'lucide-react';

export default function Header({
  onOpenMobileNav,
  onOpenNewBooking,
  onRefresh,
  refreshing,
  dbInfo,
}) {
  const isConnected = Boolean(dbInfo?.connected);
  const badgeText = !dbInfo
    ? 'Checking DB...'
    : dbInfo.mode === 'mongodb-atlas'
    ? 'MongoDB Atlas Live'
    : dbInfo.connected
    ? 'MongoDB Connected'
    : 'Atlas Not Configured';

  return (
    <header className="sticky top-0 z-30 border-b border-sacred-border bg-sacred-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sacred-border bg-white text-sacred-maroon shadow-xs hover:bg-sacred-sand lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-sacred-ink sm:text-xl">
              Puja Booking Dashboard
            </h1>
            <p className="hidden text-xs text-sacred-muted sm:block">
              Manage devotee sankalps, temple rituals, pandit assignments &amp; fulfillment
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* DB Status Badge */}
          <div
            title={dbInfo?.error || dbInfo?.uriLabel || 'Checking database connection'}
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium md:inline-flex ${
              isConnected
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>{badgeText}</span>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-sacred-border bg-white px-3 text-sm font-medium text-sacred-ink shadow-xs transition hover:bg-sacred-sand disabled:opacity-60"
            title="Refresh bookings"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewBooking}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sacred-maroon to-sacred-saffron px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>New Booking</span>
          </button>
        </div>
      </div>
    </header>
  );
}
