const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const expose = status < 500 || process.env.NODE_ENV !== 'production';

  res.status(status).json({
    message: expose ? err.message || 'Request failed' : 'Server error',
  });
};

module.exports = { notFound, errorHandler };
