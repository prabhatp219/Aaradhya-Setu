import {
  LayoutDashboard,
  Clock,
  Flame,
  CheckCircle2,
  ExternalLink,
  X,
  Sparkles,
} from 'lucide-react';

export default function Sidebar({
  activeStatus,
  onSelectStatus,
  stats,
  mobileOpen,
  onCloseMobile,
}) {
  const counts = stats?.statusCounts || {};

  const navItems = [
    {
      label: 'All Puja Bookings',
      status: 'All',
      icon: LayoutDashboard,
      count: stats?.totalBookings ?? 0,
    },
    {
      label: 'Pending Sankalp',
      status: 'Pending',
      icon: Clock,
      count: counts.Pending ?? 0,
    },
    {
      label: 'In Progress Rituals',
      status: 'In Progress',
      icon: Flame,
      count: counts['In Progress'] ?? 0,
    },
    {
      label: 'Completed & Fulfilled',
      status: 'Completed',
      icon: CheckCircle2,
      count: counts.Completed ?? 0,
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#4F1414] via-[#5E1818] to-[#3B0F0F] text-amber-50">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 shadow-lg shadow-orange-950/40">
            {/* Sacred Temple & Lotus Emblem */}
            <svg
              viewBox="0 0 32 32"
              className="h-6 w-6 text-white"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M16 4C16 4 19.5 9 19.5 13C19.5 15.2 17.9 17 16 17C14.1 17 12.5 15.2 12.5 13C12.5 9 16 4 16 4Z"
                fill="currentColor"
              />
              <path
                d="M7 15C10 15 13 17.5 13.5 20.5C10.5 21 7.5 19 7 15Z"
                fill="currentColor"
                fillOpacity="0.9"
              />
              <path
                d="M25 15C22 15 19 17.5 18.5 20.5C21.5 21 24.5 19 25 15Z"
                fill="currentColor"
                fillOpacity="0.9"
              />
              <path
                d="M5 24.5C9.5 22.5 22.5 22.5 27 24.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M9 28H23"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.75"
              />
            </svg>
          </div>
          <div>
            <p className="font-display text-base font-bold tracking-wide text-amber-100">
              Aaradhya Setu
            </p>
            <p className="text-[11px] font-medium tracking-wider text-amber-200/70 uppercase">
              Seva Admin Console
            </p>
          </div>
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-amber-200 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-amber-200/60 uppercase">
            Booking Queue
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeStatus === item.status;
              return (
                <button
                  key={item.status}
                  type="button"
                  onClick={() => {
                    onSelectStatus(item.status);
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500/90 to-amber-600/90 text-white shadow-md shadow-black/20'
                      : 'text-amber-100/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-black/20 text-amber-200/90'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sacred Operations Card */}
        <div className="mx-1 rounded-2xl border border-amber-300/15 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-amber-300">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold tracking-wide uppercase">
              Temple Network
            </span>
          </div>
          <p className="text-xs leading-relaxed text-amber-100/75">
            Coordinating Online Pujas, VIP Darshan Sankalps &amp; Chadhava Sevas across 120+ sacred temples.
          </p>
          <a
            href="https://www.aaradhyasetu.com/"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            Visit aaradhyasetu.com
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-xs font-bold text-amber-200">
            AS
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-amber-100">
              Seva Operations Desk
            </p>
            <p className="truncate text-[11px] text-amber-200/60">
              Admin Portal v1.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
