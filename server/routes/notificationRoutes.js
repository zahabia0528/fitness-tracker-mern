const express = require('express');
const Notification = require('../models/Notification');
const { protect, ensureOwner } = require('../middleware/auth');

const router = express.Router();

// GET /api/notifications
router.get('/', protect, async (req, res) => {
  try {
    const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load notifications.' });
  }
});

// PUT /api/notifications/read-all
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
    return res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update notifications.' });
  }
});

// PUT /api/notifications/:id/read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) return res.status(404).json({ message: 'Notification not found.' });
    if (!ensureOwner(notif.user, req.user._id, res)) return;

    notif.read = true;
    await notif.save();
    return res.json(notif);
  } catch (err) {
    return res.status(400).json({ message: 'Could not mark notification as read.' });
  }
});

// DELETE /api/notifications/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) return res.status(404).json({ message: 'Notification not found.' });
    if (!ensureOwner(notif.user, req.user._id, res)) return;

    await notif.deleteOne();
    return res.json({ message: 'Notification deleted.' });
  } catch (err) {
    return res.status(400).json({ message: 'Could not delete notification.' });
  }
});

module.exports = router;
