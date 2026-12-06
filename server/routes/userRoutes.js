const express = require('express');
const User = require('../models/User');
const Workout = require('../models/Workout');
const Nutrition = require('../models/Nutrition');
const Progress = require('../models/Progress');
const Reminder = require('../models/Reminder');
const Notification = require('../models/Notification');
const SupportTicket = require('../models/SupportTicket');
const { protect } = require('../middleware/auth');

const router = express.Router();

// PUT /api/users/profile - update own profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, bio, age, heightCm, gender, fitnessGoal, profilePicture } = req.body;

    if (profilePicture && profilePicture.length > 500000) {
      return res.status(400).json({ message: 'Profile image is too large (max ~350KB).' });
    }

    const user = await User.findById(req.user._id);
    if (name !== undefined) user.name = name.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (age !== undefined) user.age = age === '' ? undefined : Number(age);
    if (heightCm !== undefined) user.heightCm = heightCm === '' ? undefined : Number(heightCm);
    if (gender !== undefined) user.gender = gender;
    if (fitnessGoal !== undefined) user.fitnessGoal = fitnessGoal.trim();
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    await user.save();
    return res.json({ user: user.toSafeJSON() });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Failed to update profile.' });
  }
});

// PUT /api/users/preferences - update own theme, units, goals, notifications & privacy
router.put('/preferences', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const incoming = req.body || {};

    if (incoming.theme && ['light', 'pure'].includes(incoming.theme)) {
      user.preferences.theme = incoming.theme;
    }
    if (incoming.units) user.preferences.units = incoming.units;
    if (incoming.dailyCalorieGoal !== undefined) user.preferences.dailyCalorieGoal = Number(incoming.dailyCalorieGoal);
    if (incoming.dailyProteinGoal !== undefined) user.preferences.dailyProteinGoal = Number(incoming.dailyProteinGoal);
    if (incoming.weeklyWorkoutGoal !== undefined) user.preferences.weeklyWorkoutGoal = Number(incoming.weeklyWorkoutGoal);
    if (incoming.targetWeightKg !== undefined) user.preferences.targetWeightKg = Number(incoming.targetWeightKg);
    if (incoming.isProfilePublic !== undefined) user.preferences.isProfilePublic = Boolean(incoming.isProfilePublic);
    if (incoming.gdprConsent !== undefined) user.preferences.gdprConsent = Boolean(incoming.gdprConsent);

    if (incoming.notifications) {
      user.preferences.notifications = {
        ...user.preferences.notifications.toObject(),
        ...incoming.notifications,
      };
    }

    await user.save();
    return res.json({ user: user.toSafeJSON() });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Failed to update preferences.' });
  }
});

// GET /api/users/export - GDPR full personal data export
router.get('/export', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const [workouts, nutrition, progress, reminders, notifications, supportTickets] = await Promise.all([
      Workout.find({ user: userId }).sort({ date: -1 }),
      Nutrition.find({ user: userId }).sort({ date: -1 }),
      Progress.find({ user: userId }).sort({ date: -1 }),
      Reminder.find({ user: userId }),
      Notification.find({ user: userId }).sort({ createdAt: -1 }),
      SupportTicket.find({ user: userId }).sort({ createdAt: -1 }),
    ]);

    return res.json({
      exportedAt: new Date().toISOString(),
      profile: req.user,
      workouts,
      nutrition,
      progress,
      reminders,
      notifications,
      supportTickets,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to export user data.' });
  }
});

// GET /api/users/search?q= - search ONLY public user profiles (Authorization & Privacy)
router.get('/search', protect, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const filter = {
      _id: { $ne: req.user._id },
      'preferences.isProfilePublic': true,
    };

    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { username: regex }, { fitnessGoal: regex }];
    }

    const users = await User.find(filter)
      .select('name username profilePicture bio fitnessGoal followers')
      .limit(20)
      .lean();

    const userIds = users.map((u) => u._id);
    const counts = await Workout.aggregate([
      { $match: { user: { $in: userIds } } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

    const currentFollowing = (req.user.following || []).map((id) => id.toString());

    const results = users.map((u) => ({
      _id: u._id,
      name: u.name,
      username: u.username,
      profilePicture: u.profilePicture,
      bio: u.bio,
      fitnessGoal: u.fitnessGoal,
      followersCount: (u.followers || []).length,
      workoutCount: countMap[u._id.toString()] || 0,
      isFollowing: currentFollowing.includes(u._id.toString()),
    }));

    return res.json(results);
  } catch (err) {
    return res.status(500).json({ message: 'User search failed.' });
  }
});

// POST /api/users/:id/follow - follow or unfollow a public user
router.post('/:id/follow', protect, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot follow yourself.' });
    }

    const target = await User.findById(targetId);
    if (!target || !target.preferences?.isProfilePublic) {
      return res.status(404).json({ message: 'Public user profile not found.' });
    }

    const me = await User.findById(req.user._id);
    const alreadyFollowing = me.following.some((id) => id.toString() === targetId);

    if (alreadyFollowing) {
      me.following = me.following.filter((id) => id.toString() !== targetId);
      target.followers = target.followers.filter((id) => id.toString() !== me._id.toString());
    } else {
      me.following.push(target._id);
      target.followers.push(me._id);

      if (target.preferences?.notifications?.social !== false) {
        await Notification.create({
          user: target._id,
          type: 'social',
          title: 'New Follower',
          message: `${me.name} (@${me.username}) started following your fitness journey.`,
        });
      }
    }

    await Promise.all([me.save(), target.save()]);
    return res.json({
      isFollowing: !alreadyFollowing,
      followersCount: target.followers.length,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update follow status.' });
  }
});

module.exports = router;
