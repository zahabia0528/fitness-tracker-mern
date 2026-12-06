const express = require('express');
const Workout = require('../models/Workout');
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

// GET /api/workouts - list current user's workouts with search, filter, sort
router.get('/', protect, async (req, res) => {
  try {
    const { search, category, tag, sort, from, to } = req.query;
    const filter = { user: req.user._id };

    if (category && category !== 'all') filter.category = category;
    if (tag) filter.tags = tag.trim().toLowerCase();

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

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { notes: regex },
        { tags: regex },
        { 'exercises.name': regex },
      ];
    }

    let sortObj = { date: -1, createdAt: -1 };
    if (sort === 'oldest') sortObj = { date: 1 };
    if (sort === 'duration') sortObj = { durationMinutes: -1 };
    if (sort === 'calories') sortObj = { caloriesBurned: -1 };

    const workouts = await Workout.find(filter).sort(sortObj);
    return res.json(workouts);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load workouts.' });
  }
});

// GET /api/workouts/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) return res.status(404).json({ message: 'Workout not found.' });
    if (!ensureOwner(workout.user, req.user._id, res)) return;
    return res.json(workout);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid workout ID.' });
  }
});

// POST /api/workouts
router.post('/', protect, async (req, res) => {
  try {
    const { title, category, tags, date, durationMinutes, caloriesBurned, completed, notes, exercises } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Workout title is required.' });
    }

    const parsedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
      : typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
      : [];

    const workout = await Workout.create({
      user: req.user._id,
      title: title.trim(),
      category: category || 'strength',
      tags: parsedTags,
      date: parseDateInput(date),
      durationMinutes: Number(durationMinutes) || 30,
      caloriesBurned: Number(caloriesBurned) || 0,
      completed: completed !== false,
      notes: notes || '',
      exercises: Array.isArray(exercises) ? exercises.filter((e) => e.name && e.name.trim()) : [],
    });

    // Activity Notification on workout completion
    if (req.user.preferences?.notifications?.workout !== false) {
      await Notification.create({
        user: req.user._id,
        type: 'workout',
        title: 'Workout Logged',
        message: `Completed "${workout.title}" (${workout.durationMinutes} min, ${workout.caloriesBurned} kcal).`,
      });
    }

    // Milestone Goal Achievement Notification
    const totalCount = await Workout.countDocuments({ user: req.user._id });
    if ([1, 5, 10, 25, 50].includes(totalCount) && req.user.preferences?.notifications?.goals !== false) {
      await Notification.create({
        user: req.user._id,
        type: 'goal',
        title: `Milestone Reached: ${totalCount} Workout${totalCount > 1 ? 's' : ''}!`,
        message: `Awesome consistency! You have logged ${totalCount} workout${totalCount > 1 ? 's' : ''} on PulseFit.`,
      });
    }

    return res.status(201).json(workout);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not create workout.' });
  }
});

// PUT /api/workouts/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) return res.status(404).json({ message: 'Workout not found.' });
    if (!ensureOwner(workout.user, req.user._id, res)) return;

    const { title, category, tags, date, durationMinutes, caloriesBurned, completed, notes, exercises } = req.body;
    if (title !== undefined) workout.title = title.trim();
    if (category !== undefined) workout.category = category;
    if (tags !== undefined) {
      workout.tags = Array.isArray(tags)
        ? tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : String(tags).split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    }
    if (date !== undefined) workout.date = parseDateInput(date);
    if (durationMinutes !== undefined) workout.durationMinutes = Number(durationMinutes);
    if (caloriesBurned !== undefined) workout.caloriesBurned = Number(caloriesBurned);
    if (completed !== undefined) workout.completed = Boolean(completed);
    if (notes !== undefined) workout.notes = notes;
    if (Array.isArray(exercises)) workout.exercises = exercises.filter((e) => e.name && e.name.trim());

    await workout.save();
    return res.json(workout);
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not update workout.' });
  }
});

// DELETE /api/workouts/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) return res.status(404).json({ message: 'Workout not found.' });
    if (!ensureOwner(workout.user, req.user._id, res)) return;

    await workout.deleteOne();
    return res.json({ message: 'Workout deleted successfully.' });
  } catch (err) {
    return res.status(400).json({ message: 'Could not delete workout.' });
  }
});

module.exports = router;
