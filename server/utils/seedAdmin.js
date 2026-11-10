// One-off: create the admin account from .env. Run with `npm run seed:admin`.
import 'dotenv/config'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import mongoose from 'mongoose'

async function run() {
  await connectDB(process.env.MONGO_URI)
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.')
    process.exit(1)
  }
  const existing = await User.findOne({ email })
  if (existing) {
    console.log(`Admin already exists: ${email}`)
  } else {
    await User.create({ name: 'Admin', email, password, role: 'admin' })
    console.log(`Admin created: ${email}`)
  }
  await mongoose.connection.close()
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
