const reportService = require('../services/reportService');
const { logError } = require('../utils/logger');

exports.reportFeed = async (req, res) => {
  try {
    const { reason } = req.body;
    const { feedId } = req.params;
    const userId = req.userId;

    const result = await reportService.reportFeed(feedId, userId, reason);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logError(error, req);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getReports = async (req, res) => {
  try {
    const reports = await reportService.getReports(req.params.feedId);
    res.json({ success: true, data: reports });
  } catch (error) {
    logError(error, req);
    res.status(500).json({ success: false, message: error.message });
  }
};