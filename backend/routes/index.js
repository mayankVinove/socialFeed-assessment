// routes/routes.js
const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const authMiddleware = require('../middleware/auth');

const authController = require('../controllers/authController');
const feedController = require('../controllers/feedController');
const commentController = require('../controllers/commentController');
const reportController = require('../controllers/reportController');

// ==================== AUTH ROUTES (Public) ====================
router.post('/signup', authController.register);
router.post('/login', authController.login);

// ==================== FEED ROUTES ====================
router.post('/feeds', authMiddleware, upload.array('images', 4), feedController.createFeed);
router.get('/feeds', feedController.getFeeds);
router.get('/feeds/:id', feedController.getFeed);
router.delete('/feeds/:id', authMiddleware, feedController.deleteFeed);

// ==================== COMMENT ROUTES ====================
router.post('/feeds/:feedId/comments', authMiddleware, commentController.addComment);
router.delete('/comments/:id', authMiddleware, commentController.deleteComment);

// ==================== REPORT ROUTES ====================
router.post('/feeds/:feedId/report', authMiddleware, reportController.reportFeed);
router.get('/feeds/:feedId/reports', reportController.getReports);

module.exports = router;