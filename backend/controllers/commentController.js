const commentService = require('../services/commentService');
const { logError } = require('../utils/logger');

exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { feedId } = req.params;
    const userId = req.userId;

    const comment = await commentService.addComment(feedId, userId, content);

    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    logError(error, req);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getComments = async (req, res) => {
  try {
    const { feedId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const result = await commentService.getComments(feedId, Number(page), Number(limit));

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    logError(error, req);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    await commentService.deleteComment(req.params.id, req.userId);
    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    logError(error, req);
    res.status(error.message === 'Unauthorized' ? 403 : 500).json({
      success: false,
      message: error.message
    });
  }
};