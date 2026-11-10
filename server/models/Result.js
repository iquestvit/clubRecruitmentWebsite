import mongoose from 'mongoose'

const resultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    outcome: { type: String, enum: ['selected', 'waitlisted', 'not-selected'], required: true },
    domain: { type: String },
    remarks: { type: String, default: '' },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date },
  },
  { timestamps: true },
)

export default mongoose.model('Result', resultSchema)
