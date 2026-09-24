import mongoose from 'mongoose'

// Shared public board: admins post announcements; students post doubts.
// An admin can answer a student's doubt.
const messageSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, default: '' }, // denormalized snapshot
    authorRole: { type: String, enum: ['student', 'admin'], default: 'student' },
    kind: { type: String, enum: ['announcement', 'question'], default: 'question' },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    answer: { type: String, default: '' },
    answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    answeredAt: { type: Date },
  },
  { timestamps: true },
)

export default mongoose.model('Message', messageSchema)
