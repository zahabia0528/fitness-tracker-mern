const express = require('express');
const Workout = require('../models/Workout');
const Nutrition = require('../models/Nutrition');
const Progress = require('../models/Progress');
const Reminder = require('../models/Reminder');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

const router = express.Router();

function dateKey(dateVal) {
  const d = new Date(dateVal);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getLastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      key: dateKey(d),
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }
  return days;
}

// GET /api/dashboard - Personalized dashboard + analytics summary strictly for req.user
router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const [workouts, nutrition, progress, reminders, notifications] = await Promise.all([
      Workout.find({ user: userId }).sort({ date: -1 }),
      Nutrition.find({ user: userId }).sort({ date: -1 }),
      Progress.find({ user: userId }).sort({ date: 1 }),
      Reminder.find({ user: userId, active: true }).sort({ time: 1 }),
      Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(10),
    ]);

    const todayKey = dateKey(new Date());
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Today's Nutrition
    const todaysMeals = nutrition.filter((n) => dateKey(n.date) === todayKey);
    const todayNutrition = todaysMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: acc.protein + (m.protein || 0),
        carbs: acc.carbs + (m.carbs || 0),
        fat: acc.fat + (m.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    // Weekly workouts & calories burned
    const recentWeekWorkouts = workouts.filter((w) => new Date(w.date) >= sevenDaysAgo);
    const totalCaloriesBurned = workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    const totalMinutes = workouts.reduce((sum, w) => sum + (w.durationMinutes || 0), 0);

    // Workout category counts
    const categoryCounts = { strength: 0, cardio: 0, flexibility: 0, hiit: 0, sports: 0 };
    workouts.forEach((w) => {
      if (categoryCounts[w.category] !== undefined) categoryCounts[w.category] += 1;
    });

    // Last 7 days trends
    const last7 = getLastNDays(7);
    const workoutByDay = {};
    const nutritionByDay = {};
    workouts.forEach((w) => {
      const k = dateKey(w.date);
      if (!workoutByDay[k]) workoutByDay[k] = { count: 0, minutes: 0, caloriesBurned: 0 };
      workoutByDay[k].count += 1;
      workoutByDay[k].minutes += w.durationMinutes || 0;
      workoutByDay[k].caloriesBurned += w.caloriesBurned || 0;
    });
    nutrition.forEach((n) => {
      const k = dateKey(n.date);
      if (!nutritionByDay[k]) nutritionByDay[k] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
      nutritionByDay[k].calories += n.calories || 0;
      nutritionByDay[k].protein += n.protein || 0;
      nutritionByDay[k].carbs += n.carbs || 0;
      nutritionByDay[k].fat += n.fat || 0;
    });

    const weeklyFrequency = last7.map((d) => ({
      date: d.key,
      label: d.label,
      workouts: workoutByDay[d.key]?.count || 0,
      minutes: workoutByDay[d.key]?.minutes || 0,
      caloriesBurned: workoutByDay[d.key]?.caloriesBurned || 0,
    }));

    const dailyNutritionTrend = last7.map((d) => ({
      date: d.key,
      label: d.label,
      calories: nutritionByDay[d.key]?.calories || 0,
      protein: nutritionByDay[d.key]?.protein || 0,
      carbs: nutritionByDay[d.key]?.carbs || 0,
      fat: nutritionByDay[d.key]?.fat || 0,
    }));

    // Lifting progress (top weight lifted per workout chronologically)
    const liftingProgress = [...workouts]
      .reverse()
      .map((w) => {
        const maxWeight = (w.exercises || []).reduce((max, ex) => Math.max(max, ex.weight || 0), 0);
        return {
          date: dateKey(w.date),
          label: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          title: w.title,
          maxWeightKg: maxWeight,
        };
      })
      .filter((item) => item.maxWeightKg > 0)
      .slice(-12);

    // Exercise history table
    const exMap = {};
    workouts.forEach((w) => {
      (w.exercises || []).forEach((ex) => {
        const key = ex.name.trim().toLowerCase();
        if (!key) return;
        if (!exMap[key]) {
          exMap[key] = { name: ex.name.trim(), sessions: 0, bestWeightKg: 0, totalSets: 0, totalReps: 0 };
        }
        exMap[key].sessions += 1;
        exMap[key].bestWeightKg = Math.max(exMap[key].bestWeightKg, ex.weight || 0);
        exMap[key].totalSets += ex.sets || 0;
        exMap[key].totalReps += (ex.sets || 1) * (ex.reps || 0);
      });
    });
    const exerciseHistory = Object.values(exMap).sort((a, b) => b.sessions - a.sessions).slice(0, 12);

    // Overall macro totals (all logs in last 7 days or fallback to all)
    const recentNutrition = nutrition.filter((n) => new Date(n.date) >= sevenDaysAgo);
    const macroSource = recentNutrition.length ? recentNutrition : nutrition;
    const macroTotals = macroSource.reduce(
      (acc, n) => ({
        protein: acc.protein + (n.protein || 0),
        carbs: acc.carbs + (n.carbs || 0),
        fat: acc.fat + (n.fat || 0),
      }),
      { protein: 0, carbs: 0, fat: 0 }
    );

    // Meal-type breakdown
    const mealTypeTotals = { breakfast: 0, lunch: 0, dinner: 0, snacks: 0 };
    macroSource.forEach((n) => {
      if (mealTypeTotals[n.mealType] !== undefined) mealTypeTotals[n.mealType] += n.calories || 0;
    });

    const latestProgress = progress.length ? progress[progress.length - 1] : null;
    const unreadNotifications = await Notification.countDocuments({ user: userId, read: false });

    return res.json({
      kpis: {
        totalWorkouts: workouts.length,
        weeklyWorkouts: recentWeekWorkouts.length,
        totalMinutes,
        totalCaloriesBurned,
        todayCalories: todayNutrition.calories,
        todayProtein: todayNutrition.protein,
        todayCarbs: todayNutrition.carbs,
        todayFat: todayNutrition.fat,
        latestWeightKg: latestProgress ? latestProgress.weightKg : null,
        activeReminders: reminders.length,
        unreadNotifications,
      },
      recentWorkouts: workouts.slice(0, 5),
      todaysMeals: todaysMeals.slice(0, 6),
      recentNotifications: notifications.slice(0, 5),
      activeReminders: reminders.slice(0, 5),
      analytics: {
        weightHistory: progress.slice(-15).map((p) => ({
          date: dateKey(p.date),
          label: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          weightKg: p.weightKg,
          bodyFatPercent: p.bodyFatPercent ?? null,
          liftingMaxKg: p.liftingMaxKg ?? null,
          runTimeMinutes: p.runTimeMinutes ?? null,
        })),
        categoryCounts,
        weeklyFrequency,
        liftingProgress,
        exerciseHistory,
        dailyNutritionTrend,
        macroTotals,
        mealTypeTotals,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load dashboard data.' });
  }
});

module.exports = router;
