const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6 },
    profilePicture: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 300 },
    age: { type: Number, min: 10, max: 120 },
    heightCm: { type: Number, min: 50, max: 260 },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'], default: 'prefer_not_to_say' },
    fitnessGoal: { type: String, default: 'Stay Fit & Active' },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    preferences: {
      theme: { type: String, enum: ['light', 'pure'], default: 'light' },
      units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
      dailyCalorieGoal: { type: Number, default: 2200 },
      dailyProteinGoal: { type: Number, default: 140 },
      weeklyWorkoutGoal: { type: Number, default: 4 },
      targetWeightKg: { type: Number, default: 70 },
      notifications: {
        workout: { type: Boolean, default: true },
        nutrition: { type: Boolean, default: true },
        goals: { type: Boolean, default: true },
        social: { type: Boolean, default: true },
      },
      isProfilePublic: { type: Boolean, default: true },
      gdprConsent: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Hash password automatically before saving when modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with stored bcrypt hash
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Return safe user object without password hash
userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
