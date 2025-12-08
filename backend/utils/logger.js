// utils/logger.js
const ErrorLog = require('../models/ErrorLog');

const logError = async (error, req = null) => {
    try {
        
        await ErrorLog.create({
            message: error.message,
            stack: error.stack,
            method: req?.method || 'N/A',
            url: req?.originalUrl || 'N/A',
            statusCode: error.statusCode || 500
        });
    } catch (logErr) {
        console.error('Logger error:', logErr.message);
    }
};

module.exports = { logError };