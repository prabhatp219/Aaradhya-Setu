import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X, Database } from 'lucide-react';
import {
  createBooking,
  deleteBooking,
  fetchBookingById,
  fetchBookings,
  fetchHealth,
  fetchStats,
  updateBookingStatus,
} from './api/bookingsApi';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatsCards from './components/StatsCards';
import FilterBar from './components/FilterBar';
import BookingsTable from './components/BookingsTable';
import BookingDetailsDrawer from './components/BookingDetailsDrawer';
import NewBookingModal from './components/NewBookingModal';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  serviceType: 'All',
  dateFrom: '',
  dateTo: '',
  sortBy: 'date',
  sortOrder: 'desc',
  page: 1,
  limit: 8,
};

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
  });
  const [stats, setStats] = useState(null);
  const [dbInfo, setDbInfo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce search input to avoid excessive API calls while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadHealthAndStats = useCallback(async () => {
    try {
      const [healthRes, statsRes] = await Promise.all([
        fetchHealth(),
        fetchStats(),
      ]);
      setDbInfo(healthRes.database);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Failed loading stats/health:', err);
    }
  }, []);

  const loadBookings = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        const res = await fetchBookings({
          search: debouncedSearch,
          status: filters.status,
          serviceType: filters.serviceType,
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
          page: filters.page,
          limit: filters.limit,
        });
        setBookings(res.data || []);
        setPagination(
          res.pagination || { total: 0, page: 1, limit: 8, totalPages: 1 }
        );
      } catch (err) {
        showToast('error', err.message || 'Could not load bookings from API.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      debouncedSearch,
      filters.status,
      filters.serviceType,
      filters.dateFrom,
      filters.dateTo,
      filters.sortBy,
      filters.sortOrder,
      filters.page,
      filters.limit,
      showToast,
    ]
  );

  useEffect(() => {
    loadHealthAndStats();
  }, [loadHealthAndStats]);

  useEffect(() => {
    loadBookings(false);
  }, [loadBookings]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const handleSortChange = (sortBy, sortOrder) => {
    setFilters((prev) => ({
      ...prev,
      sortBy,
      sortOrder,
      page: 1,
    }));
  };

  const handleSortColumn = (field) => {
    setFilters((prev) => {
      const nextOrder =
        prev.sortBy === field && prev.sortOrder === 'desc' ? 'asc' : 'desc';
      return {
        ...prev,
        sortBy: field,
        sortOrder: nextOrder,
        page: 1,
      };
    });
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleSelectBooking = async (booking) => {
    setSelectedBooking(booking);
    try {
      const fresh = await fetchBookingById(booking._id || booking.bookingId);
      if (fresh?.data) {
        setSelectedBooking(fresh.data);
      }
    } catch {
      // Keep the clicked booking visible if background refresh fails
    }
  };

  const handleQuickStatusChange = async (booking, nextStatus) => {
    if (booking.status === nextStatus) return;
    setUpdatingId(booking._id);
    try {
      const res = await updateBookingStatus(booking._id || booking.bookingId, {
        status: nextStatus,
      });
      const updated = res.data;
      setBookings((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      if (selectedBooking?._id === updated._id) {
        setSelectedBooking(updated);
      }
      await loadHealthAndStats();
      showToast(
        'success',
        `${updated.bookingId} moved to "${updated.status}"`
      );
    } catch (err) {
      showToast('error', err.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDetailedUpdate = async (booking, payload) => {
    setSaving(true);
    try {
      const res = await updateBookingStatus(
        booking._id || booking.bookingId,
        payload
      );
      const updated = res.data;
      setBookings((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setSelectedBooking(updated);
      await Promise.all([loadHealthAndStats(), loadBookings(true)]);
      showToast(
        'success',
        `Saved updates for ${updated.bookingId} (${updated.status})`
      );
    } catch (err) {
      showToast('error', err.message || 'Failed to save booking update');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateBooking = async (payload) => {
    setSaving(true);
    try {
      const res = await createBooking(payload);
      setNewModalOpen(false);
      await Promise.all([loadHealthAndStats(), loadBookings(true)]);
      showToast(
        'success',
        `Created booking ${res.data?.bookingId || ''}`.trim()
      );
      return true;
    } catch (err) {
      showToast('error', err.message || 'Could not create booking');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBooking = async (booking) => {
    setSaving(true);
    try {
      await deleteBooking(booking._id || booking.bookingId);
      setSelectedBooking(null);
      await Promise.all([loadHealthAndStats(), loadBookings(true)]);
      showToast('success', `Deleted ${booking.bookingId}`);
    } catch (err) {
      showToast('error', err.message || 'Failed to delete booking');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-sacred-cream">
      <Sidebar
        activeStatus={filters.status}
        onSelectStatus={(st) => handleFilterChange('status', st)}
        stats={stats}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenNewBooking={() => setNewModalOpen(true)}
          onRefresh={() => {
            loadHealthAndStats();
            loadBookings(true);
          }}
          refreshing={refreshing}
          dbInfo={dbInfo}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
          {dbInfo && !dbInfo.connected && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div className="text-xs leading-relaxed">
                  <p className="text-sm font-bold text-amber-900">
                    Connect MongoDB Atlas Live Database
                  </p>
                  <p className="mt-0.5">
                    {dbInfo.error} Add{' '}
                    <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                      MONGO_URI=mongodb+srv://...
                    </code>{' '}
                    in{' '}
                    <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                      backend/.env
                    </code>{' '}
                    and the server will auto-reload.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  loadHealthAndStats();
                  loadBookings(true);
                }}
                className="shrink-0 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Retry Connection
              </button>
            </div>
          )}

          <StatsCards
            stats={stats}
            activeStatus={filters.status}
            onSelectStatus={(st) => handleFilterChange('status', st)}
          />

          <FilterBar
            filters={filters}
            stats={stats}
            onChangeFilter={handleFilterChange}
            onChangeSort={handleSortChange}
            onResetFilters={handleResetFilters}
          />

          <BookingsTable
            bookings={bookings}
            loading={loading}
            totalInDb={stats?.totalBookings ?? 0}
            pagination={pagination}
            sortBy={filters.sortBy}
            sortOrder={filters.sortOrder}
            updatingId={updatingId}
            onSortColumn={handleSortColumn}
            onPageChange={(nextPage) =>
              setFilters((prev) => ({ ...prev, page: nextPage }))
            }
            onSelectBooking={handleSelectBooking}
            onQuickStatusChange={handleQuickStatusChange}
            onResetFilters={handleResetFilters}
            onOpenNewBooking={() => setNewModalOpen(true)}
          />
        </main>
      </div>

      {/* Booking Details Slide-Over Drawer */}
      <BookingDetailsDrawer
        booking={selectedBooking}
        saving={saving}
        onClose={() => setSelectedBooking(null)}
        onUpdateStatus={handleDetailedUpdate}
        onDelete={handleDeleteBooking}
      />

      {/* New Booking Modal */}
      <NewBookingModal
        open={newModalOpen}
        saving={saving}
        onClose={() => setNewModalOpen(false)}
        onCreate={handleCreateBooking}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-4 bottom-4 z-[60] max-w-sm">
          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg ${
              toast.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-1 rounded p-0.5 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
