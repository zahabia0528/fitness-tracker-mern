const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sets: { type: Number, default: 3, min: 0 },
    reps: { type: Number, default: 10, min: 0 },
    weight: { type: Number, default: 0, min: 0 }, // Stored in kg; UI converts if imperial
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['strength', 'cardio', 'flexibility', 'hiit', 'sports'],
      default: 'strength',
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    date: { type: Date, default: Date.now },
    durationMinutes: { type: Number, default: 30, min: 1 },
    caloriesBurned: { type: Number, default: 200, min: 0 },
    completed: { type: Boolean, default: true },
    notes: { type: String, default: '' },
    exercises: [exerciseSchema],
  },
  { timestamps: true }
);

workoutSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Workout', workoutSchema);
