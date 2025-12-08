const feedService = require('../services/feedService');
const { logError } = require('../utils/logger');

exports.createFeed = async (req, res) => {
    try {
        const { content, textPosition } = req.body;
        const userId = req.userId;
              const images = req.files ? req.files.map(f => f.filename) : [];
        

        // Validate: must have content OR images
        if (!content && images.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Post must have either text content or at least one image'
            });
        }

        const feed = await feedService.createFeed(userId, content, images, textPosition);

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: feed
        });
    } catch (error) {
        logError(error, req);
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET ALL FEEDS
exports.getFeeds = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        
        const result = await feedService.getFeeds(Number(page), Number(limit));

        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        logError(error, req);
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET SINGLE FEED
exports.getFeed = async (req, res) => {
    try {
        const feed = await feedService.getFeedById(req.params.id);

        if (!feed) {
            return res.status(404).json({ success: false, message: 'Feed not found' });
        }

        res.json({ success: true, data: feed });
    } catch (error) {
        logError(error, req);
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE FEED
exports.deleteFeed = async (req, res) => {
    try {
        await feedService.deleteFeed(req.params.id, req.userId);
        res.json({ success: true, message: 'Feed deleted' });
    } catch (error) {
        logError(error, req);
        const statusCode = error.message === 'Unauthorized' ? 403 : 
                          error.message === 'Feed not found' ? 404 : 500;
        res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};