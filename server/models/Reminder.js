const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['workout', 'meal', 'goal'],
      default: 'workout',
    },
    time: { type: String, required: true }, // e.g., "07:30"
    frequency: {
      type: String,
      enum: ['daily', 'weekdays', 'weekly'],
      default: 'daily',
    },
    active: { type: Boolean, default: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
