import { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  MapPin,
  Phone,
  Mail,
  User,
  Sparkles,
  Package,
  Video,
  CreditCard,
  CheckCircle2,
  Trash2,
  History,
} from 'lucide-react';
import {
  BOOKING_STATUSES,
  STATUS_CONFIG,
  formatDate,
  formatDateTime,
  formatINR,
} from '../utils/formatters';
import StatusBadge from './StatusBadge';

export default function BookingDetailsDrawer({
  booking,
  saving,
  onClose,
  onUpdateStatus,
  onDelete,
}) {
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [pandit, setPandit] = useState('');
  const [videoProofStatus, setVideoProofStatus] = useState('Not Uploaded');
  const [trackingStatus, setTrackingStatus] = useState('Preparing');
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (booking) {
      setSelectedStatus(booking.status || 'Pending');
      setPandit(booking.puja?.pandit || '');
      setVideoProofStatus(booking.videoProofStatus || 'Not Uploaded');
      setTrackingStatus(booking.prasadDelivery?.trackingStatus || 'Preparing');
      setNote('');
      setConfirmDelete(false);
    }
  }, [booking]);

  if (!booking) return null;

  const hasChanges =
    selectedStatus !== booking.status ||
    pandit !== (booking.puja?.pandit || '') ||
    videoProofStatus !== (booking.videoProofStatus || 'Not Uploaded') ||
    trackingStatus !== (booking.prasadDelivery?.trackingStatus || 'Preparing') ||
    note.trim().length > 0;

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateStatus(booking, {
      status: selectedStatus,
      pandit: pandit.trim() || 'Unassigned',
      videoProofStatus,
      trackingStatus,
      note: note.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-sacred-cream shadow-drawer">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-sacred-border bg-white px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-sacred-border bg-sacred-cream px-2.5 py-0.5 font-mono text-xs font-bold text-sacred-maroon">
                {booking.bookingId}
              </span>
              <StatusBadge status={booking.status} />
            </div>
            <h2 className="mt-2 text-lg font-bold text-sacred-ink">
              {booking.puja?.name}
            </h2>
            <p className="text-xs text-sacred-muted">
              Booked on {formatDateTime(booking.createdAt)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-sacred-border bg-white p-2 text-sacred-muted transition hover:bg-sacred-sand hover:text-sacred-ink"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Status Workflow & Operations Form */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-sacred-border bg-white p-4 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-sacred-maroon uppercase">
                Ritual Status &amp; Operations
              </h3>
              <span className="text-[11px] text-sacred-muted">
                Click a stage to update
              </span>
            </div>

            {/* 4-Stage Status Selector */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {BOOKING_STATUSES.map((st, idx) => {
                const active = selectedStatus === st;
                const cfg = STATUS_CONFIG[st];
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStatus(st)}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      active
                        ? `${cfg.stepActive} ring-2 ${cfg.ring}`
                        : 'border-sacred-border bg-sacred-cream/40 text-sacred-muted hover:bg-sacred-sand/70'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase opacity-70">
                      Step {idx + 1}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs font-bold">
                      <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                      {st}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-sacred-muted">
                  Assigned Pandit
                </label>
                <input
                  type="text"
                  value={pandit}
                  onChange={(e) => setPandit(e.target.value)}
                  placeholder="Acharya / Pandit name"
                  className="h-9 w-full rounded-xl border border-sacred-border bg-sacred-cream/40 px-3 text-xs font-medium text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-sacred-muted">
                  <Video className="h-3 w-3" /> Video Proof
                </label>
                <select
                  value={videoProofStatus}
                  onChange={(e) => setVideoProofStatus(e.target.value)}
                  className="h-9 w-full rounded-xl border border-sacred-border bg-sacred-cream/40 px-2.5 text-xs font-medium text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:outline-none"
                >
                  <option value="Not Uploaded">Not Uploaded</option>
                  <option value="Recording">Recording</option>
                  <option value="Sent via WhatsApp">Sent via WhatsApp</option>
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-sacred-muted">
                  <Package className="h-3 w-3" /> Prasad Tracking
                </label>
                <select
                  value={trackingStatus}
                  onChange={(e) => setTrackingStatus(e.target.value)}
                  className="h-9 w-full rounded-xl border border-sacred-border bg-sacred-cream/40 px-2.5 text-xs font-medium text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:outline-none"
                >
                  <option value="Not Applicable">Not Applicable</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-sacred-muted">
                Activity / Sankalp Note (optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Pandit confirmed morning slot / WhatsApp video sent..."
                className="h-9 w-full rounded-xl border border-sacred-border bg-sacred-cream/40 px-3 text-xs text-sacred-ink focus:border-sacred-saffron focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sacred-maroon to-sacred-saffron px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? 'Saving Changes...' : 'Save Status & Operations Update'}
            </button>
          </form>

          {/* Devotee & Sankalp Card */}
          <div className="rounded-2xl border border-sacred-border bg-white p-4 shadow-xs space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-sacred-maroon uppercase">
              <User className="h-3.5 w-3.5" />
              Devotee &amp; Sankalp Details
            </h3>

            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-sacred-muted">Primary Devotee</p>
                <p className="font-semibold text-sacred-ink">
                  {booking.devotee?.name}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-sacred-muted">Gotra</p>
                <p className="font-semibold text-sacred-ink">
                  {booking.devotee?.gotra || 'Kashyap'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-sacred-ink">
                <Phone className="h-3.5 w-3.5 text-sacred-saffron" />
                <span>{booking.devotee?.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-sacred-ink">
                <Mail className="h-3.5 w-3.5 text-sacred-saffron" />
                <span className="truncate">
                  {booking.devotee?.email || 'Not provided'}
                </span>
              </div>
            </div>

            {booking.devotee?.familyMembers && (
              <div className="rounded-xl bg-sacred-cream/70 p-3">
                <p className="text-[11px] font-semibold text-sacred-muted">
                  Family Members in Sankalp
                </p>
                <p className="mt-0.5 text-xs text-sacred-ink">
                  {booking.devotee.familyMembers}
                </p>
              </div>
            )}

            {booking.sankalpNotes && (
              <div className="rounded-xl border border-amber-200/70 bg-amber-50/60 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-900">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  Sankalp Wish / Prayer
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-950">
                  {booking.sankalpNotes}
                </p>
              </div>
            )}
          </div>

          {/* Temple, Date & Payment Card */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-sacred-border bg-white p-4 shadow-xs space-y-2.5">
              <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-sacred-maroon uppercase">
                <MapPin className="h-3.5 w-3.5" />
                Temple &amp; Schedule
              </h3>
              <div>
                <p className="text-xs font-bold text-sacred-ink">
                  {booking.puja?.temple}
                </p>
                <p className="text-[11px] text-sacred-muted">
                  {booking.puja?.templeCity || 'Partner Temple'} •{' '}
                  {booking.puja?.serviceType}
                </p>
              </div>
              <div className="flex items-start gap-2 pt-1 text-xs text-sacred-ink">
                <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sacred-saffron" />
                <div>
                  <p className="font-semibold">{formatDate(booking.date)}</p>
                  <p className="text-[11px] text-sacred-muted">
                    {booking.puja?.muhurat}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-sacred-border bg-white p-4 shadow-xs space-y-2.5">
              <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-sacred-maroon uppercase">
                <CreditCard className="h-3.5 w-3.5" />
                Dakshina &amp; Prasad
              </h3>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-bold text-sacred-ink">
                  {formatINR(booking.amount)}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    booking.paymentStatus === 'Paid'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {booking.paymentStatus || 'Paid'}
                </span>
              </div>
              <p className="text-[11px] text-sacred-muted">
                {booking.paymentMethod} •{' '}
                <span className="font-mono">{booking.transactionId || 'TXN'}</span>
              </p>
              {booking.prasadDelivery?.address && (
                <p className="border-t border-sacred-border/60 pt-2 text-[11px] text-sacred-ink">
                  <span className="font-semibold text-sacred-muted">Prasad: </span>
                  {booking.prasadDelivery.address}
                </p>
              )}
            </div>
          </div>

          {/* Status Audit Timeline */}
          <div className="rounded-2xl border border-sacred-border bg-white p-4 shadow-xs">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-sacred-maroon uppercase">
              <History className="h-3.5 w-3.5" />
              Status Timeline
            </h3>
            <ol className="space-y-3 border-l-2 border-sacred-border pl-4">
              {[...(booking.statusHistory || [])].reverse().map((item, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-sacred-saffron" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sacred-ink">
                      {item.status}
                    </span>
                    <span className="text-[11px] text-sacred-muted">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                  {item.note && (
                    <p className="mt-0.5 text-xs text-sacred-muted">{item.note}</p>
                  )}
                  <p className="text-[10px] text-sacred-muted/80">
                    By {item.updatedBy || 'Admin Desk'}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-sacred-border bg-white px-5 py-3.5 sm:px-6">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Booking
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => onDelete(booking)}
                className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-sacred-muted hover:bg-sacred-sand"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-sacred-border bg-sacred-cream px-4 py-2 text-xs font-semibold text-sacred-ink hover:bg-sacred-sand"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
