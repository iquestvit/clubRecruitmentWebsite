import mongoose from 'mongoose'

const submissionSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'RecruitmentTask', required: true, index: true },
    domain: { type: String, required: true }, // denormalized for grouping/sort
    link: { type: String, required: false, default: '' }, // GitHub or public Google Drive URL
    note: { type: String, default: '' }, // how to run + description
    score: { type: Number, min: 0, default: null },
    feedback: { type: String, default: '' },
    status: { type: String, enum: ['submitted', 'reviewed'], default: 'submitted' },
  },
  { timestamps: true },
)

// One submission per student per task (resubmit overwrites).
submissionSchema.index({ student: 1, task: 1 }, { unique: true })

export default mongoose.model('Submission', submissionSchema)
