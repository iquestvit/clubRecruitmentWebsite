import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

// A security question the student sets at registration and answers to reset
// their password. Only the hashed answer is stored.
const securityQSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
<<<<<<< HEAD
    answerHash: { type: String, required: true }, // used for password recovery
    answerEnc: { type: String, default: '' }, // encrypted copy, only for the admin view
=======
    answerHash: { type: String, required: true },
>>>>>>> 04e7ab0933fae41fac135cf3ed94c589352582d2
  },
  { _id: false },
)

const userSchema = new mongoose.Schema(
  {
    // --- Identity / login ---
    name: { type: String, required: true, trim: true }, // full name
    email: {
      type: String, // VIT email == username
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },

    // --- Contact ---
    personalEmail: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    whatsapp: { type: String, trim: true, default: '' },
    instagram: { type: String, trim: true, default: '' },

    // --- Academic ---
    year: { type: String, trim: true, default: '' }, // e.g. "1", "2"
    semester: { type: String, trim: true, default: '' },
    branch: { type: String, trim: true, default: '' },
    cgpa: { type: String, trim: true, default: '' }, // stored as text ("9.12")
    cgpaIsSem1: { type: Boolean, default: false }, // true => value is Sem-1 GPA

    // --- Interests (subset of domain keys) ---
    interests: [{ type: String }],

    // --- Password reset via security questions ---
    securityQuestions: { type: [securityQSchema], select: false, default: [] },
  },
  { timestamps: true },
)

// Hash password whenever it changes.
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

// Normalize answers so "Delhi" and " delhi " match.
export function normalizeAnswer(a = '') {
  return String(a).trim().toLowerCase().replace(/\s+/g, ' ')
}

userSchema.statics.hashAnswer = async function (answer) {
  return bcrypt.hash(normalizeAnswer(answer), 10)
}

export default mongoose.model('User', userSchema)
