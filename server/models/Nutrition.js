const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snacks'],
      required: true,
    },
    foodName: { type: String, required: true, trim: true },
    quantity: { type: String, required: true, trim: true },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, default: 0, min: 0 }, // grams
    carbs: { type: Number, default: 0, min: 0 },   // grams
    fat: { type: Number, default: 0, min: 0 },     // grams
    date: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

nutritionSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Nutrition', nutritionSchema);
