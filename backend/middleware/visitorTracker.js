// backend/middleware/visitorTracker.js
const Visitor = require('../models/visitorModel');

const trackVisitor = async (req, res, next) => {
  try {
    const rawForwarded = req.headers['x-forwarded-for'];
    const forwardedIp =
      typeof rawForwarded === 'string' ? rawForwarded.split(',')[0].trim() : '';
    const ip = forwardedIp || req.ip || req.socket.remoteAddress;

    if (ip) {
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentVisit = await Visitor.findOne({
        ip,
        visitDate: { $gte: twentyFourHoursAgo },
      }).lean();

      if (!recentVisit) {
        await Visitor.findOneAndUpdate(
          { ip },
          { $set: { visitDate: new Date() } },
          { upsert: true }
        );
      }
    }
  } catch (error) {
    if (error && error.code !== 11000) {
      console.error('Visitor tracking error:', error);
    }
  } finally {
    next();
  }
};

module.exports = { trackVisitor };
