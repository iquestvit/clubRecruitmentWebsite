import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: '' },
    link: { type: String, trim: true, required: true }, // GitHub or public Drive link
  },
  { _id: false },
)

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

    // --- Small pre-test form ---
    class10: { type: String, trim: true, default: '' }, // marks / percentage / CGPA
    class12: { type: String, trim: true, default: '' },
    skills: { type: String, trim: true, default: '' }, // free text
    projects: { type: [projectSchema], default: [] },

    // Primary domain the student wants to be core for.
    coreDomain: { type: String, required: true },

    // Up to two domains chosen to attempt tasks for.
    testDomains: [{ type: String }],

    status: {
      type: String,
      enum: ['form-submitted', 'test-started', 'test-submitted', 'under-review', 'closed'],
      default: 'form-submitted',
    },
  },
  { timestamps: true },
)

export default mongoose.model('RecruitmentApplication', applicationSchema)
