const express = require('express');
const Reminder = require('../models/Reminder');
const { protect, ensureOwner } = require('../middleware/auth');

const router = express.Router();

// GET /api/reminders
router.get('/', protect, async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user._id }).sort({ time: 1 });
    return res.json(reminders);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load reminders.' });
  }
});

// POST /api/reminders
router.post('/', protect, async (req, res) => {
  try {
    const { title, type, time, frequency, notes } = req.body;
    if (!title || !time) {
      return res.status(400).json({ message: 'Reminder title and time are required.' });
    }
    const reminder = await Reminder.create({
      user: req.user._id,
      title: title.trim(),
      type: type || 'workout',
      time,
      frequency: frequency || 'daily',
      active: true,
      notes: notes || '',
    });
    return res.status(201).json(reminder);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not create reminder.' });
  }
});

// PUT /api/reminders/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) return res.status(404).json({ message: 'Reminder not found.' });
    if (!ensureOwner(reminder.user, req.user._id, res)) return;

    const { title, type, time, frequency, active, notes } = req.body;
    if (title !== undefined) reminder.title = title.trim();
    if (type !== undefined) reminder.type = type;
    if (time !== undefined) reminder.time = time;
    if (frequency !== undefined) reminder.frequency = frequency;
    if (active !== undefined) reminder.active = Boolean(active);
    if (notes !== undefined) reminder.notes = notes;

    await reminder.save();
    return res.json(reminder);
  } catch (err) {
    return res.status(400).json({ message: 'Could not update reminder.' });
  }
});

// DELETE /api/reminders/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) return res.status(404).json({ message: 'Reminder not found.' });
    if (!ensureOwner(reminder.user, req.user._id, res)) return;

    await reminder.deleteOne();
    return res.json({ message: 'Reminder deleted.' });
  } catch (err) {
    return res.status(400).json({ message: 'Could not delete reminder.' });
  }
});

module.exports = router;
