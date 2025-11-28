const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

const authController = require('../controllers/authController');
const feedController = require('../controllers/feedController');
const commentController = require('../controllers/commentController');
const reportController = require('../controllers/reportController');

// Middleware to simulate authenticated user (replace with real auth)
const authMiddleware = (req, res, next) => {
  req.userId = req.headers['user-id'] || '123e4567-e89b-12d3-a456-426614174000';
  next();
};

//Auth routes
router.post('/signup', authController.register);
router.post('/login', authController.login);

// Feed routes
router.post('/feeds', authMiddleware, upload.array('images', 4), feedController.createFeed);
router.get('/feeds', feedController.getFeeds);
router.get('/feeds/:id', feedController.getFeed);
router.delete('/feeds/:id', authMiddleware, feedController.deleteFeed);

// Comment routes
router.post('/feeds/:feedId/comments', authMiddleware, commentController.addComment);
router.get('/feeds/:feedId/comments', commentController.getComments);
router.delete('/comments/:id', authMiddleware, commentController.deleteComment);

// Report routes
router.post('/feeds/:feedId/report', authMiddleware, reportController.reportFeed);
router.get('/feeds/:feedId/reports', reportController.getReports);

module.exports = router;