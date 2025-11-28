const mongoose = require('mongoose');

const errorLogSchema = new mongoose.Schema({
  message: String,
  stack: String,
  method: String,
  url: String,
  statusCode: Number,
  timestamp: { type: Date, default: Date.now }
}, {
  collection: 'error_logs'
});

module.exports = mongoose.model('ErrorLog', errorLogSchema);