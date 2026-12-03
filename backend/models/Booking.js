const mongoose = require('mongoose');

const BOOKING_STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Completed'];
const SERVICE_TYPES = ['Online Puja', 'VIP Puja', 'Chadhava Seva', 'Havan & Anushthan'];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      required: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    updatedBy: {
      type: String,
      default: 'Admin Desk',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    devotee: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, default: '', trim: true },
      gotra: { type: String, default: 'Kashyap', trim: true },
      city: { type: String, default: '', trim: true },
      country: { type: String, default: 'India', trim: true },
      familyMembers: { type: String, default: '', trim: true },
    },
    puja: {
      name: { type: String, required: true, trim: true },
      serviceType: {
        type: String,
        enum: SERVICE_TYPES,
        default: 'Online Puja',
      },
      temple: { type: String, required: true, trim: true },
      templeCity: { type: String, default: '', trim: true },
      pandit: { type: String, default: 'Unassigned', trim: true },
      muhurat: { type: String, default: 'Morning Abhijit (08:30 AM IST)', trim: true },
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Awaiting Confirmation'],
      default: 'Paid',
    },
    paymentMethod: {
      type: String,
      default: 'UPI / Razorpay',
    },
    transactionId: {
      type: String,
      default: '',
    },
    sankalpNotes: {
      type: String,
      default: '',
      trim: true,
    },
    prasadDelivery: {
      required: { type: Boolean, default: true },
      address: { type: String, default: '' },
      trackingStatus: {
        type: String,
        enum: ['Not Applicable', 'Preparing', 'Dispatched', 'Delivered'],
        default: 'Preparing',
      },
    },
    videoProofStatus: {
      type: String,
      enum: ['Not Uploaded', 'Recording', 'Sent via WhatsApp'],
      default: 'Not Uploaded',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({
  bookingId: 'text',
  'devotee.name': 'text',
  'devotee.phone': 'text',
  'devotee.email': 'text',
  'puja.name': 'text',
  'puja.temple': 'text',
});

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = {
  Booking,
  BOOKING_STATUSES,
  SERVICE_TYPES,
};
