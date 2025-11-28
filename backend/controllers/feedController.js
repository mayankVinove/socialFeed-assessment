const feedService = require('../services/feedService');
const { logError } = require('../utils/logger');
const { Op } = require('sequelize');
const Comment = require('../models/Comment');

exports.createFeed = async (req, res) => {
  try {
    const { content, textPosition } = req.body;
    const userId = req.userId; // From auth middleware
    const images = req.files ? req.files.map(f => f.filename) : [];

    const feed = await feedService.createFeed(userId, content, images, textPosition);

    res.status(201).json({
      success: true,
      data: feed
    });
  } catch (error) {
    logError(error, req);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeeds = async (req, res) => {
  const offset = (page - 1) * limit;
  const { rows, count } = await Feed.findAndCountAll({
    where: { isHidden: false },
    include: [
      {
        model: User,
        attributes: ['id', 'username', 'avatar']
      },
      {
        model: Comment,
        include: [{ model: User, attributes: ['id', 'username', 'avatar'] }],
        order: [['createdAt', 'ASC']]
      }
    ],
    order: [['createdAt', 'DESC']],
    limit,
    offset
  });

  return {
    feeds: rows,
    total: count,
    page,
    totalPages: Math.ceil(count / limit)
  };
};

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

exports.deleteFeed = async (req, res) => {
  try {
    await feedService.deleteFeed(req.params.id, req.userId);
    res.json({ success: true, message: 'Feed deleted' });
  } catch (error) {
    logError(error, req);
    res.status(error.message === 'Unauthorized' ? 403 : 500).json({
      success: false,
      message: error.message
    });
  }
};