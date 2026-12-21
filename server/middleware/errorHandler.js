export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found.' })
}

// Central error handler - never leak stack traces to the client in prod.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  console.error(err)
  // Mongo duplicate key
  if (err.code === 11000) {
    return res.status(409).json({ message: 'That record already exists.' })
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID.' })
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors)[0]?.message || 'Invalid input.' })
  }
  res.status(err.status || 500).json({
    message: err.message || 'Server error.',
  })
}
