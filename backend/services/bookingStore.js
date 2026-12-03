const crypto = require('crypto');
const { Booking, BOOKING_STATUSES } = require('../models/Booking');

function normalizeSortField(sortBy) {
  switch (sortBy) {
    case 'amount':
      return 'amount';
    case 'bookingId':
      return 'bookingId';
    case 'devotee':
      return 'devotee.name';
    case 'status':
      return 'status';
    case 'createdAt':
      return 'createdAt';
    case 'date':
    default:
      return 'date';
  }
}

async function generateNextBookingId() {
  const year = new Date().getFullYear();
  const prefix = `AS-${year}-`;

  const latest = await Booking.findOne({ bookingId: new RegExp(`^${prefix}`) })
    .sort({ bookingId: -1 })
    .lean();

  const lastNum = latest
    ? parseInt(latest.bookingId.replace(prefix, ''), 10)
    : 1000;
  return `${prefix}${Number.isNaN(lastNum) ? 1001 : lastNum + 1}`;
}

async function queryBookings({
  search = '',
  status = 'All',
  serviceType = 'All',
  dateFrom = '',
  dateTo = '',
  sortBy = 'date',
  sortOrder = 'desc',
  page = 1,
  limit = 10,
}) {
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const dir = sortOrder === 'asc' ? 1 : -1;
  const sortField = normalizeSortField(sortBy);

  const filter = {};

  if (status && status !== 'All' && BOOKING_STATUSES.includes(status)) {
    filter.status = status;
  }

  if (serviceType && serviceType !== 'All') {
    filter['puja.serviceType'] = serviceType;
  }

  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) {
      filter.date.$gte = new Date(`${dateFrom}T00:00:00.000Z`);
    }
    if (dateTo) {
      filter.date.$lte = new Date(`${dateTo}T23:59:59.999Z`);
    }
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { bookingId: regex },
      { 'devotee.name': regex },
      { 'devotee.phone': regex },
      { 'devotee.email': regex },
      { 'devotee.gotra': regex },
      { 'devotee.city': regex },
      { 'puja.name': regex },
      { 'puja.temple': regex },
    ];
  }

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .sort({ [sortField]: dir, createdAt: -1 })
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page: parsedPage,
    limit: parsedLimit,
    totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
  };
}

async function getStats() {
  const baseCounts = {
    Pending: 0,
    Confirmed: 0,
    'In Progress': 0,
    Completed: 0,
  };

  const [grouped, totals] = await Promise.all([
    Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$amount' },
        },
      },
    ]),
    Booking.aggregate([
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  let completedRevenue = 0;
  for (const row of grouped) {
    if (row._id in baseCounts) {
      baseCounts[row._id] = row.count;
    }
    if (row._id === 'Completed') {
      completedRevenue = row.revenue;
    }
  }

  return {
    totalBookings: totals[0]?.totalBookings || 0,
    statusCounts: baseCounts,
    totalRevenue: totals[0]?.totalRevenue || 0,
    completedRevenue,
  };
}

async function findBookingById(id) {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
  const query = isObjectId ? { $or: [{ _id: id }, { bookingId: id }] } : { bookingId: id };
  return Booking.findOne(query).lean();
}

async function createBooking(payload) {
  const bookingId = payload.bookingId?.trim() || (await generateNextBookingId());
  const status = BOOKING_STATUSES.includes(payload.status) ? payload.status : 'Pending';

  const newDoc = {
    bookingId,
    devotee: {
      name: payload.devotee.name.trim(),
      phone: payload.devotee.phone.trim(),
      email: (payload.devotee.email || '').trim(),
      gotra: (payload.devotee.gotra || 'Kashyap').trim(),
      city: (payload.devotee.city || '').trim(),
      country: (payload.devotee.country || 'India').trim(),
      familyMembers: (payload.devotee.familyMembers || '').trim(),
    },
    puja: {
      name: payload.puja.name.trim(),
      serviceType: payload.puja.serviceType || 'Online Puja',
      temple: payload.puja.temple.trim(),
      templeCity: (payload.puja.templeCity || '').trim(),
      pandit: (payload.puja.pandit || 'Unassigned').trim(),
      muhurat: (payload.puja.muhurat || 'Morning Abhijit (08:30 AM IST)').trim(),
    },
    date: new Date(payload.date),
    amount: Number(payload.amount),
    status,
    paymentStatus: payload.paymentStatus || 'Paid',
    paymentMethod: payload.paymentMethod || 'UPI / Razorpay',
    transactionId:
      payload.transactionId || `pay_${crypto.randomBytes(6).toString('hex')}`,
    sankalpNotes: (payload.sankalpNotes || '').trim(),
    prasadDelivery: {
      required: payload.prasadDelivery?.required ?? true,
      address: (payload.prasadDelivery?.address || '').trim(),
      trackingStatus:
        payload.prasadDelivery?.required === false
          ? 'Not Applicable'
          : payload.prasadDelivery?.trackingStatus || 'Preparing',
    },
    videoProofStatus: payload.videoProofStatus || 'Not Uploaded',
    statusHistory: [
      {
        status,
        note: payload.initialNote || 'Booking created from Admin Dashboard',
        updatedBy: 'Admin Desk',
        timestamp: new Date(),
      },
    ],
  };

  const created = await Booking.create(newDoc);
  return created.toObject();
}

async function updateBookingStatus(
  id,
  { status, note, pandit, videoProofStatus, trackingStatus }
) {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
  const query = isObjectId ? { $or: [{ _id: id }, { bookingId: id }] } : { bookingId: id };
  const doc = await Booking.findOne(query);
  if (!doc) return null;

  const statusChanged = doc.status !== status;
  doc.status = status;
  if (pandit !== undefined) doc.puja.pandit = pandit;
  if (videoProofStatus !== undefined) doc.videoProofStatus = videoProofStatus;
  if (trackingStatus !== undefined) doc.prasadDelivery.trackingStatus = trackingStatus;

  if (statusChanged || (note && note.trim())) {
    doc.statusHistory.push({
      status,
      note: (note && note.trim()) || `Status updated to ${status}`,
      updatedBy: 'Admin Desk',
      timestamp: new Date(),
    });
  }

  await doc.save();
  return doc.toObject();
}

async function deleteBooking(id) {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
  const query = isObjectId ? { $or: [{ _id: id }, { bookingId: id }] } : { bookingId: id };
  const deleted = await Booking.findOneAndDelete(query).lean();
  return Boolean(deleted);
}

module.exports = {
  queryBookings,
  getStats,
  findBookingById,
  createBooking,
  updateBookingStatus,
  deleteBooking,
};
