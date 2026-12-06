const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, default: Date.now },
    weightKg: { type: Number, required: true, min: 1 },
    bodyFatPercent: { type: Number, min: 0, max: 80 },
    chestCm: { type: Number, min: 0 },
    waistCm: { type: Number, min: 0 },
    armsCm: { type: Number, min: 0 },
    runTimeMinutes: { type: Number, min: 0 }, // e.g. 5K run time in minutes
    liftingMaxKg: { type: Number, min: 0 },   // e.g. top compound lift PR in kg
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Progress', progressSchema);
