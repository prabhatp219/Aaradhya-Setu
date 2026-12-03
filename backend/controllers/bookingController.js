const { BOOKING_STATUSES } = require('../models/Booking');
const bookingStore = require('../services/bookingStore');

async function getBookings(req, res, next) {
  try {
    const {
      search = '',
      status = 'All',
      serviceType = 'All',
      dateFrom = '',
      dateTo = '',
      sortBy = 'date',
      sortOrder = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const result = await bookingStore.queryBookings({
      search,
      status,
      serviceType,
      dateFrom,
      dateTo,
      sortBy,
      sortOrder,
      page,
      limit,
    });

    res.json({
      success: true,
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getBookingStats(req, res, next) {
  try {
    const stats = await bookingStore.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

async function getBookingById(req, res, next) {
  try {
    const booking = await bookingStore.findBookingById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }
    res.json({
      success: true,
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

async function createBooking(req, res, next) {
  try {
    const { devotee, puja, date, amount, status } = req.body;

    if (!devotee?.name || !devotee?.phone) {
      return res.status(400).json({
        success: false,
        message: 'Devotee name and phone number are required.',
      });
    }
    if (!puja?.name || !puja?.temple) {
      return res.status(400).json({
        success: false,
        message: 'Puja name and temple are required.',
      });
    }
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return res.status(400).json({
        success: false,
        message: 'A valid puja date is required.',
      });
    }
    if (amount === undefined || Number.isNaN(Number(amount)) || Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a valid non-negative number.',
      });
    }
    if (status && !BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${BOOKING_STATUSES.join(', ')}`,
      });
    }

    const created = await bookingStore.createBooking(req.body);
    res.status(201).json({
      success: true,
      message: 'Puja booking created successfully',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const { status, note, pandit, videoProofStatus, trackingStatus } = req.body;

    if (!status || !BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${BOOKING_STATUSES.join(', ')}`,
      });
    }

    const updated = await bookingStore.updateBookingStatus(req.params.id, {
      status,
      note,
      pandit,
      videoProofStatus,
      trackingStatus,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    res.json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteBooking(req, res, next) {
  try {
    const removed = await bookingStore.deleteBooking(req.params.id);
    if (!removed) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }
    res.json({
      success: true,
      message: 'Booking deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getBookings,
  getBookingStats,
  getBookingById,
  createBooking,
  updateBookingStatus,
  deleteBooking,
};
