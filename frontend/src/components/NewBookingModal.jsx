import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { BOOKING_STATUSES, SERVICE_TYPES } from '../utils/formatters';

const POPULAR_TEMPLES = [
  { name: 'Shri Kashi Vishwanath Dham', city: 'Varanasi, UP' },
  { name: 'Shri Mahakaleshwar Jyotirlinga', city: 'Ujjain, MP' },
  { name: 'Kalighat Shakti Peeth', city: 'Kolkata, WB' },
  { name: 'Shri Siddhivinayak Mandir', city: 'Mumbai, MH' },
  { name: 'Shri Trimbakeshwar Jyotirlinga', city: 'Nashik, MH' },
  { name: 'Kamakhya Shakti Peeth', city: 'Guwahati, AS' },
];

export default function NewBookingModal({ open, saving, onClose, onCreate }) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    devoteeName: '',
    phone: '',
    email: '',
    gotra: 'Kashyap',
    city: '',
    familyMembers: '',
    pujaName: '',
    serviceType: 'Online Puja',
    temple: POPULAR_TEMPLES[0].name,
    templeCity: POPULAR_TEMPLES[0].city,
    muhurat: 'Morning Abhijit (08:30 AM IST)',
    date: todayStr,
    amount: '2100',
    status: 'Pending',
    sankalpNotes: '',
    prasadAddress: '',
  });
  const [error, setError] = useState('');

  if (!open) return null;

  const updateField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleTempleSelect = (templeName) => {
    const match = POPULAR_TEMPLES.find((t) => t.name === templeName);
    setForm((prev) => ({
      ...prev,
      temple: templeName,
      templeCity: match ? match.city : prev.templeCity,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.devoteeName.trim() || !form.phone.trim()) {
      setError('Devotee name and phone number are required.');
      return;
    }
    if (!form.pujaName.trim() || !form.temple.trim()) {
      setError('Puja name and temple are required.');
      return;
    }
    if (!form.date || Number(form.amount) < 0 || form.amount === '') {
      setError('Valid puja date and dakshina amount are required.');
      return;
    }

    const ok = await onCreate({
      devotee: {
        name: form.devoteeName,
        phone: form.phone,
        email: form.email,
        gotra: form.gotra,
        city: form.city,
        familyMembers: form.familyMembers,
      },
      puja: {
        name: form.pujaName,
        serviceType: form.serviceType,
        temple: form.temple,
        templeCity: form.templeCity,
        muhurat: form.muhurat,
      },
      date: new Date(`${form.date}T08:30:00.000Z`).toISOString(),
      amount: Number(form.amount),
      status: form.status,
      sankalpNotes: form.sankalpNotes,
      prasadDelivery: {
        required: Boolean(form.prasadAddress.trim()),
        address: form.prasadAddress.trim() || 'Digital Prasad & Video',
      },
    });

    if (ok) {
      setForm((prev) => ({
        ...prev,
        devoteeName: '',
        phone: '',
        email: '',
        city: '',
        familyMembers: '',
        pujaName: '',
        sankalpNotes: '',
        prasadAddress: '',
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sacred-border bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-sacred-border bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-sacred-ink">
              Create New Puja Booking
            </h2>
            <p className="text-xs text-sacred-muted">
              Register a new devotee sankalp into the Aaradhya Setu operations queue
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-sacred-muted hover:bg-sacred-sand"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          {/* Devotee Details */}
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-sacred-maroon uppercase">
              1. Devotee &amp; Sankalp Information
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Devotee Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.devoteeName}
                  onChange={(e) => updateField('devoteeName', e.target.value)}
                  placeholder="e.g., Arjun Sharma"
                  className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  WhatsApp / Phone *
                </label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="arjun@example.com"
                  className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                    Gotra
                  </label>
                  <input
                    type="text"
                    value={form.gotra}
                    onChange={(e) => updateField('gotra', e.target.value)}
                    className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="Jaipur"
                    className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Puja Details */}
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-sacred-maroon uppercase">
              2. Puja, Temple &amp; Schedule
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Puja Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.pujaName}
                  onChange={(e) => updateField('pujaName', e.target.value)}
                  placeholder="e.g., Rudrabhishek & Shiva Sahasranama"
                  className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Seva Type
                </label>
                <select
                  value={form.serviceType}
                  onChange={(e) => updateField('serviceType', e.target.value)}
                  className="h-10 w-full rounded-xl border border-sacred-border bg-white px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                >
                  {SERVICE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Temple *
                </label>
                <select
                  value={form.temple}
                  onChange={(e) => handleTempleSelect(e.target.value)}
                  className="h-10 w-full rounded-xl border border-sacred-border bg-white px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                >
                  {POPULAR_TEMPLES.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name} ({t.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Puja Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                    Dakshina (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.amount}
                    onChange={(e) => updateField('amount', e.target.value)}
                    className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                    Initial Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => updateField('status', e.target.value)}
                    className="h-10 w-full rounded-xl border border-sacred-border bg-white px-2.5 text-sm focus:border-sacred-saffron focus:outline-none"
                  >
                    {BOOKING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Sankalp Wish / Notes
                </label>
                <textarea
                  rows={2}
                  value={form.sankalpNotes}
                  onChange={(e) => updateField('sankalpNotes', e.target.value)}
                  placeholder="Special sankalp prayer or family member names..."
                  className="w-full rounded-xl border border-sacred-border p-3 text-sm focus:border-sacred-saffron focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-sacred-ink">
                  Prasad Delivery Address (optional)
                </label>
                <input
                  type="text"
                  value={form.prasadAddress}
                  onChange={(e) => updateField('prasadAddress', e.target.value)}
                  placeholder="Full shipping address for temple prasad"
                  className="h-10 w-full rounded-xl border border-sacred-border px-3 text-sm focus:border-sacred-saffron focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-sacred-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-sacred-border px-4 py-2 text-sm font-semibold text-sacred-muted hover:bg-sacred-sand"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sacred-maroon to-sacred-saffron px-5 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {saving ? 'Creating...' : 'Create Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
