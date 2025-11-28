const Comment = require('../models/Comment');
const User = require('../models/User');
const Feed = require('../models/Feed');
const { redis } = require('../config/db');

class CommentService {

  // ==================== ADD COMMENT ====================
  async addComment(feedId, userId, content) {
    // Check if feed exists
    const feed = await Feed.findByPk(feedId);

    if (!feed) {
      throw new Error('Feed not found');
    }

    if (feed.isHidden) {
      throw new Error('Cannot comment on hidden feed');
    }

    // Create comment
    const comment = await Comment.create({
      feedId,
      userId,
      content
    });

    // Return with user info
    const commentWithUser = await Comment.findByPk(comment.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'avatar']
        }
      ]
    });

    // Clear cache since comments are included in feeds
    await this.clearFeedCache();

    return commentWithUser;
  }

  // ==================== GET COMMENTS (Paginated) ====================
  async getComments(feedId, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const { rows, count } = await Comment.findAndCountAll({
      where: { feedId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'avatar']
        }
      ],
      order: [['createdAt', 'ASC']],
      limit,
      offset
    });

    return {
      comments: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit)
    };
  }

  // ==================== DELETE COMMENT ====================
  async deleteComment(id, userId) {
    const comment = await Comment.findByPk(id);

    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new Error('Unauthorized');
    }

    await comment.destroy();

    // Clear cache
    await this.clearFeedCache();
  }

  // ==================== CLEAR CACHE ====================
  async clearFeedCache() {
    try {
      const keys = await redis.keys('feeds:*');
      if (keys.length > 0) {
        await redis.del(keys);
        console.log('🗑️ Cache cleared (comment update)');
      }
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }
}

module.exports = new CommentService();