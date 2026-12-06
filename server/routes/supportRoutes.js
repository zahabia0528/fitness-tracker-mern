const express = require('express');
const SupportTicket = require('../models/SupportTicket');
const Notification = require('../models/Notification');
const { protect, ensureOwner } = require('../middleware/auth');

const router = express.Router();

// GET /api/support - view own tickets
router.get('/', protect, async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(tickets);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load support tickets.' });
  }
});

// POST /api/support - submit feedback or support request
router.post('/', protect, async (req, res) => {
  try {
    const { category, subject, message, priority } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required.' });
    }

    const ticket = await SupportTicket.create({
      user: req.user._id,
      category: category || 'feedback',
      subject: subject.trim(),
      message: message.trim(),
      priority: priority || 'medium',
      status: 'open',
    });

    await Notification.create({
      user: req.user._id,
      type: 'system',
      title: 'Support Request Received',
      message: `We received your ticket: "${ticket.subject}". Our team will respond shortly.`,
    });

    return res.status(201).json(ticket);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not submit support ticket.' });
  }
});

// DELETE /api/support/:id - cancel own ticket
router.delete('/:id', protect, async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });
    if (!ensureOwner(ticket.user, req.user._id, res)) return;

    await ticket.deleteOne();
    return res.json({ message: 'Ticket removed.' });
  } catch (err) {
    return res.status(400).json({ message: 'Could not delete ticket.' });
  }
});

module.exports = router;
