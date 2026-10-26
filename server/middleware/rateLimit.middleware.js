const hits = new Map();

const rateLimit = ({ windowMs = 60_000, max = 30 } = {}) => {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || now - entry.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({
        message: 'Too many requests. Please wait and try again.',
      });
    }

    return next();
  };
};

module.exports = { rateLimit };
