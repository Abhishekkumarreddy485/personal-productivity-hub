const { performance } = require('perf_hooks');

function requestTiming(req, res, next) {
  const start = performance.now();

  res.once('finish', () => {
    const duration = Math.round(performance.now() - start);
    console.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });

  res.setHeader('Server-Timing', 'app');
  next();
}

module.exports = requestTiming;
