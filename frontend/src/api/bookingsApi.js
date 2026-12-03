const rawBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawBase
  ? rawBase.endsWith('/api')
    ? rawBase
    : `${rawBase}/api`
  : '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.message || `Request failed (${res.status})`);
  }
  return payload;
}

export function fetchHealth() {
  return request('/health');
}

export function fetchStats() {
  return request('/bookings/stats');
}

export function fetchBookings(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      sp.set(key, String(val));
    }
  });
  const qs = sp.toString();
  return request(`/bookings${qs ? `?${qs}` : ''}`);
}

export function fetchBookingById(id) {
  return request(`/bookings/${encodeURIComponent(id)}`);
}

export function createBooking(data) {
  return request('/bookings', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateBookingStatus(id, payload) {
  return request(`/bookings/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBooking(id) {
  return request(`/bookings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
