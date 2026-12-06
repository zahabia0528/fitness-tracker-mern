const express = require('express');
const Nutrition = require('../models/Nutrition');
const { protect, ensureOwner } = require('../middleware/auth');

const router = express.Router();

function parseDateInput(val) {
  if (!val) return new Date();
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(`${val}T12:00:00`);
  }
  return new Date(val);
}

// GET /api/nutrition - list user's nutrition entries with search, mealType, date range & sort
router.get('/', protect, async (req, res) => {
  try {
    const { search, mealType, date, from, to, sort } = req.query;
    const filter = { user: req.user._id };

    if (mealType && mealType !== 'all') filter.mealType = mealType;

    if (date) {
      const start = parseDateInput(date);
      start.setHours(0, 0, 0, 0);
      const end = parseDateInput(date);
      end.setHours(23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    } else if (from || to) {
      filter.date = {};
      if (from) {
        const start = parseDateInput(from);
        start.setHours(0, 0, 0, 0);
        filter.date.$gte = start;
      }
      if (to) {
        const end = parseDateInput(to);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ foodName: regex }, { notes: regex }, { quantity: regex }];
    }

    let sortObj = { date: -1, createdAt: -1 };
    if (sort === 'calories_desc') sortObj = { calories: -1 };
    if (sort === 'calories_asc') sortObj = { calories: 1 };
    if (sort === 'protein_desc') sortObj = { protein: -1 };

    const entries = await Nutrition.find(filter).sort(sortObj);
    return res.json(entries);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load nutrition logs.' });
  }
});

// POST /api/nutrition
router.post('/', protect, async (req, res) => {
  try {
    const { mealType, foodName, quantity, calories, protein, carbs, fat, date, notes } = req.body;
    if (!mealType || !foodName || !quantity || calories === undefined) {
      return res.status(400).json({ message: 'Meal type, food name, quantity, and calories are required.' });
    }

    const entry = await Nutrition.create({
      user: req.user._id,
      mealType,
      foodName: foodName.trim(),
      quantity: quantity.trim(),
      calories: Number(calories),
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      date: parseDateInput(date),
      notes: notes || '',
    });

    return res.status(201).json(entry);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not save nutrition entry.' });
  }
});

// PUT /api/nutrition/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const entry = await Nutrition.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Nutrition entry not found.' });
    if (!ensureOwner(entry.user, req.user._id, res)) return;

    const { mealType, foodName, quantity, calories, protein, carbs, fat, date, notes } = req.body;
    if (mealType !== undefined) entry.mealType = mealType;
    if (foodName !== undefined) entry.foodName = foodName.trim();
    if (quantity !== undefined) entry.quantity = quantity.trim();
    if (calories !== undefined) entry.calories = Number(calories);
    if (protein !== undefined) entry.protein = Number(protein);
    if (carbs !== undefined) entry.carbs = Number(carbs);
    if (fat !== undefined) entry.fat = Number(fat);
    if (date !== undefined) entry.date = parseDateInput(date);
    if (notes !== undefined) entry.notes = notes;

    await entry.save();
    return res.json(entry);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not update nutrition entry.' });
  }
});

// DELETE /api/nutrition/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const entry = await Nutrition.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Nutrition entry not found.' });
    if (!ensureOwner(entry.user, req.user._id, res)) return;

    await entry.deleteOne();
    return res.json({ message: 'Nutrition entry deleted.' });
  } catch (err) {
    return res.status(400).json({ message: 'Could not delete nutrition entry.' });
  }
});

module.exports = router;
