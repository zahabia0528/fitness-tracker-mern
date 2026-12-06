const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';
process.env.USE_EMBEDDED_MONGO = 'true';
process.env.JWT_SECRET = 'test_secret_key_for_fitness_tracker';

const app = require('../server');
const { connectDB, closeDB } = require('../config/db');

let server;
let baseUrl;
let tokenA;
let tokenB;
let workoutIdA;

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    method: options.method || 'GET',
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('PulseFit MERN API — Auth, Authorization & Core CRUD', () => {
  before(async () => {
    await connectDB();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await closeDB();
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await api('/api/workouts');
    assert.equal(res.status, 401);
  });

  it('registers two users with hashed passwords and returns JWT tokens', async () => {
    const userA = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Ali Raza',
        username: 'aliraza',
        email: 'ali@example.com',
        password: 'password123',
        gdprConsent: true,
      },
    });
    assert.equal(userA.status, 201);
    assert.ok(userA.data.token);
    assert.equal(userA.data.user.password, undefined);
    tokenA = userA.data.token;

    const userB = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Sara Khan',
        username: 'sarakhan',
        email: 'sara@example.com',
        password: 'password123',
        gdprConsent: true,
      },
    });
    assert.equal(userB.status, 201);
    tokenB = userB.data.token;
  });

  it('logs in registered user with username or email and blocks bad password', async () => {
    const good = await api('/api/auth/login', {
      method: 'POST',
      body: { identifier: 'aliraza', password: 'password123' },
    });
    assert.equal(good.status, 200);
    assert.ok(good.data.token);

    const bad = await api('/api/auth/login', {
      method: 'POST',
      body: { identifier: 'aliraza', password: 'wrongpassword' },
    });
    assert.equal(bad.status, 401);
  });

  it('creates workout, nutrition, progress, reminder, and support ticket for User A', async () => {
    const workout = await api('/api/workouts', {
      method: 'POST',
      token: tokenA,
      body: {
        title: 'Push Day Strength',
        category: 'strength',
        tags: ['chest', 'triceps'],
        durationMinutes: 45,
        caloriesBurned: 380,
        exercises: [{ name: 'Bench Press', sets: 4, reps: 8, weight: 80 }],
      },
    });
    assert.equal(workout.status, 201);
    workoutIdA = workout.data._id;

    const meal = await api('/api/nutrition', {
      method: 'POST',
      token: tokenA,
      body: {
        mealType: 'lunch',
        foodName: 'Grilled Chicken Bowl',
        quantity: '1 bowl',
        calories: 560,
        protein: 48,
        carbs: 52,
        fat: 14,
      },
    });
    assert.equal(meal.status, 201);

    const prog = await api('/api/progress', {
      method: 'POST',
      token: tokenA,
      body: { weightKg: 74.5, waistCm: 82, liftingMaxKg: 85, runTimeMinutes: 25 },
    });
    assert.equal(prog.status, 201);

    const progEdit = await api(`/api/progress/${prog.data._id}`, {
      method: 'PUT',
      token: tokenA,
      body: { weightKg: 74.2, waistCm: 81.5, liftingMaxKg: 87.5, runTimeMinutes: 24.5 },
    });
    assert.equal(progEdit.status, 200);
    assert.equal(progEdit.data.weightKg, 74.2);

    const progForbidden = await api(`/api/progress/${prog.data._id}`, {
      method: 'PUT',
      token: tokenB,
      body: { weightKg: 99 },
    });
    assert.equal(progForbidden.status, 403);

    const rem = await api('/api/reminders', {
      method: 'POST',
      token: tokenA,
      body: { title: 'Evening Run', type: 'workout', time: '18:30', frequency: 'daily' },
    });
    assert.equal(rem.status, 201);

    const ticket = await api('/api/support', {
      method: 'POST',
      token: tokenA,
      body: { category: 'feedback', subject: 'Great app', message: 'Love the clean design!' },
    });
    assert.equal(ticket.status, 201);
  });

  it('enforces authorization: User B cannot read, edit, or delete User A workout', async () => {
    const readRes = await api(`/api/workouts/${workoutIdA}`, { token: tokenB });
    assert.equal(readRes.status, 403);

    const editRes = await api(`/api/workouts/${workoutIdA}`, {
      method: 'PUT',
      token: tokenB,
      body: { title: 'Hacked Title' },
    });
    assert.equal(editRes.status, 403);

    const delRes = await api(`/api/workouts/${workoutIdA}`, {
      method: 'DELETE',
      token: tokenB,
    });
    assert.equal(delRes.status, 403);
  });

  it('returns aggregated dashboard analytics and respects public profile privacy', async () => {
    const dash = await api('/api/dashboard', { token: tokenA });
    assert.equal(dash.status, 200);
    assert.equal(dash.data.kpis.totalWorkouts, 1);
    assert.equal(dash.data.kpis.todayCalories, 560);
    assert.equal(dash.data.kpis.latestWeightKg, 74.2);

    // User B hides profile -> should not appear in User A search
    await api('/api/users/preferences', {
      method: 'PUT',
      token: tokenB,
      body: { isProfilePublic: false },
    });
    const searchRes = await api('/api/users/search?q=sara', { token: tokenA });
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.length, 0);
  });
});
