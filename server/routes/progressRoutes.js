const express = require('express');
const Progress = require('../models/Progress');
const Notification = require('../models/Notification');
const { protect, ensureOwner } = require('../middleware/auth');

const router = express.Router();

function parseDateInput(val) {
  if (!val) return new Date();
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(`${val}T12:00:00`);
  }
  return new Date(val);
}

// GET /api/progress
router.get('/', protect, async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { user: req.user._id };

    if (from || to) {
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

    const entries = await Progress.find(filter).sort({ date: -1, createdAt: -1 });
    return res.json(entries);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load progress logs.' });
  }
});

// POST /api/progress
router.post('/', protect, async (req, res) => {
  try {
    const { date, weightKg, bodyFatPercent, chestCm, waistCm, armsCm, runTimeMinutes, liftingMaxKg, notes } = req.body;
    if (!weightKg || Number(weightKg) <= 0) {
      return res.status(400).json({ message: 'Valid body weight is required.' });
    }

    const entry = await Progress.create({
      user: req.user._id,
      date: parseDateInput(date),
      weightKg: Number(weightKg),
      bodyFatPercent: bodyFatPercent !== '' && bodyFatPercent !== undefined ? Number(bodyFatPercent) : undefined,
      chestCm: chestCm !== '' && chestCm !== undefined ? Number(chestCm) : undefined,
      waistCm: waistCm !== '' && waistCm !== undefined ? Number(waistCm) : undefined,
      armsCm: armsCm !== '' && armsCm !== undefined ? Number(armsCm) : undefined,
      runTimeMinutes: runTimeMinutes !== '' && runTimeMinutes !== undefined ? Number(runTimeMinutes) : undefined,
      liftingMaxKg: liftingMaxKg !== '' && liftingMaxKg !== undefined ? Number(liftingMaxKg) : undefined,
      notes: notes || '',
    });

    // Trigger goal achievement notification if within 0.5 kg of target weight
    const target = req.user.preferences?.targetWeightKg;
    if (
      target &&
      Math.abs(entry.weightKg - target) <= 0.5 &&
      req.user.preferences?.notifications?.goals !== false
    ) {
      await Notification.create({
        user: req.user._id,
        type: 'goal',
        title: 'Target Weight Reached!',
        message: `Congratulations! You recorded ${entry.weightKg} kg, hitting your ${target} kg goal.`,
      });
    }

    return res.status(201).json(entry);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not record progress.' });
  }
});

// PUT /api/progress/:id - edit existing progress entry (strictly owner only)
router.put('/:id', protect, async (req, res) => {
  try {
    const entry = await Progress.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Progress record not found.' });
    if (!ensureOwner(entry.user, req.user._id, res)) return;

    const { date, weightKg, bodyFatPercent, chestCm, waistCm, armsCm, runTimeMinutes, liftingMaxKg, notes } = req.body;
    if (date !== undefined) entry.date = parseDateInput(date);
    if (weightKg !== undefined && Number(weightKg) > 0) entry.weightKg = Number(weightKg);
    entry.bodyFatPercent = bodyFatPercent !== '' && bodyFatPercent !== undefined ? Number(bodyFatPercent) : undefined;
    entry.chestCm = chestCm !== '' && chestCm !== undefined ? Number(chestCm) : undefined;
    entry.waistCm = waistCm !== '' && waistCm !== undefined ? Number(waistCm) : undefined;
    entry.armsCm = armsCm !== '' && armsCm !== undefined ? Number(armsCm) : undefined;
    entry.runTimeMinutes = runTimeMinutes !== '' && runTimeMinutes !== undefined ? Number(runTimeMinutes) : undefined;
    entry.liftingMaxKg = liftingMaxKg !== '' && liftingMaxKg !== undefined ? Number(liftingMaxKg) : undefined;
    if (notes !== undefined) entry.notes = notes;

    await entry.save();
    return res.json(entry);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not update progress record.' });
  }
});

// DELETE /api/progress/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const entry = await Progress.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Progress record not found.' });
    if (!ensureOwner(entry.user, req.user._id, res)) return;

    await entry.deleteOne();
    return res.json({ message: 'Progress record deleted.' });
  } catch (err) {
    return res.status(400).json({ message: 'Could not delete progress record.' });
  }
});

module.exports = router;
