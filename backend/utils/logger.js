const ErrorLog = require('../models/ErrorLog');

exports.logError = async (error, req = null) => {
  try {
    await ErrorLog.create({
      message: error.message,
      stack: error.stack,
      method: req?.method,
      url: req?.originalUrl,
      statusCode: error.statusCode || 500
    });

    console.error('❌ Error:', error.message);
  } catch (logErr) {
    console.error('Failed to log error:', logErr);
  }
};